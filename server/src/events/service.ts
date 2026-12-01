import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
    eventInvitations,
    eventParticipants,
    events,
    user,
} from '../db/schema.js';
import { ApiError } from '../http.js';
import type { CreateEventInput, UpdateEventInput } from './schemas.js';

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
                currency: input.currency ?? 'EUR',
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
    if (input.currency !== undefined) patch.currency = input.currency ?? 'EUR';
    if (input.rules !== undefined) patch.rules = input.rules;
    if (input.status !== undefined) patch.status = input.status;

    const [updated] = await db
        .update(events)
        .set(patch)
        .where(eq(events.id, event.id))
        .returning();

    return updated;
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
        })
        .from(eventParticipants)
        .innerJoin(user, eq(eventParticipants.userId, user.id))
        .where(eq(eventParticipants.eventId, eventId))
        .orderBy(eventParticipants.createdAt);

    return { ...event, myRole: role, members };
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
