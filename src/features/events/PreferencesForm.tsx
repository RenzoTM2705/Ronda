import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert, Button, Textarea } from '@/components/ui';
import {
    saveMyPreferences,
    type ParticipantPreferences,
    type PreferencesInput,
} from './events-api';

const formSchema = z.object({
    likes: z.string().trim().max(1000, 'Máximo 1000 caracteres.'),
    dislikes: z.string().trim().max(1000, 'Máximo 1000 caracteres.'),
    giftIdeas: z.string().trim().max(2000, 'Máximo 2000 caracteres.'),
    sizes: z.string().trim().max(500, 'Máximo 500 caracteres.'),
    notes: z.string().trim().max(1000, 'Máximo 1000 caracteres.'),
});

type FormValues = z.infer<typeof formSchema>;

function toFormValues(
    preferences: ParticipantPreferences | null,
): FormValues {
    return {
        likes: preferences?.likes ?? '',
        dislikes: preferences?.dislikes ?? '',
        giftIdeas: preferences?.giftIdeas ?? '',
        sizes: preferences?.sizes ?? '',
        notes: preferences?.notes ?? '',
    };
}

function nullable(value: string) {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
}

export function PreferencesForm({
    eventId,
    initial,
}: {
    eventId: string;
    initial: ParticipantPreferences | null;
}) {
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedAt, setSavedAt] = useState<Date | null>(null);

    const {
        register,
        handleSubmit,
        setError: setFieldError,
        formState: { errors },
    } = useForm<FormValues>({ defaultValues: toFormValues(initial) });

    async function submit(values: FormValues) {
        const parsed = formSchema.safeParse(values);

        if (!parsed.success) {
            for (const issue of parsed.error.issues) {
                const field = issue.path[0] as keyof FormValues;
                setFieldError(field, { message: issue.message });
            }
            return;
        }

        const input: PreferencesInput = {
            likes: nullable(parsed.data.likes),
            dislikes: nullable(parsed.data.dislikes),
            giftIdeas: nullable(parsed.data.giftIdeas),
            sizes: nullable(parsed.data.sizes),
            notes: nullable(parsed.data.notes),
        };

        setError(null);
        setIsSaving(true);

        try {
            await saveMyPreferences(eventId, input);
            setSavedAt(new Date());
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudieron guardar las preferencias.',
            );
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <form
            className="space-y-4"
            onSubmit={(event) => void handleSubmit(submit)(event)}
            noValidate
        >
            <p className="text-sm text-text-muted">
                Solo tú puedes ver estos datos por ahora. La persona que te
                regale los verá cuando se realice el sorteo.
            </p>

            <Textarea
                label="Gustos e intereses"
                rows={3}
                maxLength={1000}
                hint="Qué te gusta, aficiones, estilos, colores…"
                error={errors.likes?.message}
                {...register('likes')}
            />

            <Textarea
                label="Categorías o cosas que prefieres evitar"
                rows={3}
                maxLength={1000}
                hint="Alergias, materiales, temas que no quieres recibir…"
                error={errors.dislikes?.message}
                {...register('dislikes')}
            />

            <Textarea
                label="Ideas de regalo"
                rows={3}
                maxLength={2000}
                hint="Opciones concretas que te harían ilusión."
                error={errors.giftIdeas?.message}
                {...register('giftIdeas')}
            />

            <Textarea
                label="Tallas u otros datos (opcional)"
                rows={2}
                maxLength={500}
                hint="Compártelo solo si quieres; es información sensible."
                error={errors.sizes?.message}
                {...register('sizes')}
            />

            <Textarea
                label="Notas para quien te regale (opcional)"
                rows={2}
                maxLength={1000}
                error={errors.notes?.message}
                {...register('notes')}
            />

            {error ? <Alert tone="error">{error}</Alert> : null}

            {savedAt ? (
                <Alert tone="success">
                    Preferencias guardadas.
                </Alert>
            ) : null}

            <Button type="submit" isLoading={isSaving}>
                Guardar preferencias
            </Button>
        </form>
    );
}
