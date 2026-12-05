import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
    draws,
    eventInvitations,
    eventParticipants,
    events,
    giftAssignments,
    participantPreferences,
    user,
    wishlistItems,
    wishlists,
} from '../db/schema.js';
import { ApiError } from '../http.js';
import type {
    CreateEventInput,
    CreateWishlistItemInput,
    PerformDrawInput,
    PreferencesInput,
    UpdateEventInput,
    UpdateWishlistItemInput,
} from './schemas.js';

export type MemberRole = 'organizer' | 'participant';

export function hashInvitationToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
}

export function generateInvitationToken() {
    return randomBytes(32).toString('base64url');
}

export async function getEventOrThrow(eventId: string) {
    const [event] = await db
        .select()
        .from(events)
        .where(eq(events.id, eventId))
        .limit(1);

    if (!event) {
        throw ApiError.notFound('Intercambio no encontrado.');
    }

    return event;
}

export async function requireOrganizer(eventId: string, userId: string) {
    const event = await getEventOrThrow(eventId);

    if (event.organizerId !== userId) {
        throw ApiError.forbidden('Solo el organizador puede hacer esto.');
    }

    return event;
}

export async function requireMember(eventId: string, userId: string) {
    const event = await getEventOrThrow(eventId);

    if (event.organizerId === userId) {
        return { event, role: 'organizer' as MemberRole };
    }

    const [membership] = await db
        .select({ role: eventParticipants.role })
        .from(eventParticipants)
        .where(
            and(
                eq(eventParticipants.eventId, eventId),
                eq(eventParticipants.userId, userId),
            ),
        )
        .limit(1);

    if (!membership) {
        throw ApiError.forbidden('No formas parte de este intercambio.');
    }

    return { event, role: membership.role as MemberRole };
}

export async function listEventsForUser(userId: string) {
    const rows = await db
        .select({
            event: events,
            role: eventParticipants.role,
        })
        .from(eventParticipants)
        .innerJoin(events, eq(eventParticipants.eventId, events.id))
        .where(eq(eventParticipants.userId, userId))
        .orderBy(desc(events.createdAt));

    return rows.map((row) => ({ ...row.event, myRole: row.role }));
}

export async function createEvent(organizerId: string, input: CreateEventInput) {
    return db.transaction(async (tx) => {
        const [event] = await tx
            .insert(events)
            .values({
                organizerId,
                name: input.name,
                description: input.description ?? null,
                eventDate: input.eventDate ?? null,
                budgetCents: input.budgetCents ?? null,
                currency: input.currency ?? 'PEN',
                rules: input.rules ?? null,
                status: input.status ?? 'draft',
            })
            .returning();

        if (!event) {
            throw ApiError.conflict('No se pudo crear el intercambio.');
        }

        await tx.insert(eventParticipants).values({
            eventId: event.id,
            userId: organizerId,
            role: 'organizer',
        });

        return event;
    });
}

export async function updateEvent(
    eventId: string,
    organizerId: string,
    input: UpdateEventInput,
) {
    const event = await requireOrganizer(eventId, organizerId);

    const patch: Record<string, unknown> = { updatedAt: new Date() };

    if (input.name !== undefined) patch.name = input.name;
    if (input.description !== undefined) patch.description = input.description;
    if (input.eventDate !== undefined) patch.eventDate = input.eventDate;
    if (input.budgetCents !== undefined) patch.budgetCents = input.budgetCents;
    if (input.currency !== undefined) patch.currency = input.currency ?? 'PEN';
    if (input.rules !== undefined) patch.rules = input.rules;
    if (input.status !== undefined) patch.status = input.status;

    const [updated] = await db
        .update(events)
        .set(patch)
        .where(eq(events.id, event.id))
        .returning();

    return updated;
}

/**
 * Deletes an event and every row that depends on it. All domain tables use
 * `ON DELETE CASCADE` (participants, invitations, preferences, wishlists,
 * wishlist items, draws and gift assignments), so a single delete keeps the
 * database consistent. Only the organizer may do this.
 */
export async function deleteEvent(eventId: string, organizerId: string) {
    const event = await requireOrganizer(eventId, organizerId);

    await db.delete(events).where(eq(events.id, event.id));

    return { deleted: true, eventId: event.id };
}

// --------------------------------- Sorteo -----------------------------------

export async function closeEvent(eventId: string, organizerId: string) {
    const event = await requireOrganizer(eventId, organizerId);

    if (event.status === 'closed') return event;

    if (event.status !== 'open') {
        throw ApiError.conflict(
            'Solo se pueden cerrar las inscripciones de un intercambio abierto.',
        );
    }

    const [updated] = await db
        .update(events)
        .set({ status: 'closed', updatedAt: new Date() })
        .where(and(eq(events.id, event.id), eq(events.status, 'open')))
        .returning();

    if (!updated) {
        throw ApiError.conflict('Las inscripciones ya no están abiertas.');
    }

    return updated;
}

export async function performDraw(
    eventId: string,
    organizerId: string,
    input: PerformDrawInput,
) {
    // Authorization is checked before touching the SECURITY DEFINER function.
    await requireOrganizer(eventId, organizerId);

    const drawId = input.drawId ?? randomUUID();

    try {
        const rows = await db.execute(
            sql`select ronda_perform_draw(${eventId}::uuid, ${organizerId}, ${drawId}::uuid) as summary`,
        );
        const row = rows[0] as { summary: DrawSummary } | undefined;

        if (!row?.summary) {
            throw ApiError.conflict('No se pudo realizar el sorteo.');
        }

        return row.summary;
    } catch (error) {
        if (error instanceof ApiError) throw error;

        // Drizzle wraps driver errors: the Postgres code/message live in `cause`.
        let current: unknown = error;
        let code: string | undefined;
        let message: string | undefined;

        for (let depth = 0; depth < 4 && current; depth += 1) {
            const candidate = current as {
                code?: unknown;
                message?: unknown;
                cause?: unknown;
            };

            if (typeof candidate.code === 'string') code = candidate.code;
            if (typeof candidate.message === 'string') {
                message = candidate.message;
            }
            if (code) break;

            current = candidate.cause;
        }

        if (code === 'P0001' || code === '23505') {
            throw ApiError.conflict(
                message?.trim() || 'No se pudo realizar el sorteo.',
            );
        }

        throw error;
    }
}

export async function getDrawSummary(eventId: string, organizerId: string) {
    await requireOrganizer(eventId, organizerId);

    return activeDrawSummary(eventId);
}

export async function eventDetail(eventId: string, userId: string) {
    const { event, role } = await requireMember(eventId, userId);

    const members = await db
        .select({
            userId: eventParticipants.userId,
            name: user.name,
            username: user.username,
            role: eventParticipants.role,
            joinedAt: eventParticipants.createdAt,
            wishlistVisibility: wishlists.visibility,
        })
        .from(eventParticipants)
        .innerJoin(user, eq(eventParticipants.userId, user.id))
        .leftJoin(
            wishlists,
            and(
                eq(wishlists.eventId, eventParticipants.eventId),
                eq(wishlists.userId, eventParticipants.userId),
            ),
        )
        .where(eq(eventParticipants.eventId, eventId))
        .orderBy(eventParticipants.createdAt);

    // The organizer may see a summary of the draw, never the assignments.
    const draw = role === 'organizer' ? await activeDrawSummary(eventId) : null;

    return {
        ...event,
        myRole: role,
        draw,
        members: members.map(({ wishlistVisibility, ...member }) => ({
            ...member,
            wishlistGroupVisible: wishlistVisibility === 'group',
        })),
    };
}

export interface DrawSummary {
    id: string;
    eventId: string;
    participantCount: number;
    createdAt: Date;
    supersededAt: Date | null;
    revealedCount: number;
    canRedraw: boolean;
}

export async function activeDrawSummary(
    eventId: string,
): Promise<DrawSummary | null> {
    const [draw] = await db
        .select()
        .from(draws)
        .where(and(eq(draws.eventId, eventId), isNull(draws.supersededAt)))
        .orderBy(desc(draws.createdAt))
        .limit(1);

    if (!draw) return null;

    const [counts] = await db
        .select({
            revealed: sql<number>`count(*) filter (where ${giftAssignments.revealedAt} is not null)::int`,
        })
        .from(giftAssignments)
        .where(eq(giftAssignments.drawId, draw.id));

    const revealedCount = counts?.revealed ?? 0;

    return {
        id: draw.id,
        eventId: draw.eventId,
        participantCount: draw.participantCount,
        createdAt: draw.createdAt,
        supersededAt: draw.supersededAt,
        revealedCount,
        canRedraw: revealedCount === 0,
    };
}

export async function createInvitation(
    eventId: string,
    createdBy: string,
    expiresInDays: number,
) {
    await requireOrganizer(eventId, createdBy);

    const token = generateInvitationToken();
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

    const [invitation] = await db
        .insert(eventInvitations)
        .values({
            eventId,
            tokenHash: hashInvitationToken(token),
            createdBy,
            expiresAt,
        })
        .returning();

    if (!invitation) {
        throw ApiError.conflict('No se pudo crear la invitación.');
    }

    return { invitation: publicInvitation(invitation), token };
}

export async function listInvitations(eventId: string, organizerId: string) {
    await requireOrganizer(eventId, organizerId);

    const rows = await db
        .select()
        .from(eventInvitations)
        .where(eq(eventInvitations.eventId, eventId))
        .orderBy(desc(eventInvitations.createdAt));

    return rows.map(publicInvitation);
}

export async function revokeInvitation(
    eventId: string,
    invitationId: string,
    organizerId: string,
) {
    await requireOrganizer(eventId, organizerId);

    const [updated] = await db
        .update(eventInvitations)
        .set({ revokedAt: new Date() })
        .where(
            and(
                eq(eventInvitations.id, invitationId),
                eq(eventInvitations.eventId, eventId),
            ),
        )
        .returning();

    if (!updated) {
        throw ApiError.notFound('Invitación no encontrada.');
    }

    return publicInvitation(updated);
}

function publicInvitation(invitation: {
    id: string;
    eventId: string;
    createdAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
}) {
    // The plain token is never persisted or returned again.
    return {
        id: invitation.id,
        eventId: invitation.eventId,
        createdAt: invitation.createdAt,
        expiresAt: invitation.expiresAt,
        revokedAt: invitation.revokedAt,
    };
}

export async function findValidInvitation(token: string) {
    const [invitation] = await db
        .select()
        .from(eventInvitations)
        .where(eq(eventInvitations.tokenHash, hashInvitationToken(token)))
        .limit(1);

    if (!invitation || invitation.revokedAt !== null) {
        throw ApiError.notFound('Invitación no válida o revocada.');
    }

    if (invitation.expiresAt.getTime() <= Date.now()) {
        throw ApiError.forbidden('Esta invitación ha caducado.');
    }

    const event = await getEventOrThrow(invitation.eventId);

    return { invitation, event };
}

export async function joinEventByToken(token: string, userId: string) {
    const { event } = await findValidInvitation(token);

    if (event.status !== 'open') {
        throw ApiError.forbidden(
            'Las inscripciones no están abiertas para este intercambio.',
        );
    }

    const [existing] = await db
        .select({ id: eventParticipants.id })
        .from(eventParticipants)
        .where(
            and(
                eq(eventParticipants.eventId, event.id),
                eq(eventParticipants.userId, userId),
            ),
        )
        .limit(1);

    if (!existing) {
        await db
            .insert(eventParticipants)
            .values({
                eventId: event.id,
                userId,
                role: 'participant',
            })
            .onConflictDoNothing();
    }

    return {
        eventId: event.id,
        alreadyJoined: Boolean(existing),
    };
}

// Re-export for callers that want to filter active invitations.
export async function listActiveInvitations(eventId: string) {
    return db
        .select()
        .from(eventInvitations)
        .where(
            and(
                eq(eventInvitations.eventId, eventId),
                isNull(eventInvitations.revokedAt),
            ),
        );
}

// ---------------------------------------------------------------------------
// Preferencias y wishlist.
//
// Every operation first proves membership on the server. Wishlist visibility is
// chosen by its owner (D-017); the assigned visibility is only readable by the
// participant who drew that person in the active draw.
// ---------------------------------------------------------------------------

export async function getMyPreferences(eventId: string, userId: string) {
    await requireMember(eventId, userId);

    const [preferences] = await db
        .select()
        .from(participantPreferences)
        .where(
            and(
                eq(participantPreferences.eventId, eventId),
                eq(participantPreferences.userId, userId),
            ),
        )
        .limit(1);

    return preferences ?? null;
}

export async function saveMyPreferences(
    eventId: string,
    userId: string,
    input: PreferencesInput,
) {
    await requireMember(eventId, userId);

    const [preferences] = await db
        .insert(participantPreferences)
        .values({
            eventId,
            userId,
            likes: input.likes ?? null,
            dislikes: input.dislikes ?? null,
            giftIdeas: input.giftIdeas ?? null,
            sizes: input.sizes ?? null,
            notes: input.notes ?? null,
        })
        .onConflictDoUpdate({
            target: [
                participantPreferences.eventId,
                participantPreferences.userId,
            ],
            set: {
                likes: input.likes ?? null,
                dislikes: input.dislikes ?? null,
                giftIdeas: input.giftIdeas ?? null,
                sizes: input.sizes ?? null,
                notes: input.notes ?? null,
                updatedAt: new Date(),
            },
        })
        .returning();

    if (!preferences) {
        throw ApiError.conflict('No se pudieron guardar las preferencias.');
    }

    return preferences;
}

async function ensureWishlist(eventId: string, userId: string) {
    await requireMember(eventId, userId);

    const [existing] = await db
        .select()
        .from(wishlists)
        .where(
            and(eq(wishlists.eventId, eventId), eq(wishlists.userId, userId)),
        )
        .limit(1);

    if (existing) return existing;

    const [created] = await db
        .insert(wishlists)
        .values({ eventId, userId })
        .onConflictDoNothing()
        .returning();

    if (created) return created;

    const [row] = await db
        .select()
        .from(wishlists)
        .where(
            and(eq(wishlists.eventId, eventId), eq(wishlists.userId, userId)),
        )
        .limit(1);

    if (!row) {
        throw ApiError.conflict('No se pudo preparar la wishlist.');
    }

    return row;
}

async function itemsForWishlist(wishlistId: string) {
    return db
        .select()
        .from(wishlistItems)
        .where(eq(wishlistItems.wishlistId, wishlistId))
        .orderBy(asc(wishlistItems.sortOrder), asc(wishlistItems.createdAt));
}

export async function getMyWishlist(eventId: string, userId: string) {
    const wishlist = await ensureWishlist(eventId, userId);

    return {
        wishlist: {
            id: wishlist.id,
            eventId: wishlist.eventId,
            userId: wishlist.userId,
            visibility: wishlist.visibility,
            createdAt: wishlist.createdAt,
            updatedAt: wishlist.updatedAt,
        },
        items: await itemsForWishlist(wishlist.id),
    };
}

export async function setMyWishlistVisibility(
    eventId: string,
    userId: string,
    visibility: 'private' | 'assigned' | 'group',
) {
    const wishlist = await ensureWishlist(eventId, userId);

    const [updated] = await db
        .update(wishlists)
        .set({ visibility, updatedAt: new Date() })
        .where(eq(wishlists.id, wishlist.id))
        .returning();

    if (!updated) {
        throw ApiError.conflict('No se pudo actualizar la visibilidad.');
    }

    return updated;
}

export async function createMyWishlistItem(
    eventId: string,
    userId: string,
    input: CreateWishlistItemInput,
) {
    const wishlist = await ensureWishlist(eventId, userId);

    const [item] = await db
        .insert(wishlistItems)
        .values({
            wishlistId: wishlist.id,
            title: input.title,
            url: input.url ?? null,
            priceCents: input.priceCents ?? null,
            notes: input.notes ?? null,
            sortOrder: input.sortOrder ?? 0,
        })
        .returning();

    if (!item) {
        throw ApiError.conflict('No se pudo añadir el elemento.');
    }

    return item;
}

async function findOwnedItem(
    eventId: string,
    userId: string,
    itemId: string,
) {
    const [row] = await db
        .select({ item: wishlistItems })
        .from(wishlistItems)
        .innerJoin(wishlists, eq(wishlistItems.wishlistId, wishlists.id))
        .where(
            and(
                eq(wishlistItems.id, itemId),
                eq(wishlists.eventId, eventId),
                eq(wishlists.userId, userId),
            ),
        )
        .limit(1);

    if (!row) {
        throw ApiError.notFound('Elemento de wishlist no encontrado.');
    }

    return row.item;
}

export async function updateMyWishlistItem(
    eventId: string,
    userId: string,
    itemId: string,
    input: UpdateWishlistItemInput,
) {
    await requireMember(eventId, userId);
    await findOwnedItem(eventId, userId, itemId);

    const patch: Record<string, unknown> = { updatedAt: new Date() };

    if (input.title !== undefined) patch.title = input.title;
    if (input.url !== undefined) patch.url = input.url;
    if (input.priceCents !== undefined) patch.priceCents = input.priceCents;
    if (input.notes !== undefined) patch.notes = input.notes;
    if (input.sortOrder !== undefined) patch.sortOrder = input.sortOrder;

    const [updated] = await db
        .update(wishlistItems)
        .set(patch)
        .where(eq(wishlistItems.id, itemId))
        .returning();

    if (!updated) {
        throw ApiError.conflict('No se pudo actualizar el elemento.');
    }

    return updated;
}

export async function deleteMyWishlistItem(
    eventId: string,
    userId: string,
    itemId: string,
) {
    await requireMember(eventId, userId);
    await findOwnedItem(eventId, userId, itemId);

    await db.delete(wishlistItems).where(eq(wishlistItems.id, itemId));

    return { deleted: true };
}

async function isGifterFor(
    eventId: string,
    giverId: string,
    recipientId: string,
) {
    const [draw] = await db
        .select({ id: draws.id })
        .from(draws)
        .where(and(eq(draws.eventId, eventId), isNull(draws.supersededAt)))
        .orderBy(desc(draws.createdAt))
        .limit(1);

    if (!draw) return false;

    const [assignment] = await db
        .select({ id: giftAssignments.id })
        .from(giftAssignments)
        .where(
            and(
                eq(giftAssignments.drawId, draw.id),
                eq(giftAssignments.giverId, giverId),
                eq(giftAssignments.recipientId, recipientId),
            ),
        )
        .limit(1);

    return Boolean(assignment);
}

export async function getMemberWishlist(
    eventId: string,
    ownerId: string,
    viewerId: string,
) {
    const { event } = await requireMember(eventId, viewerId);

    const [owner] = await db
        .select({
            userId: eventParticipants.userId,
            name: user.name,
            username: user.username,
        })
        .from(eventParticipants)
        .innerJoin(user, eq(eventParticipants.userId, user.id))
        .where(
            and(
                eq(eventParticipants.eventId, eventId),
                eq(eventParticipants.userId, ownerId),
            ),
        )
        .limit(1);

    if (!owner) {
        throw ApiError.notFound('Participante no encontrado.');
    }

    const [wishlist] = await db
        .select()
        .from(wishlists)
        .where(
            and(eq(wishlists.eventId, eventId), eq(wishlists.userId, ownerId)),
        )
        .limit(1);

    if (!wishlist) {
        throw ApiError.forbidden('Esta persona no ha compartido su wishlist.');
    }

    const isOwner = ownerId === viewerId;

    if (!isOwner && wishlist.visibility === 'private') {
        throw ApiError.forbidden('Esta wishlist es privada.');
    }

    if (!isOwner && wishlist.visibility === 'assigned') {
        const allowed = await isGifterFor(eventId, viewerId, ownerId);

        if (!allowed) {
            throw ApiError.forbidden(
                'Solo la persona que le regala puede ver esta wishlist.',
            );
        }
    }

    return {
        owner,
        currency: event.currency,
        wishlist: {
            id: wishlist.id,
            visibility: wishlist.visibility,
            updatedAt: wishlist.updatedAt,
        },
        items: await itemsForWishlist(wishlist.id),
    };
}

// ---------------------------------------------------------------------------
// Revelación de la asignación propia.
//
// The caller can only reveal the row where they are the giver in the active
// draw. The first successful call marks that single row as revealed, which
// blocks re-draws (D-016). No endpoint returns another person's assignment.
// ---------------------------------------------------------------------------

export async function revealMyAssignment(eventId: string, userId: string) {
    const { event } = await requireMember(eventId, userId);

    const [draw] = await db
        .select()
        .from(draws)
        .where(and(eq(draws.eventId, eventId), isNull(draws.supersededAt)))
        .orderBy(desc(draws.createdAt))
        .limit(1);

    if (!draw) {
        throw ApiError.conflict('El sorteo todavía no se ha realizado.');
    }

    const [assignment] = await db
        .select()
        .from(giftAssignments)
        .where(
            and(
                eq(giftAssignments.drawId, draw.id),
                eq(giftAssignments.giverId, userId),
            ),
        )
        .limit(1);

    if (!assignment) {
        throw ApiError.forbidden('No tienes una asignación en este sorteo.');
    }

    const [marked] = await db
        .update(giftAssignments)
        .set({
            revealedAt: sql`coalesce(${giftAssignments.revealedAt}, now())`,
        })
        .where(eq(giftAssignments.id, assignment.id))
        .returning({ revealedAt: giftAssignments.revealedAt });

    const [recipient] = await db
        .select({
            userId: user.id,
            name: user.name,
            username: user.username,
        })
        .from(user)
        .where(eq(user.id, assignment.recipientId))
        .limit(1);

    if (!recipient) {
        throw ApiError.notFound('Participante no encontrado.');
    }

    const [preferences] = await db
        .select()
        .from(participantPreferences)
        .where(
            and(
                eq(participantPreferences.eventId, eventId),
                eq(participantPreferences.userId, assignment.recipientId),
            ),
        )
        .limit(1);

    const [wishlist] = await db
        .select()
        .from(wishlists)
        .where(
            and(
                eq(wishlists.eventId, eventId),
                eq(wishlists.userId, assignment.recipientId),
            ),
        )
        .limit(1);

    const sharedWishlist = Boolean(
        wishlist &&
            (wishlist.visibility === 'assigned' ||
                wishlist.visibility === 'group'),
    );

    const wishlistItems =
        wishlist && sharedWishlist
            ? await itemsForWishlist(wishlist.id)
            : [];

    return {
        assignment: {
            drawId: draw.id,
            revealedAt: marked?.revealedAt ?? assignment.revealedAt,
            recipient,
            preferences: preferences
                ? {
                      likes: preferences.likes,
                      dislikes: preferences.dislikes,
                      giftIdeas: preferences.giftIdeas,
                      sizes: preferences.sizes,
                      notes: preferences.notes,
                  }
                : null,
            wishlist: {
                visibility: wishlist?.visibility ?? 'private',
                items: wishlistItems,
            },
        },
        event: {
            id: event.id,
            name: event.name,
            eventDate: event.eventDate,
            budgetCents: event.budgetCents,
            currency: event.currency,
        },
    };
}
