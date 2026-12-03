import { useState } from 'react';
import { navigate } from '@/app/router';
import { Link } from '@/components/Link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ArrowRightIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import { createEvent, type EventFormInput } from './events-api';
import { EventForm } from './EventForm';

export function CreateEventPage() {
    usePageTitle('Crear intercambio — RONDA');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(input: EventFormInput) {
        setError(null);
        setIsSubmitting(true);

        try {
            const event = await createEvent(input);
            navigate(`/events/${event.id}`);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo crear el intercambio.',
            );
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="mx-auto w-full max-w-2xl flex-1 px-6 py-10 sm:py-14"
            >
                <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                >
                    <ArrowRightIcon className="size-4 rotate-180" />
                    Volver al panel
                </Link>

                <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                    Nueva ronda
                </p>
                <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                    Crear intercambio
                </h1>
                <p className="mt-3 text-text-muted">
                    Ponle nombre, fecha y reglas. Después podrás generar un
                    enlace de invitación.
                </p>

                <div className="mt-8">
                    <EventForm
                        onSubmit={(input) => void handleSubmit(input)}
                        submitLabel="Crear intercambio"
                        isSubmitting={isSubmitting}
                        error={error}
                    />
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
