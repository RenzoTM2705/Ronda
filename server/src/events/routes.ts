import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { requireAuth } from '../auth/require-auth.js';
import { ApiError } from '../http.js';
import {
    createEventSchema,
    createInvitationSchema,
    createWishlistItemSchema,
    eventIdSchema,
    invitationIdSchema,
    memberIdSchema,
    performDrawSchema,
    preferencesSchema,
    tokenSchema,
    updateEventSchema,
    updateWishlistItemSchema,
    updateWishlistSchema,
    wishlistItemIdSchema,
} from './schemas.js';
import {
    closeEvent,
    createEvent,
    createInvitation,
    createMyWishlistItem,
    deleteEvent,
    deleteMyWishlistItem,
    eventDetail,
    findValidInvitation,
    getDrawSummary,
    getMemberWishlist,
    getMyPreferences,
    getMyWishlist,
    joinEventByToken,
    listEventsForUser,
    listInvitations,
    performDraw,
    revealMyAssignment,
    revokeInvitation,
    saveMyPreferences,
    setMyWishlistVisibility,
    updateEvent,
    updateMyWishlistItem,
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

eventsRouter.delete('/:id', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const result = await deleteEvent(eventId, c.get('user').id);

    return c.json(result);
});

// --------------------------------- Sorteo ---------------------------------

eventsRouter.post('/:id/close', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const event = await closeEvent(eventId, c.get('user').id);

    return c.json({ event });
});

eventsRouter.post('/:id/draw', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = (await readJson(c)) ?? {};
    const input = parse(performDrawSchema, body);
    const draw = await performDraw(eventId, c.get('user').id, input);

    // Only draw metadata: never assignments or recipient ids.
    return c.json({ draw }, 201);
});

eventsRouter.get('/:id/draw', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const draw = await getDrawSummary(eventId, c.get('user').id);

    return c.json({ draw });
});

eventsRouter.post('/:id/reveal', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const result = await revealMyAssignment(eventId, c.get('user').id);

    return c.json(result);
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

// ------------------------------- Preferencias -------------------------------

eventsRouter.get('/:id/preferences', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const preferences = await getMyPreferences(eventId, c.get('user').id);

    return c.json({ preferences });
});

eventsRouter.put('/:id/preferences', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = (await readJson(c)) ?? {};
    const input = parse(preferencesSchema, body);
    const preferences = await saveMyPreferences(
        eventId,
        c.get('user').id,
        input,
    );

    return c.json({ preferences });
});

// -------------------------------- Wishlist ----------------------------------

eventsRouter.get('/:id/wishlist', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const result = await getMyWishlist(eventId, c.get('user').id);

    return c.json(result);
});

eventsRouter.put('/:id/wishlist', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = (await readJson(c)) ?? {};
    const { visibility } = parse(updateWishlistSchema, body);
    const wishlist = await setMyWishlistVisibility(
        eventId,
        c.get('user').id,
        visibility,
    );

    return c.json({ wishlist });
});

eventsRouter.post('/:id/wishlist/items', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const body = (await readJson(c)) ?? {};
    const input = parse(createWishlistItemSchema, body);
    const item = await createMyWishlistItem(eventId, c.get('user').id, input);

    return c.json({ item }, 201);
});

eventsRouter.patch('/:id/wishlist/items/:itemId', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const itemId = parse(wishlistItemIdSchema, c.req.param('itemId'));
    const body = (await readJson(c)) ?? {};
    const input = parse(updateWishlistItemSchema, body);
    const item = await updateMyWishlistItem(
        eventId,
        c.get('user').id,
        itemId,
        input,
    );

    return c.json({ item });
});

eventsRouter.delete('/:id/wishlist/items/:itemId', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const itemId = parse(wishlistItemIdSchema, c.req.param('itemId'));
    const result = await deleteMyWishlistItem(
        eventId,
        c.get('user').id,
        itemId,
    );

    return c.json(result);
});

eventsRouter.get('/:id/members/:userId/wishlist', async (c) => {
    const eventId = parseEventId(c.req.param('id'));
    const ownerId = parse(memberIdSchema, c.req.param('userId'));
    const result = await getMemberWishlist(
        eventId,
        ownerId,
        c.get('user').id,
    );

    return c.json(result);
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
