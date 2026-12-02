import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert, Badge, Button, Card, EmptyState } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
    getMemberWishlist,
    type SharedWishlistResponse,
    type WishlistVisibility,
} from './events-api';

const visibilityLabel: Record<WishlistVisibility, string> = {
    private: 'Privada',
    assigned: 'Visible tras el sorteo',
    group: 'Compartida con el grupo',
};

function formatPrice(priceCents: number | null, currency: string) {
    if (priceCents === null) return null;

    return new Intl.NumberFormat('es', {
        style: 'currency',
        currency,
    }).format(priceCents / 100);
}

export function MemberWishlistPage({
    eventId,
    memberId,
}: {
    eventId: string;
    memberId: string;
}) {
    const [data, setData] = useState<SharedWishlistResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            setData(await getMemberWishlist(eventId, memberId));
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo cargar la wishlist.',
            );
        } finally {
            setIsLoading(false);
        }
    }, [eventId, memberId]);

    useEffect(() => {
        void load();
    }, [load]);

    usePageTitle(
        data
            ? `Wishlist de ${data.owner.name} — RONDA`
            : 'Wishlist — RONDA',
    );

    if (isLoading) {
        return <PageLoader label="Cargando wishlist" />;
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
                        <Alert tone="error" title="Wishlist no disponible">
                            {error}
                        </Alert>
                        <Button variant="secondary" onClick={() => void load()}>
                            Reintentar
                        </Button>
                    </div>
                ) : data ? (
                    <>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                Wishlist
                            </p>
                            <Badge tone="neutral">
                                {visibilityLabel[data.wishlist.visibility]}
                            </Badge>
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                            Lo que le gustaría a {data.owner.name}
                        </h1>
                        <p className="mt-2 text-sm text-text-muted">
                            @{data.owner.username ?? 'sin-usuario'}
                        </p>

                        <Card className="mt-8">
                            {data.items.length === 0 ? (
                                <EmptyState
                                    title="Todavía no hay elementos"
                                    description="Esta persona aún no ha añadido ideas a su wishlist."
                                />
                            ) : (
                                <ul className="divide-y divide-border">
                                    {data.items.map((item) => (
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
                                                        data.currency,
                                                    )}
                                                </span>
                                            ) : null}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </>
                ) : null}
            </main>

            <SiteFooter />
        </div>
    );
}
