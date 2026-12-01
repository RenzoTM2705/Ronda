import { useState } from 'react';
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
} from '@/components/ui';
import { signOut } from '@/features/auth/actions';
import { useAuth } from '@/features/auth/useAuth';
import { usePageTitle } from '@/hooks/usePageTitle';

const upcoming = [
    {
        title: 'Crear intercambios',
        description:
            'Ponle nombre, fecha y reglas a tu próxima ronda en minutos.',
        icon: SparklesIcon,
    },
    {
        title: 'Invitar a tu grupo',
        description:
            'Comparte un enlace privado y reúne a quienes van a participar.',
        icon: UsersIcon,
    },
    {
        title: 'Sortear y revelar',
        description:
            'Cada persona descubrirá su asignación sin que nadie más la vea.',
        icon: GiftIcon,
    },
];

function formatMemberSince(createdAt: string | Date | undefined) {
    if (!createdAt) return null;

    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat('es', {
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function DashboardPage() {
    usePageTitle('Tu panel — RONDA');

    const { user, refetch } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!user) return null;

    const firstName = user.name.trim().split(/\s+/)[0] ?? user.name;
    const memberSince = formatMemberSince(user.createdAt);

    async function handleSignOut() {
        setError(null);
        setIsSigningOut(true);

        try {
            await signOut();
            await refetch();
            navigate('/', { replace: true });
        } catch (cause) {
            setError(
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
                            Aquí vivirán tus intercambios. De momento, la mesa
                            está lista y el secreto a salvo.
                        </p>
                    </div>

                    <Badge tone="neutral" className="self-start sm:self-auto">
                        Sesión activa
                    </Badge>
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
                            <span className="font-mono text-xs text-text-subtle">
                                0 activos
                            </span>
                        </div>

                        <div className="mt-4">
                            <EmptyState
                                title="Tu primera ronda empieza aquí"
                                description="Cuando crees un intercambio, aparecerá en este panel con su estado y sus participantes."
                                action={
                                    <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                                        La creación de intercambios llega muy
                                        pronto
                                    </span>
                                }
                            />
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
                                {error ? (
                                    <Alert tone="error">{error}</Alert>
                                ) : null}
                            </div>
                        </Card>
                    </aside>
                </div>

                <section className="mt-12" aria-labelledby="proximamente-title">
                    <h2
                        id="proximamente-title"
                        className="font-heading text-lg font-semibold text-text"
                    >
                        Lo que viene
                    </h2>
                    <p className="mt-1 text-sm text-text-muted">
                        Estas son las siguientes piezas de RONDA.
                    </p>

                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {upcoming.map(({ title, description, icon: Icon }) => (
                            <Card key={title}>
                                <div className="flex items-start justify-between gap-3">
                                    <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-primary">
                                        <Icon className="size-5" />
                                    </span>
                                    <Badge tone="neutral">Próximamente</Badge>
                                </div>
                                <h3 className="mt-5 font-heading text-base font-semibold text-text">
                                    {title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                                    {description}
                                </p>
                            </Card>
                        ))}
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
