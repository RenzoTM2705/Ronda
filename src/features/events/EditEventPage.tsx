import { useEffect, useState } from 'react';
import { navigate } from '@/app/router';
import { Link } from '@/components/Link';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import { getEvent, updateEvent, type EventFormInput } from './events-api';
import { EventForm } from './EventForm';

export function EditEventPage({ eventId }: { eventId: string }) {
    usePageTitle('Editar intercambio — RONDA');

    const [event, setEvent] = useState<{
        id: string;
        name: string;
        description: string | null;
        eventDate: string | null;
        budgetCents: number | null;
        currency: string;
        rules: string | null;
        status: 'draft' | 'open';
    } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        async function load() {
            setIsLoading(true);
            setLoadError(null);

            try {
                const detail = await getEvent(eventId);
                if (!active) return;

                if (detail.myRole !== 'organizer') {
                    setLoadError('Solo el organizador puede editar.');
                    return;
                }

                setEvent({
                    id: detail.id,
                    name: detail.name,
                    description: detail.description,
                    eventDate: detail.eventDate,
                    budgetCents: detail.budgetCents,
                    currency: detail.currency,
                    rules: detail.rules,
                    status: detail.status === 'open' ? 'open' : 'draft',
                });
            } catch (cause) {
                if (!active) return;
                setLoadError(
                    cause instanceof Error
                        ? cause.message
                        : 'No se pudo cargar el intercambio.',
                );
            } finally {
                if (active) setIsLoading(false);
            }
        }

        void load();

        return () => {
            active = false;
        };
    }, [eventId]);

    async function handleSubmit(input: EventFormInput) {
        setError(null);
        setIsSubmitting(true);

        try {
            await updateEvent(eventId, input);
            navigate(`/events/${eventId}`);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo guardar.',
            );
            setIsSubmitting(false);
        }
    }

    if (isLoading) {
        return <PageLoader label="Cargando intercambio" />;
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
                    to={`/events/${eventId}`}
                    className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                >
                    <ArrowRightIcon className="size-4 rotate-180" />
                    Volver al intercambio
                </Link>

                <h1 className="mt-8 text-3xl font-semibold text-text">
                    Editar intercambio
                </h1>

                {loadError ? (
                    <div className="mt-6">
                        <Alert tone="error">{loadError}</Alert>
                    </div>
                ) : event ? (
                    <div className="mt-8">
                        <EventForm
                            key={event.id}
                            initialValues={{
                                name: event.name,
                                description: event.description ?? '',
                                eventDate: event.eventDate ?? '',
                                budget:
                                    event.budgetCents !== null
                                        ? (event.budgetCents / 100).toFixed(2)
                                        : '',
                                currency: event.currency,
                                rules: event.rules ?? '',
                                status: event.status,
                            }}
                            onSubmit={(input) => void handleSubmit(input)}
                            submitLabel="Guardar cambios"
                            isSubmitting={isSubmitting}
                            error={error}
                        />
                    </div>
                ) : null}
            </main>

            <SiteFooter />
        </div>
    );
}
