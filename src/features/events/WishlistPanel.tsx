import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert, Button, EmptyState, Input, Textarea } from '@/components/ui';
import {
    addWishlistItem,
    deleteWishlistItem,
    setWishlistVisibility,
    updateWishlistItem,
    type WishlistItemData,
    type WishlistItemInput,
    type WishlistVisibility,
} from './events-api';

const itemSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, 'El título es obligatorio.')
        .max(160, 'Máximo 160 caracteres.'),
    url: z
        .string()
        .trim()
        .max(500, 'Máximo 500 caracteres.')
        .refine((value) => {
            if (value === '') return true;
            try {
                const url = new URL(value);
                return url.protocol === 'http:' || url.protocol === 'https:';
            } catch {
                return false;
            }
        }, 'Introduce una URL http(s) válida.')
        .optional(),
    price: z.string().trim().optional(),
    notes: z.string().trim().max(500, 'Máximo 500 caracteres.').optional(),
});

type ItemFormValues = z.infer<typeof itemSchema>;

function toFormValues(item?: WishlistItemData | null): ItemFormValues {
    return {
        title: item?.title ?? '',
        url: item?.url ?? '',
        price:
            item?.priceCents !== null && item?.priceCents !== undefined
                ? (item.priceCents / 100).toFixed(2)
                : '',
        notes: item?.notes ?? '',
    };
}

function toPayload(values: ItemFormValues): WishlistItemInput | null {
    const price = values.price?.trim() ?? '';
    let priceCents: number | null = null;

    if (price !== '') {
        const amount = Number(price.replace(',', '.'));

        if (!Number.isFinite(amount) || amount < 0) return null;

        priceCents = Math.round(amount * 100);
    }

    return {
        title: values.title.trim(),
        url: values.url?.trim() ? values.url.trim() : null,
        priceCents,
        notes: values.notes?.trim() ? values.notes.trim() : null,
    };
}

function WishlistItemForm({
    initial,
    submitLabel,
    isSubmitting,
    error,
    onSubmit,
}: {
    initial?: WishlistItemData | null;
    submitLabel: string;
    isSubmitting: boolean;
    error?: string | null;
    onSubmit: (input: WishlistItemInput) => void;
}) {
    const {
        register,
        handleSubmit,
        setError: setFieldError,
        formState: { errors },
    } = useForm<ItemFormValues>({ defaultValues: toFormValues(initial) });

    function submit(values: ItemFormValues) {
        const parsed = itemSchema.safeParse(values);

        if (!parsed.success) {
            for (const issue of parsed.error.issues) {
                const field = issue.path[0] as keyof ItemFormValues;
                setFieldError(field, { message: issue.message });
            }
            return;
        }

        const payload = toPayload(parsed.data);

        if (!payload) {
            setFieldError('price', { message: 'Precio inválido.' });
            return;
        }

        onSubmit(payload);
    }

    return (
        <form
            className="space-y-3"
            onSubmit={(event) => void handleSubmit(submit)(event)}
            noValidate
        >
            <div className="grid gap-3 sm:grid-cols-2">
                <Input
                    label="Qué te gustaría"
                    maxLength={160}
                    error={errors.title?.message}
                    {...register('title')}
                />
                <Input
                    label="Precio orientativo (opcional)"
                    inputMode="decimal"
                    placeholder="0.00"
                    error={errors.price?.message}
                    {...register('price')}
                />
            </div>

            <Input
                label="Enlace (opcional)"
                type="url"
                placeholder="https://…"
                error={errors.url?.message}
                {...register('url')}
            />

            <Textarea
                label="Notas (opcional)"
                rows={2}
                maxLength={500}
                error={errors.notes?.message}
                {...register('notes')}
            />

            {error ? <Alert tone="error">{error}</Alert> : null}

            <Button type="submit" size="sm" isLoading={isSubmitting}>
                {submitLabel}
            </Button>
        </form>
    );
}

const visibilityCopy: Record<
    WishlistVisibility,
    { label: string; description: string }
> = {
    private: {
        label: 'Solo yo',
        description: 'Nadie más puede ver tu wishlist.',
    },
    assigned: {
        label: 'Quien me regale (tras el sorteo)',
        description:
            'Solo la persona asignada podrá verla cuando se realice el sorteo.',
    },
    group: {
        label: 'Todo el grupo',
        description:
            'Cualquier participante del intercambio podrá verla. Actívalo solo si te parece bien.',
    },
};

export function WishlistPanel({
    eventId,
    currency,
    initialVisibility,
    initialItems,
}: {
    eventId: string;
    currency: string;
    initialVisibility: WishlistVisibility;
    initialItems: WishlistItemData[];
}) {
    const [visibility, setVisibility] =
        useState<WishlistVisibility>(initialVisibility);
    const [items, setItems] = useState<WishlistItemData[]>(initialItems);

    const [isChangingVisibility, setIsChangingVisibility] = useState(false);
    const [visibilityError, setVisibilityError] = useState<string | null>(null);

    const [addKey, setAddKey] = useState(0);
    const [isAdding, setIsAdding] = useState(false);
    const [addError, setAddError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [isSavingEdit, setIsSavingEdit] = useState(false);
    const [editError, setEditError] = useState<string | null>(null);

    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    async function changeVisibility(next: WishlistVisibility) {
        if (next === visibility) return;

        setVisibilityError(null);
        setIsChangingVisibility(true);

        try {
            const updated = await setWishlistVisibility(eventId, next);
            setVisibility(updated.visibility);
        } catch (cause) {
            setVisibilityError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo cambiar la visibilidad.',
            );
        } finally {
            setIsChangingVisibility(false);
        }
    }

    async function addItem(input: WishlistItemInput) {
        setAddError(null);
        setIsAdding(true);

        try {
            const item = await addWishlistItem(eventId, input);
            setItems((current) => [...current, item]);
            setAddKey((current) => current + 1);
        } catch (cause) {
            setAddError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo añadir el elemento.',
            );
        } finally {
            setIsAdding(false);
        }
    }

    async function saveItem(itemId: string, input: WishlistItemInput) {
        setEditError(null);
        setIsSavingEdit(true);

        try {
            const updated = await updateWishlistItem(eventId, itemId, input);
            setItems((current) =>
                current.map((item) => (item.id === itemId ? updated : item)),
            );
            setEditingId(null);
        } catch (cause) {
            setEditError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo actualizar el elemento.',
            );
        } finally {
            setIsSavingEdit(false);
        }
    }

    async function removeItem(item: WishlistItemData) {
        if (
            !window.confirm(
                `¿Eliminar "${item.title}" de tu wishlist? Esta acción no se puede deshacer.`,
            )
        ) {
            return;
        }

        setDeleteError(null);
        setDeletingId(item.id);

        try {
            await deleteWishlistItem(eventId, item.id);
            setItems((current) =>
                current.filter((currentItem) => currentItem.id !== item.id),
            );
        } catch (cause) {
            setDeleteError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo eliminar el elemento.',
            );
        } finally {
            setDeletingId(null);
        }
    }

    function formatPrice(priceCents: number | null) {
        if (priceCents === null) return null;

        return new Intl.NumberFormat('es', {
            style: 'currency',
            currency,
        }).format(priceCents / 100);
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1.5">
                <label
                    htmlFor="wishlist-visibility"
                    className="block text-sm font-medium text-text"
                >
                    Quién puede ver tu wishlist
                </label>
                <select
                    id="wishlist-visibility"
                    value={visibility}
                    disabled={isChangingVisibility}
                    onChange={(event) =>
                        void changeVisibility(
                            event.target.value as WishlistVisibility,
                        )
                    }
                    className="h-11 w-full rounded-md border border-border bg-background px-3 text-text"
                >
                    {(
                        Object.keys(visibilityCopy) as WishlistVisibility[]
                    ).map((value) => (
                        <option key={value} value={value}>
                            {visibilityCopy[value].label}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-text-subtle">
                    {visibilityCopy[visibility].description}
                </p>
                {visibilityError ? (
                    <Alert tone="error">{visibilityError}</Alert>
                ) : null}
            </div>

            {items.length === 0 ? (
                <EmptyState
                    title="Tu wishlist está vacía"
                    description="Añade ideas concretas para quien te regale."
                />
            ) : (
                <ul className="divide-y divide-border">
                    {items.map((item) => (
                        <li key={item.id} className="py-4">
                            {editingId === item.id ? (
                                <div className="space-y-3">
                                    <WishlistItemForm
                                        key={item.id}
                                        initial={item}
                                        submitLabel="Guardar cambios"
                                        isSubmitting={isSavingEdit}
                                        error={editError}
                                        onSubmit={(input) =>
                                            void saveItem(item.id, input)
                                        }
                                    />
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setEditingId(null);
                                            setEditError(null);
                                        }}
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {item.url ? (
                                                <a
                                                    href={item.url}
                                                    target="_blank"
                                                    rel="noreferrer noopener"
                                                    className="font-medium text-text underline decoration-border underline-offset-4 hover:decoration-primary"
                                                >
                                                    {item.title}
                                                </a>
                                            ) : (
                                                <p className="font-medium text-text">
                                                    {item.title}
                                                </p>
                                            )}
                                            {item.priceCents !== null ? (
                                                <span className="text-xs text-text-subtle">
                                                    {formatPrice(item.priceCents)}
                                                </span>
                                            ) : null}
                                        </div>
                                        {item.notes ? (
                                            <p className="mt-1 text-sm text-text-muted">
                                                {item.notes}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex shrink-0 gap-2">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => {
                                                setEditingId(item.id);
                                                setEditError(null);
                                            }}
                                        >
                                            Editar
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            isLoading={deletingId === item.id}
                                            onClick={() => void removeItem(item)}
                                        >
                                            Eliminar
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {deleteError ? <Alert tone="error">{deleteError}</Alert> : null}

            <div className="rounded-md border border-border bg-surface-raised p-4">
                <h3 className="font-heading text-base font-semibold text-text">
                    Añadir a la wishlist
                </h3>
                <div className="mt-3">
                    <WishlistItemForm
                        key={addKey}
                        submitLabel="Añadir elemento"
                        isSubmitting={isAdding}
                        error={addError}
                        onSubmit={(input) => void addItem(input)}
                    />
                </div>
            </div>
        </div>
    );
}
