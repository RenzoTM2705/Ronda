import { useCallback, useEffect, useState } from 'react';
import { navigate } from '@/app/router';
import { Link } from '@/components/Link';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert, Badge, Button, Card, EmptyState, LinkButton } from '@/components/ui';
import { ArrowRightIcon, GiftIcon, UsersIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatEventDate } from '@/lib/date';
import {
    deleteEvent,
    getEvent,
    type EventDetail,
    type EventStatus,
} from './events-api';
import { DrawPanel } from './DrawPanel';
import { InvitationPanel } from './InvitationPanel';

const statusMeta: Record<
    EventStatus,
    { label: string; tone: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' }
> = {
    draft: { label: 'Borrador', tone: 'neutral' },
    open: { label: 'Inscripciones abiertas', tone: 'success' },
    closed: { label: 'Inscripciones cerradas', tone: 'warning' },
    drawn: { label: 'Sorteado', tone: 'accent' },
    completed: { label: 'Finalizado', tone: 'neutral' },
    cancelled: { label: 'Cancelado', tone: 'danger' },
};

export function EventDetailPage({ eventId }: { eventId: string }) {
    const [event, setEvent] = useState<EventDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const detail = await getEvent(eventId);
            setEvent(detail);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo cargar el intercambio.',
            );
        } finally {
            setIsLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        void load();
    }, [load]);

    usePageTitle(event ? `${event.name} — RONDA` : 'Intercambio — RONDA');

    async function handleDelete() {
        if (!event) return;

        if (
            !window.confirm(
                `¿Eliminar "${event.name}"? Se borrarán también sus participantes, invitaciones, preferencias, wishlists y sorteo. Esta acción no se puede deshacer.`,
            )
        ) {
            return;
        }

        setDeleteError(null);
        setIsDeleting(true);

        try {
            await deleteEvent(event.id);
            navigate('/dashboard', { replace: true });
        } catch (cause) {
            setDeleteError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo eliminar el intercambio.',
            );
            setIsDeleting(false);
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
                className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-14"
            >
                <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                >
                    <ArrowRightIcon className="size-4 rotate-180" />
                    Volver al panel
                </Link>

                {error ? (
                    <div className="mt-8">
                        <Alert tone="error" title="No se pudo cargar">
                            {error}
                            <div className="mt-3">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => void load()}
                                >
                                    Reintentar
                                </Button>
                            </div>
                        </Alert>
                    </div>
                ) : event ? (
                    <>
                        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                        Intercambio
                                    </p>
                                    <Badge tone={statusMeta[event.status].tone}>
                                        {statusMeta[event.status].label}
                                    </Badge>
                                    {event.myRole === 'organizer' ? (
                                        <Badge tone="primary">
                                            Organizador
                                        </Badge>
                                    ) : null}
                                </div>
                                <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                                    {event.name}
                                </h1>
                                {event.description ? (
                                    <p className="mt-3 max-w-2xl leading-relaxed text-text-muted">
                                        {event.description}
                                    </p>
                                ) : null}
                            </div>

                            {event.myRole === 'organizer' ? (
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <LinkButton
                                        to={`/events/${event.id}/edit`}
                                        variant="secondary"
                                    >
                                        Editar
                                    </LinkButton>
                                    <LinkButton
                                        to={`/events/${event.id}/preferences`}
                                        variant="ghost"
                                    >
                                        Mis preferencias
                                    </LinkButton>
                                    <Button
                                        variant="destructive"
                                        isLoading={isDeleting}
                                        onClick={() => void handleDelete()}
                                    >
                                        Eliminar
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <LinkButton
                                        to={`/events/${event.id}/preferences`}
                                        variant="secondary"
                                    >
                                        Mis preferencias
                                    </LinkButton>
                                </div>
                            )}
                        </div>

                        {deleteError ? (
                            <div className="mt-4">
                                <Alert tone="error" title="No se pudo eliminar">
                                    {deleteError}
                                </Alert>
                            </div>
                        ) : null}

                        <div className="mt-8 grid gap-4 sm:grid-cols-3">
                            <Card className="p-5">
                                <p className="text-xs uppercase tracking-[0.18em] text-text-subtle">
                                    Fecha
                                </p>
                                <p className="mt-2 text-text">
                                    {formatEventDate(event.eventDate) ??
                                        'Sin fecha'}
                                </p>
                            </Card>
                            <Card className="p-5">
                                <p className="text-xs uppercase tracking-[0.18em] text-text-subtle">
                                    Presupuesto orientativo
                                </p>
                                <p className="mt-2 text-text">
                                    {event.budgetCents !== null
                                        ? new Intl.NumberFormat('es', {
                                              style: 'currency',
                                              currency: event.currency,
                                          }).format(event.budgetCents / 100)
                                        : 'Sin límite'}
                                </p>
                            </Card>
                            <Card className="p-5">
                                <p className="text-xs uppercase tracking-[0.18em] text-text-subtle">
                                    Participantes
                                </p>
                                <p className="mt-2 text-text">
                                    {event.members.length}
                                </p>
                            </Card>
                        </div>

                        {event.rules ? (
                            <Card className="mt-4 p-5">
                                <h2 className="font-heading text-base font-semibold text-text">
                                    Reglas y notas
                                </h2>
                                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-text-muted">
                                    {event.rules}
                                </p>
                            </Card>
                        ) : null}

                        {event.myRole === 'organizer' ? (
                            <DrawPanel
                                event={event}
                                onChanged={() => void load()}
                            />
                        ) : null}

                        {event.status === 'drawn' ? (
                            <Card className="mt-4 border-accent/30 bg-accent/5">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-3">
                                        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent">
                                            <GiftIcon className="size-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-heading text-lg font-semibold text-text">
                                                Tu asignación está lista
                                            </h2>
                                            <p className="mt-1 text-sm text-text-muted">
                                                Descubre a quién te toca regalar y
                                                consulta sus preferencias y su
                                                wishlist.
                                            </p>
                                        </div>
                                    </div>
                                    <LinkButton
                                        to={`/events/${event.id}/reveal`}
                                        size="sm"
                                    >
                                        Ver mi asignación
                                    </LinkButton>
                                </div>
                            </Card>
                        ) : null}

                        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
                            <Card>
                                <div className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-primary">
                                        <UsersIcon className="size-5" />
                                    </span>
                                    <h2 className="font-heading text-lg font-semibold text-text">
                                        Participantes
                                    </h2>
                                </div>

                                {event.members.length === 0 ? (
                                    <p className="mt-4 text-sm text-text-muted">
                                        Todavía no hay participantes.
                                    </p>
                                ) : (
                                    <ul className="mt-4 divide-y divide-border">
                                        {event.members.map((member) => (
                                            <li
                                                key={member.userId}
                                                className="flex items-center justify-between gap-3 py-3"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium text-text">
                                                        {member.name}
                                                    </p>
                                                    <p className="text-xs text-text-subtle">
                                                        @{member.username ?? 'sin-usuario'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {member.wishlistGroupVisible ? (
                                                        <Link
                                                            to={`/events/${event.id}/members/${member.userId}/wishlist`}
                                                            className="text-xs font-medium text-accent underline-offset-4 hover:underline"
                                                        >
                                                            Wishlist
                                                        </Link>
                                                    ) : null}
                                                    <Badge
                                                        tone={
                                                            member.role ===
                                                            'organizer'
                                                                ? 'primary'
                                                                : 'neutral'
                                                        }
                                                    >
                                                        {member.role ===
                                                        'organizer'
                                                            ? 'Organizador'
                                                            : 'Participante'}
                                                    </Badge>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Card>

                            {event.myRole === 'organizer' ? (
                                <Card>
                                    <InvitationPanel eventId={event.id} />
                                </Card>
                            ) : (
                                <Card className="flex flex-col justify-center">
                                    <div className="flex items-center gap-3">
                                        <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-accent">
                                            <GiftIcon className="size-5" />
                                        </span>
                                        <h2 className="font-heading text-lg font-semibold text-text">
                                            Ya estás dentro
                                        </h2>
                                    </div>
                                    <p className="mt-3 text-sm text-text-muted">
                                        {event.status === 'drawn'
                                            ? 'El sorteo ya se ha realizado. Consulta tu asignación cuando quieras.'
                                            : 'Eres participante de este intercambio. Completa tus preferencias y tu wishlist para ayudar a quien te regale.'}
                                    </p>
                                    <div className="mt-4">
                                        <LinkButton
                                            to={`/events/${event.id}/preferences`}
                                            variant="secondary"
                                            size="sm"
                                        >
                                            Completar mis preferencias
                                        </LinkButton>
                                    </div>
                                </Card>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="mt-8">
                        <EmptyState
                            title="No se pudo cargar"
                            description="Prueba a reintentar."
                            action={
                                <Button
                                    variant="secondary"
                                    onClick={() => void load()}
                                >
                                    Reintentar
                                </Button>
                            }
                        />
                    </div>
                )}
            </main>

            <SiteFooter />
        </div>
    );
}
