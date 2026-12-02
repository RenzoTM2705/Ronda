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

// --------------------------- Preferencias (Fase 4) ---------------------------

export const preferencesSchema = z.object({
    likes: optionalText(1000),
    dislikes: optionalText(1000),
    giftIdeas: optionalText(2000),
    sizes: optionalText(500),
    notes: optionalText(1000),
});

export type PreferencesInput = z.infer<typeof preferencesSchema>;

// ----------------------------- Wishlist (Fase 4) -----------------------------

export const wishlistVisibilitySchema = z.enum([
    'private',
    'assigned',
    'group',
]);

export const updateWishlistSchema = z.object({
    visibility: wishlistVisibilitySchema,
});

const wishlistUrlSchema = z
    .string()
    .trim()
    .max(500, 'La URL no puede superar 500 caracteres.')
    .refine((value) => {
        try {
            const url = new URL(value);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch {
            return false;
        }
    }, 'Introduce una URL http(s) válida.')
    .nullable()
    .optional();

const wishlistPriceSchema = z
    .number()
    .int()
    .min(0, 'El precio no puede ser negativo.')
    .max(1_000_000_000)
    .nullable()
    .optional();

export const createWishlistItemSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, 'El título es obligatorio.')
        .max(160, 'El título no puede superar 160 caracteres.'),
    url: wishlistUrlSchema,
    priceCents: wishlistPriceSchema,
    notes: optionalText(500),
    sortOrder: z.number().int().min(-100_000).max(100_000).optional(),
});

export const updateWishlistItemSchema = createWishlistItemSchema.partial();

export const wishlistItemIdSchema = z
    .string()
    .uuid('Identificador de elemento inválido.');

export const memberIdSchema = z
    .string()
    .min(1, 'Identificador de participante inválido.')
    .max(128, 'Identificador de participante inválido.');

export type CreateWishlistItemInput = z.infer<typeof createWishlistItemSchema>;
export type UpdateWishlistItemInput = z.infer<typeof updateWishlistItemSchema>;

// ------------------------------- Sorteo (Fase 5) ------------------------------

export const performDrawSchema = z.object({
    drawId: z.string().uuid('Identificador de sorteo inválido.').optional(),
});

export type PerformDrawInput = z.infer<typeof performDrawSchema>;

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
