import { z } from 'zod';

const optionalText = (max: number) =>
    z.string().trim().max(max).nullable().optional();

const eventDateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (usa AAAA-MM-DD).')
    .nullable()
    .optional();

const currencySchema = z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Moneda inválida.')
    .nullable()
    .optional();

const budgetSchema = z
    .number()
    .int()
    .min(0)
    .max(1_000_000_000)
    .nullable()
    .optional();

export const eventStatusInputValues = ['draft', 'open'] as const;

export const createEventSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'El nombre es obligatorio.')
        .max(120, 'El nombre no puede superar 120 caracteres.'),
    description: optionalText(2000),
    eventDate: eventDateSchema,
    budgetCents: budgetSchema,
    currency: currencySchema,
    rules: optionalText(2000),
    status: z.enum(eventStatusInputValues).optional().default('draft'),
});

export const updateEventSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .optional(),
    description: optionalText(2000),
    eventDate: eventDateSchema,
    budgetCents: budgetSchema,
    currency: currencySchema,
    rules: optionalText(2000),
    status: z.enum(eventStatusInputValues).optional(),
});

export const createInvitationSchema = z.object({
    expiresInDays: z
        .number()
        .int()
        .min(1)
        .max(365)
        .optional()
        .default(30),
});

export const eventIdSchema = z.string().uuid('Identificador de evento inválido.');
export const invitationIdSchema = z
    .string()
    .uuid('Identificador de invitación inválido.');
export const tokenSchema = z
    .string()
    .min(16, 'Token de invitación inválido.')
    .max(256, 'Token de invitación inválido.');

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
