import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { requireAuth } from '../auth/require-auth.js';
import { ApiError } from '../http.js';
import {
    createEventSchema,
    createInvitationSchema,
    eventIdSchema,
    invitationIdSchema,
    tokenSchema,
    updateEventSchema,
} from './schemas.js';
import {
    createEvent,
    createInvitation,
    eventDetail,
    findValidInvitation,
    joinEventByToken,
    listEventsForUser,
    listInvitations,
    revokeInvitation,
    updateEvent,
} from './service.js';

export const eventsRouter = new Hono();
export const joinRouter = new Hono();

eventsRouter.use('*', requireAuth);
joinRouter.use('*', requireAuth);

function parse<T>(schema: z.ZodType<T>, input: unknown): T {
    const result = schema.safeParse(input);

    if (!result.success) {
        const message = result.error.issues[0]?.message ?? 'Datos inválidos.';
        throw ApiError.badRequest(message);
    }

    return result.data;
}

function parseEventId(value: string | undefined): string {
    return parse(eventIdSchema, value);
}

async function readJson(c: Context): Promise<unknown> {
    return c.req.json().catch(() => null);
}

// ------------------------------ Intercambios ------------------------------

eventsRouter.post('/', async (c) => {
    const body = await readJson(c);
    const input = parse(createEventSchema, body);
    const event = await createEvent(c.get('user').id, input);

    return c.json({ event }, 201);
});

eventsRouter.get('/', async (c) => {
    const list = await listEventsForUser(c.get('user').id);

    return c.json({ events: list });
});

eventsRouter.get('/:id', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const detail = await eventDetail(eventId, c.get('user').id);

    return c.json({ event: detail });
});

eventsRouter.patch('/:id', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = await readJson(c);
    const input = parse(updateEventSchema, body);
    const event = await updateEvent(eventId, c.get('user').id, input);

    return c.json({ event });
});

// ------------------------------- Invitaciones ------------------------------

eventsRouter.post('/:id/invitations', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = (await readJson(c)) ?? {};
    const { expiresInDays } = parse(createInvitationSchema, body);
    const result = await createInvitation(
        eventId,
        c.get('user').id,
        expiresInDays,
    );

    // The token is returned exactly once and cannot be recovered later.
    return c.json(result, 201);
});

eventsRouter.get('/:id/invitations', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const invitations = await listInvitations(eventId, c.get('user').id);

    return c.json({ invitations });
});

eventsRouter.delete('/:id/invitations/:invitationId', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const invitationId = parse(invitationIdSchema, c.req.param('invitationId'));
    const invitation = await revokeInvitation(
        eventId,
        invitationId,
        c.get('user').id,
    );

    return c.json({ invitation });
});

// ------------------------------ Incorporación ------------------------------

joinRouter.get('/:token', async (c) => {
    const token = parse(tokenSchema, c.req.param('token'));
    const { event, invitation } = await findValidInvitation(token);

    // Minimal preview; no member list, no assignments, no token echo.
    return c.json({
        eventName: event.name,
        status: event.status,
        expiresAt: invitation.expiresAt,
    });
});

joinRouter.post('/:token', async (c) => {
    const token = parse(tokenSchema, c.req.param('token'));
    const result = await joinEventByToken(token, c.get('user').id);

    return c.json(result);
});
