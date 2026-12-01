import { useEffect, useState } from 'react';
import { Link } from '@/components/Link';
import { navigate } from '@/app/router';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Alert, Button, Card } from '@/components/ui';
import { ArrowRightIcon, CheckIcon, ShieldIcon } from '@/components/icons';
import { usePageTitle } from '@/hooks/usePageTitle';
import { getJoinPreview, joinEvent } from './events-api';

function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(date);
}

export function JoinPage({ token }: { token: string }) {
    usePageTitle('Incorporarme — RONDA');

    const [preview, setPreview] = useState<{
        eventName: string;
        status: string;
        expiresAt: string;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        let active = true;

        async function load() {
            setIsLoading(true);
            setError(null);

            try {
                const data = await getJoinPreview(token);
                if (!active) return;
                setPreview(data);
            } catch (cause) {
                if (!active) return;
                setError(
                    cause instanceof Error
                        ? cause.message
                        : 'No se pudo verificar la invitación.',
                );
            } finally {
                if (active) setIsLoading(false);
            }
        }

        void load();

        return () => {
            active = false;
        };
    }, [token]);

    async function handleJoin() {
        setError(null);
        setIsJoining(true);

        try {
            const result = await joinEvent(token);
            navigate(`/events/${result.eventId}`);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo incorporar al intercambio.',
            );
            setIsJoining(false);
        }
    }

    if (isLoading) {
        return <PageLoader label="Comprobando invitación" />;
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="flex flex-1 items-center justify-center px-6 py-12"
            >
                <div className="w-full max-w-md">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
                    >
                        <ArrowRightIcon className="size-4 rotate-180" />
                        Volver al inicio
                    </Link>

                    <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                        Invitación
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold text-text">
                        ¿Quieres incorporarte?
                    </h1>

                    {error && !preview ? (
                        <div className="mt-6">
                            <Alert tone="error" title="Invitación no válida">
                                {error}
                            </Alert>
                        </div>
                    ) : preview ? (
                        <Card className="mt-6">
                            <p className="text-sm text-text-muted">
                                Te han invitado a
                            </p>
                            <p className="mt-1 font-heading text-xl font-semibold text-text">
                                {preview.eventName}
                            </p>
                            <p className="mt-2 text-sm text-text-subtle">
                                Enlace válido hasta el{' '}
                                {formatDate(preview.expiresAt)}.
                            </p>

                            <div className="mt-4 flex items-start gap-3 rounded-md border border-border bg-background p-3 text-sm text-text-muted">
                                <ShieldIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                                <span>
                                    Solo podrás ver la información pública del
                                    intercambio y tus propios datos.
                                </span>
                            </div>

                            {preview.status !== 'open' ? (
                                <div className="mt-4">
                                    <Alert tone="warning">
                                        Las inscripciones no están abiertas
                                        ahora mismo.
                                    </Alert>
                                </div>
                            ) : null}

                            {error ? (
                                <div className="mt-4">
                                    <Alert tone="error">{error}</Alert>
                                </div>
                            ) : null}

                            <Button
                                className="mt-5 w-full"
                                isLoading={isJoining}
                                disabled={preview.status !== 'open'}
                                onClick={() => void handleJoin()}
                            >
                                <CheckIcon className="size-4" />
                                Incorporarme a este intercambio
                            </Button>
                        </Card>
                    ) : null}
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
