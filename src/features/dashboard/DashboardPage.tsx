import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { navigate } from '@/app/router';
import {
    GiftIcon,
    LogOutIcon,
    SparklesIcon,
    UsersIcon,
} from '@/components/icons';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import {
    Alert,
    Badge,
    Button,
    Card,
    EmptyState,
    LinkButton,
    Skeleton,
} from '@/components/ui';
import { signOut } from '@/features/auth/actions';
import { useAuth } from '@/features/auth/useAuth';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatEventDate } from '@/lib/date';
import { listEvents, type EventStatus, type RondaEvent } from '@/features/events/events-api';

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

function formatMonthYear(value: string | undefined) {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat('es', {
        month: 'long',
        year: 'numeric',
    }).format(date);
}

function EventCard({ event }: { event: RondaEvent }) {
    return (
        <Link
            to={`/events/${event.id}`}
            className="group block rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong hover:bg-surface-raised"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="font-heading text-lg font-semibold text-text">
                        {event.name}
                    </h3>
                    {event.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-text-muted">
                            {event.description}
                        </p>
                    ) : null}
                </div>
                <Badge tone={statusMeta[event.status].tone}>
                    {statusMeta[event.status].label}
                </Badge>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-text-subtle">
                <span className="inline-flex items-center gap-1.5">
                    <UsersIcon className="size-3.5" />
                    {event.myRole === 'organizer'
                        ? 'Organizador'
                        : 'Participante'}
                </span>
                {event.eventDate ? (
                    <span className="inline-flex items-center gap-1.5">
                        <GiftIcon className="size-3.5" />
                        {formatEventDate(event.eventDate)}
                    </span>
                ) : null}
            </div>
        </Link>
    );
}

export function DashboardPage() {
    usePageTitle('Tu panel — RONDA');

    const { user, refetch } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [accountError, setAccountError] = useState<string | null>(null);

    const [events, setEvents] = useState<RondaEvent[]>([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState(true);
    const [eventsError, setEventsError] = useState<string | null>(null);

    const loadEvents = useCallback(async () => {
        setIsLoadingEvents(true);
        setEventsError(null);

        try {
            const list = await listEvents();
            setEvents(list);
        } catch (cause) {
            setEventsError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudieron cargar tus intercambios.',
            );
        } finally {
            setIsLoadingEvents(false);
        }
    }, []);

    useEffect(() => {
        void loadEvents();
    }, [loadEvents]);

    if (!user) return null;

    const firstName = user.name.trim().split(/\s+/)[0] ?? user.name;
    const memberSince = formatMonthYear(user.createdAt?.toString());

    async function handleSignOut() {
        setAccountError(null);
        setIsSigningOut(true);

        try {
            await signOut();
            await refetch();
            navigate('/', { replace: true });
        } catch (cause) {
            setAccountError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo cerrar sesión.',
            );
        } finally {
            setIsSigningOut(false);
        }
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-14"
            >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                            Tu panel
                        </p>
                        <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                            Hola, {firstName}.
                        </h1>
                        <p className="mt-3 max-w-xl text-text-muted">
                            Crea intercambios, comparte invitaciones e invita a
                            tu grupo.
                        </p>
                    </div>

                    <LinkButton to="/events/new">
                        <SparklesIcon className="size-4" />
                        Crear intercambio
                    </LinkButton>
                </div>

                <div className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                    <section aria-labelledby="intercambios-title">
                        <div className="flex items-center justify-between gap-4">
                            <h2
                                id="intercambios-title"
                                className="font-heading text-lg font-semibold text-text"
                            >
                                Tus intercambios
                            </h2>
                            {!isLoadingEvents ? (
                                <span className="font-mono text-xs text-text-subtle">
                                    {events.length} total
                                </span>
                            ) : null}
                        </div>

                        <div className="mt-4">
                            {isLoadingEvents ? (
                                <div className="space-y-3">
                                    <Skeleton className="h-24 w-full" />
                                    <Skeleton className="h-24 w-full" />
                                </div>
                            ) : eventsError ? (
                                <Alert tone="error" title="No se pudieron cargar">
                                    {eventsError}
                                    <div className="mt-3">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => void loadEvents()}
                                        >
                                            Reintentar
                                        </Button>
                                    </div>
                                </Alert>
                            ) : events.length === 0 ? (
                                <EmptyState
                                    title="Tu primera ronda empieza aquí"
                                    description="Crea un intercambio y comparte un enlace privado con tu grupo."
                                    action={
                                        <LinkButton to="/events/new">
                                            Crear intercambio
                                        </LinkButton>
                                    }
                                />
                            ) : (
                                <div className="space-y-3">
                                    {events.map((event) => (
                                        <EventCard
                                            key={event.id}
                                            event={event}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <aside aria-labelledby="cuenta-title">
                        <Card>
                            <h2
                                id="cuenta-title"
                                className="font-heading text-lg font-semibold text-text"
                            >
                                Tu cuenta
                            </h2>

                            <div className="mt-4">
                                <p className="text-base font-medium text-text">
                                    {user.name}
                                </p>
                                <p className="text-sm text-text-subtle">
                                    @{user.username ?? 'sin-usuario'}
                                </p>
                            </div>

                            <dl className="mt-6 space-y-3 border-t border-border pt-4 text-sm">
                                <div className="flex items-center justify-between gap-4">
                                    <dt className="text-text-muted">Estado</dt>
                                    <dd>
                                        <Badge tone="success">
                                            Sesión activa
                                        </Badge>
                                    </dd>
                                </div>
                                {memberSince ? (
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-text-muted">
                                            En RONDA desde
                                        </dt>
                                        <dd className="text-text">
                                            {memberSince}
                                        </dd>
                                    </div>
                                ) : null}
                            </dl>

                            <div className="mt-6 space-y-3">
                                <Button
                                    variant="secondary"
                                    className="w-full"
                                    isLoading={isSigningOut}
                                    onClick={() => void handleSignOut()}
                                >
                                    <LogOutIcon className="size-4" />
                                    Cerrar sesión
                                </Button>
                                {accountError ? (
                                    <Alert tone="error">{accountError}</Alert>
                                ) : null}
                            </div>
                        </Card>
                    </aside>
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
