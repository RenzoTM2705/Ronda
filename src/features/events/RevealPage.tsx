import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from '@/components/Link';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert, Badge, Button, Card, EmptyState, LinkButton } from '@/components/ui';
import { ArrowRightIcon, GiftIcon, SparklesIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
    getEvent,
    revealMyAssignment,
    type EventDetail,
    type RevealResponse,
} from './events-api';

function formatPrice(priceCents: number | null, currency: string) {
    if (priceCents === null) return null;

    return new Intl.NumberFormat('es', {
        style: 'currency',
        currency,
    }).format(priceCents / 100);
}

function PreferenceBlock({
    title,
    children,
}: {
    title: string;
    children: string;
}) {
    return (
        <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-text-subtle">
                {title}
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-text">
                {children}
            </p>
        </div>
    );
}

export function RevealPage({ eventId }: { eventId: string }) {
    const [event, setEvent] = useState<EventDetail | null>(null);
    const [reveal, setReveal] = useState<RevealResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRevealing, setIsRevealing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [revealError, setRevealError] = useState<string | null>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const reduceMotion = useReducedMotion();

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            setEvent(await getEvent(eventId));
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

    useEffect(() => {
        if (reveal) headingRef.current?.focus();
    }, [reveal]);

    usePageTitle('Tu asignación — RONDA');

    async function handleReveal() {
        setIsRevealing(true);
        setRevealError(null);

        try {
            setReveal(await revealMyAssignment(eventId));
        } catch (cause) {
            setRevealError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo revelar tu asignación.',
            );
        } finally {
            setIsRevealing(false);
        }
    }

    if (isLoading) {
        return <PageLoader label="Preparando tu asignación" />;
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="mx-auto w-full max-w-3xl flex-1 px-6 py-10 sm:py-14"
            >
                <Link
                    to={`/events/${eventId}`}
                    className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                >
                    <ArrowRightIcon className="size-4 rotate-180" />
                    Volver al intercambio
                </Link>

                {error ? (
                    <div className="mt-8 space-y-4">
                        <Alert tone="error" title="Intercambio no disponible">
                            {error}
                        </Alert>
                        <Button variant="secondary" onClick={() => void load()}>
                            Reintentar
                        </Button>
                    </div>
                ) : event && event.status !== 'drawn' ? (
                    <div className="mt-8 space-y-4">
                        <Alert tone="warning" title="El sorteo aún no se ha realizado">
                            La asignación estará disponible cuando el organizador
                            realice el sorteo.
                        </Alert>
                        <LinkButton to={`/events/${eventId}`} variant="secondary">
                            Volver al intercambio
                        </LinkButton>
                    </div>
                ) : reveal ? (
                    <motion.div
                        initial={
                            reduceMotion
                                ? false
                                : { opacity: 0, y: 18, scale: 0.98 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                    >
                        <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                            Tu asignación
                        </p>
                        <h1
                            ref={headingRef}
                            tabIndex={-1}
                            className="mt-3 text-3xl font-semibold text-text outline-none sm:text-4xl"
                        >
                            Te toca regalar a{' '}
                            <span className="text-primary">
                                {reveal.assignment.recipient.name}
                            </span>
                        </h1>
                        <p className="mt-2 text-sm text-text-muted">
                            @{reveal.assignment.recipient.username ?? 'sin-usuario'}
                        </p>

                        {reveal.event.budgetCents !== null ? (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <Badge tone="accent">
                                    Presupuesto orientativo{' '}
                                    {formatPrice(
                                        reveal.event.budgetCents,
                                        reveal.event.currency,
                                    )}
                                </Badge>
                            </div>
                        ) : null}

                        <Card className="mt-8">
                            <div className="flex items-center gap-3">
                                <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-accent">
                                    <SparklesIcon className="size-5" />
                                </span>
                                <div>
                                    <h2 className="font-heading text-lg font-semibold text-text">
                                        Lo que le gusta
                                    </h2>
                                    <p className="text-sm text-text-muted">
                                        Lo que compartió para este intercambio.
                                    </p>
                                </div>
                            </div>

                            {reveal.assignment.preferences ? (
                                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                    {reveal.assignment.preferences.likes ? (
                                        <PreferenceBlock title="Le gusta">
                                            {reveal.assignment.preferences.likes}
                                        </PreferenceBlock>
                                    ) : null}
                                    {reveal.assignment.preferences.dislikes ? (
                                        <PreferenceBlock title="Prefiere evitar">
                                            {reveal.assignment.preferences.dislikes}
                                        </PreferenceBlock>
                                    ) : null}
                                    {reveal.assignment.preferences.giftIdeas ? (
                                        <PreferenceBlock title="Ideas de regalo">
                                            {reveal.assignment.preferences.giftIdeas}
                                        </PreferenceBlock>
                                    ) : null}
                                    {reveal.assignment.preferences.sizes ? (
                                        <PreferenceBlock title="Tallas y datos">
                                            {reveal.assignment.preferences.sizes}
                                        </PreferenceBlock>
                                    ) : null}
                                    {reveal.assignment.preferences.notes ? (
                                        <PreferenceBlock title="Notas">
                                            {reveal.assignment.preferences.notes}
                                        </PreferenceBlock>
                                    ) : null}
                                </div>
                            ) : (
                                <EmptyState
                                    title="Sin preferencias todavía"
                                    description="Esta persona no ha completado sus preferencias para este intercambio."
                                />
                            )}
                        </Card>

                        <Card className="mt-4">
                            <div className="flex items-center gap-3">
                                <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-accent">
                                    <GiftIcon className="size-5" />
                                </span>
                                <div>
                                    <h2 className="font-heading text-lg font-semibold text-text">
                                        Su wishlist
                                    </h2>
                                    <p className="text-sm text-text-muted">
                                        Ideas que ha compartido contigo.
                                    </p>
                                </div>
                            </div>

                            {reveal.assignment.wishlist.visibility ===
                            'private' ? (
                                <p className="mt-5 text-sm text-text-muted">
                                    Esta persona ha mantenido su wishlist en
                                    privado. Usa sus preferencias para elegir el
                                    regalo.
                                </p>
                            ) : reveal.assignment.wishlist.items.length === 0 ? (
                                <EmptyState
                                    title="Todavía no hay ideas"
                                    description="No ha añadido elementos a su wishlist."
                                />
                            ) : (
                                <ul className="mt-5 divide-y divide-border">
                                    {reveal.assignment.wishlist.items.map(
                                        (item) => (
                                            <li
                                                key={item.id}
                                                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                                            >
                                                <div className="min-w-0">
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
                                                    {item.notes ? (
                                                        <p className="mt-1 text-sm text-text-muted">
                                                            {item.notes}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                {item.priceCents !== null ? (
                                                    <span className="shrink-0 text-sm text-text-subtle">
                                                        {formatPrice(
                                                            item.priceCents,
                                                            reveal.event.currency,
                                                        )}
                                                    </span>
                                                ) : null}
                                            </li>
                                        ),
                                    )}
                                </ul>
                            )}
                        </Card>

                        <p className="mt-6 text-sm text-text-muted">
                            Esta asignación es privada. Nadie más, tampoco el
                            organizador, puede verla.
                        </p>

                        <div className="mt-6">
                            <LinkButton to={`/events/${eventId}`} variant="secondary">
                                Volver al intercambio
                            </LinkButton>
                        </div>
                    </motion.div>
                ) : (
                    <Card className="relative mt-8 overflow-hidden">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-2xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-20 -left-16 size-48 rounded-full bg-accent/10 blur-2xl"
                        />

                        <div className="relative flex flex-col items-center py-6 text-center sm:py-10">
                            <span className="grid size-16 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent">
                                <GiftIcon className="size-8" />
                            </span>
                            <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                {event?.name ?? 'Tu intercambio'}
                            </p>
                            <h1 className="mt-3 max-w-md text-3xl font-semibold text-text sm:text-4xl">
                                Tu regalo ya tiene destinatario
                            </h1>
                            <p className="mt-3 max-w-md text-sm leading-relaxed text-text-muted">
                                Descubre a quién te toca regalar y consulta sus
                                preferencias y su wishlist.
                            </p>

                            <Button
                                className="mt-7"
                                isLoading={isRevealing}
                                onClick={() => void handleReveal()}
                            >
                                Descubrir mi asignación
                            </Button>

                            {revealError ? (
                                <div className="mt-5 w-full max-w-md text-left">
                                    <Alert tone="error">
                                        {revealError}
                                    </Alert>
                                </div>
                            ) : null}

                            <p className="mt-5 text-xs text-text-subtle">
                                Solo tú puedes ver esta información.
                            </p>
                        </div>
                    </Card>
                )}
            </main>

            <SiteFooter />
        </div>
    );
}
