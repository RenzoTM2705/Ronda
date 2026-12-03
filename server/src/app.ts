import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { auth } from './auth/auth.js';
import { db } from './db/client.js';
import { env } from './env.js';
import { eventsRouter, joinRouter } from './events/routes.js';
import { ApiError } from './http.js';

export function createApp() {
    const app = new Hono();

    app.use('*', logger());
    app.use('*', secureHeaders());

    app.use(
        '*',
        cors({
            origin: (origin) =>
                origin && env.CORS_ORIGIN.includes(origin)
                    ? origin
                    : undefined,
            allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowHeaders: ['Content-Type', 'Authorization'],
            credentials: true,
            maxAge: 600,
        }),
    );

    // Auth payloads are small; reject oversized bodies before parsing.
    app.use(
        '/api/*',
        bodyLimit({
            maxSize: 32 * 1024,
            onError: (c) =>
                c.json({ error: 'El cuerpo de la solicitud es demasiado grande.' }, 413),
        }),
    );

    // Liveness probe: must not depend on the database.
    app.get('/health', (c) => c.json({ ok: true }));

    // Readiness probe for Render/Supabase monitoring.
    app.get('/health/db', async (c) => {
        try {
            await db.execute(sql`select 1`);
            return c.json({ ok: true, db: 'up' });
        } catch {
            return c.json({ ok: false, db: 'down' }, 503);
        }
    });

    // Better Auth derives the client IP from X-Forwarded-For to enforce its
    // rate limits per client. A multi-value header is rejected (and becomes a
    // single shared bucket) unless every proxy is listed in `trustedProxies`.
    //
    // Production traffic reaches this service through the Vercel rewrite, and
    // Vercel overwrites X-Forwarded-For and X-Real-IP with the visitor address;
    // it never forwards a client-supplied chain. Prefer X-Real-IP and fall back
    // to the last X-Forwarded-For hop for direct requests. Either way Better
    // Auth receives a single value, so the limit stays per client.
    app.on(['POST', 'GET'], '/api/auth/*', (c) => {
        const realIp = c.req.header('x-real-ip')?.trim();
        const forwarded = c.req.header('x-forwarded-for');
        const hops = forwarded
            ?.split(',')
            .map((part) => part.trim())
            .filter(Boolean);
        const clientIp =
            realIp || (hops && hops.length > 0 ? hops[hops.length - 1] : null);

        if (clientIp && forwarded !== clientIp) {
            c.req.raw.headers.set('x-forwarded-for', clientIp);
        }

        return auth.handler(c.req.raw);
    });

    // Small protected example used by the frontend to prove sessions work.
    app.get('/api/me', async (c) => {
        const current = await auth.api.getSession({
            headers: c.req.raw.headers,
        });

        if (!current) {
            return c.json({ error: 'No autenticado.' }, 401);
        }

        return c.json({
            user: current.user,
            session: { expiresAt: current.session.expiresAt },
        });
    });

    // Intercambios e invitaciones.
    app.route('/api/events', eventsRouter);
    app.route('/api/join', joinRouter);

    app.notFound((c) => c.json({ error: 'No encontrado.' }, 404));

    app.onError((error, c) => {
        if (error instanceof ApiError) {
            return c.json({ error: error.message }, error.status);
        }

        console.error('[ronda-api] Unhandled error', error);
        return c.json({ error: 'Error interno del servidor.' }, 500);
    });

    return app;
}
