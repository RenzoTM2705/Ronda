import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert, Button, Input, Textarea } from '@/components/ui';
import type { EventFormInput } from './events-api';

const formSchema = z.object({
    name: z.string().trim().min(1, 'El nombre es obligatorio.').max(120),
    description: z.string().trim().max(2000).optional(),
    eventDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida.')
        .optional()
        .or(z.literal('')),
    budget: z.string().optional(),
    currency: z
        .string()
        .trim()
        .regex(/^[A-Za-z]{3}$/, 'Moneda de 3 letras.')
        .optional()
        .or(z.literal('')),
    rules: z.string().trim().max(2000).optional(),
    status: z.enum(['draft', 'open']),
});

type FormValues = z.infer<typeof formSchema>;

const statusOptions = [
    { value: 'draft', label: 'Borrador (inscripciones cerradas)' },
    { value: 'open', label: 'Inscripciones abiertas' },
] as const;

export function EventForm({
    initialValues,
    onSubmit,
    submitLabel,
    isSubmitting,
    error,
}: {
    initialValues?: Partial<FormValues>;
    onSubmit: (input: EventFormInput) => void;
    submitLabel: string;
    isSubmitting: boolean;
    error?: string | null;
}) {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: {
            name: '',
            description: '',
            eventDate: '',
            budget: '',
            currency: 'PEN',
            rules: '',
            status: 'draft',
            ...initialValues,
        },
    });

    function submit(values: FormValues) {
        const parsed = formSchema.safeParse(values);

        if (!parsed.success) {
            for (const issue of parsed.error.issues) {
                const field = issue.path[0] as keyof FormValues;
                setError(field, { message: issue.message });
            }
            return;
        }

        const data = parsed.data;
        const trimmedBudget = data.budget?.trim() ?? '';
        let budgetCents: number | null = null;

        if (trimmedBudget !== '') {
            const amount = Number(trimmedBudget.replace(',', '.'));

            if (!Number.isFinite(amount) || amount < 0) {
                setError('budget', {
                    message: 'Presupuesto inválido.',
                });
                return;
            }

            budgetCents = Math.round(amount * 100);
        }

        onSubmit({
            name: data.name.trim(),
            description:
                data.description?.trim() ? data.description.trim() : null,
            eventDate: data.eventDate ? data.eventDate : null,
            budgetCents,
            currency: (data.currency?.trim() || 'PEN').toUpperCase(),
            rules: data.rules?.trim() ? data.rules.trim() : null,
            status: data.status,
        });
    }

    return (
        <form
            className="space-y-4"
            onSubmit={(event) => void handleSubmit(submit)(event)}
            noValidate
        >
            <Input
                label="Nombre del intercambio"
                autoComplete="off"
                maxLength={120}
                error={errors.name?.message}
                {...register('name', { required: true })}
            />

            <Textarea
                label="Descripción (opcional)"
                maxLength={2000}
                hint="Qué se celebra, cuándo y cómo."
                error={errors.description?.message}
                {...register('description')}
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <Input
                    label="Fecha del evento (opcional)"
                    type="date"
                    error={errors.eventDate?.message}
                    {...register('eventDate')}
                />

                <div className="grid grid-cols-[1fr_5rem] gap-3">
                    <Input
                        label="Presupuesto orientativo"
                        inputMode="decimal"
                        placeholder="0.00"
                        error={errors.budget?.message}
                        {...register('budget')}
                    />
                    <Input
                        label="Moneda"
                        autoCapitalize="characters"
                        spellCheck={false}
                        maxLength={3}
                        error={errors.currency?.message}
                        {...register('currency')}
                    />
                </div>
            </div>

            <Textarea
                label="Reglas o notas (opcional)"
                maxLength={2000}
                hint="Límites, grupos excluidos, qué preferir."
                error={errors.rules?.message}
                {...register('rules')}
            />

            <div className="space-y-1.5">
                <label
                    htmlFor="event-status"
                    className="block text-sm font-medium text-text"
                >
                    Estado de inscripción
                </label>
                <select
                    id="event-status"
                    className="h-11 w-full rounded-md border border-border bg-background px-3 text-text"
                    {...register('status')}
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {error ? <Alert tone="error">{error}</Alert> : null}

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
                {submitLabel}
            </Button>
        </form>
    );
}
