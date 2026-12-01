import type { Context, Next } from 'hono';
import { auth } from './auth.js';

export type AuthUser = {
    id: string;
    name: string;
    email?: string | null;
    username?: string | null;
    image?: string | null;
};

declare module 'hono' {
    interface ContextVariableMap {
        user: AuthUser;
    }
}

/**
 * Server-side authorization for protected endpoints. The frontend hiding a
 * button is never the security boundary (PRD §3).
 */
export async function requireAuth(c: Context, next: Next) {
    const current = await auth.api.getSession({
        headers: c.req.raw.headers,
    });

    if (!current?.user) {
        return c.json({ error: 'No autenticado.' }, 401);
    }

    c.set('user', current.user as AuthUser);
    await next();
}
