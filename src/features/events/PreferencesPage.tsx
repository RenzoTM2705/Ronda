import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert, Button, Card, LinkButton } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
    getEvent,
    getMyPreferences,
    getMyWishlist,
    type EventDetail,
    type ParticipantPreferences,
    type WishlistItemData,
    type WishlistVisibility,
} from './events-api';
import { PreferencesForm } from './PreferencesForm';
import { WishlistPanel } from './WishlistPanel';

interface PreferencesData {
    event: EventDetail;
    preferences: ParticipantPreferences | null;
    wishlistVisibility: WishlistVisibility;
    wishlistItems: WishlistItemData[];
}

export function PreferencesPage({ eventId }: { eventId: string }) {
    const [data, setData] = useState<PreferencesData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const [event, preferences, wishlist] = await Promise.all([
                getEvent(eventId),
                getMyPreferences(eventId),
                getMyWishlist(eventId),
            ]);

            setData({
                event,
                preferences,
                wishlistVisibility: wishlist.wishlist.visibility,
                wishlistItems: wishlist.items,
            });
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudieron cargar tus preferencias.',
            );
        } finally {
            setIsLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        void load();
    }, [load]);

    usePageTitle(
        data ? `Preferencias · ${data.event.name} — RONDA` : 'Preferencias — RONDA',
    );

    if (isLoading) {
        return <PageLoader label="Cargando preferencias" />;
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
                    to={`/events/${eventId}`}
                    className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                >
                    <ArrowRightIcon className="size-4 rotate-180" />
                    Volver al intercambio
                </Link>

                {error ? (
                    <div className="mt-8 space-y-4">
                        <Alert tone="error" title="No se pudo cargar">
                            {error}
                        </Alert>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                variant="secondary"
                                onClick={() => void load()}
                            >
                                Reintentar
                            </Button>
                            <LinkButton
                                to={`/events/${eventId}`}
                                variant="ghost"
                            >
                                Volver al intercambio
                            </LinkButton>
                        </div>
                    </div>
                ) : data ? (
                    <>
                        <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                            Preferencias y wishlist
                        </p>
                        <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                            {data.event.name}
                        </h1>
                        <p className="mt-3 max-w-2xl leading-relaxed text-text-muted">
                            Cuéntale a quien te regale qué te gusta y qué
                            prefieres evitar. Tú decides qué compartes y con
                            quién.
                        </p>

                        <div className="mt-8 grid gap-6 lg:grid-cols-2">
                            <Card>
                                <h2 className="font-heading text-lg font-semibold text-text">
                                    Tus preferencias
                                </h2>
                                <p className="mt-1 text-sm text-text-muted">
                                    Se guardan solo para este intercambio.
                                </p>
                                <div className="mt-4">
                                    <PreferencesForm
                                        eventId={eventId}
                                        initial={data.preferences}
                                    />
                                </div>
                            </Card>

                            <Card>
                                <h2 className="font-heading text-lg font-semibold text-text">
                                    Tu wishlist
                                </h2>
                                <p className="mt-1 text-sm text-text-muted">
                                    Añade ideas concretas. La visibilidad la
                                    controlas tú.
                                </p>
                                <div className="mt-4">
                                    <WishlistPanel
                                        eventId={eventId}
                                        currency={data.event.currency}
                                        initialVisibility={
                                            data.wishlistVisibility
                                        }
                                        initialItems={data.wishlistItems}
                                    />
                                </div>
                            </Card>
                        </div>
                    </>
                ) : null}
            </main>

            <SiteFooter />
        </div>
    );
}
