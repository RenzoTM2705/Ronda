import {
    boolean,
    index,
    integer,
    pgTable,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';

/**
 * Better Auth core schema (D-027) + username plugin fields.
 *
 * `email` is nullable on purpose: RONDA identifies users by username and never
 * requires an email (D-008, D-023). Better Auth never uses it as a login
 * identifier, so the column stays optional and unique (NULLs are allowed).
 */
export const user = pgTable('user', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').unique(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    image: text('image'),
    username: text('username').unique(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export const session = pgTable(
    'session',
    {
        id: text('id').primaryKey(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        token: text('token').notNull().unique(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        ipAddress: text('ip_address'),
        userAgent: text('user_agent'),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
    },
    (table) => [index('session_user_id_idx').on(table.userId)],
);

export const account = pgTable(
    'account',
    {
        id: text('id').primaryKey(),
        accountId: text('account_id').notNull(),
        providerId: text('provider_id').notNull(),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        accessToken: text('access_token'),
        refreshToken: text('refresh_token'),
        idToken: text('id_token'),
        accessTokenExpiresAt: timestamp('access_token_expires_at', {
            withTimezone: true,
        }),
        refreshTokenExpiresAt: timestamp('refresh_token_expires_at', {
            withTimezone: true,
        }),
        scope: text('scope'),
        password: text('password'),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [
        index('account_user_id_idx').on(table.userId),
        uniqueIndex('account_provider_account_idx').on(
            table.providerId,
            table.accountId,
        ),
    ],
);

export const verification = pgTable(
    'verification',
    {
        id: text('id').primaryKey(),
        identifier: text('identifier').notNull(),
        value: text('value').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [
        index('verification_identifier_idx').on(table.identifier),
    ],
);

export const authSchema = { user, session, account, verification };

export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;
export type Session = typeof session.$inferSelect;

// ---------------------------------------------------------------------------
// RONDA domain — Fase 3: intercambios e invitaciones.
// ---------------------------------------------------------------------------

export const eventStatusValues = [
    'draft',
    'open',
    'closed',
    'drawn',
    'completed',
    'cancelled',
] as const;
export type EventStatus = (typeof eventStatusValues)[number];

export const participantRoleValues = ['organizer', 'participant'] as const;
export type ParticipantRole = (typeof participantRoleValues)[number];

export const events = pgTable(
    'events',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        organizerId: text('organizer_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        name: text('name').notNull(),
        description: text('description'),
        eventDate: text('event_date'), // ISO YYYY-MM-DD, optional
        budgetCents: integer('budget_cents'),
        currency: text('currency').notNull().default('EUR'),
        rules: text('rules'),
        status: text('status', { enum: eventStatusValues })
            .notNull()
            .default('draft'),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [index('events_organizer_id_idx').on(table.organizerId)],
);

export const eventParticipants = pgTable(
    'event_participants',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        eventId: uuid('event_id')
            .notNull()
            .references(() => events.id, { onDelete: 'cascade' }),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        role: text('role', { enum: participantRoleValues })
            .notNull()
            .default('participant'),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [
        uniqueIndex('event_participants_event_user_idx').on(
            table.eventId,
            table.userId,
        ),
        index('event_participants_event_id_idx').on(table.eventId),
        index('event_participants_user_id_idx').on(table.userId),
    ],
);

export const eventInvitations = pgTable(
    'event_invitations',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        eventId: uuid('event_id')
            .notNull()
            .references(() => events.id, { onDelete: 'cascade' }),
        // Only a SHA-256 hash is stored. The plain token is returned once.
        tokenHash: text('token_hash').notNull().unique(),
        createdBy: text('created_by').references(() => user.id, {
            onDelete: 'set null',
        }),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
    },
    (table) => [index('event_invitations_event_id_idx').on(table.eventId)],
);

export type RondaEvent = typeof events.$inferSelect;
export type EventParticipant = typeof eventParticipants.$inferSelect;
export type EventInvitation = typeof eventInvitations.$inferSelect;
