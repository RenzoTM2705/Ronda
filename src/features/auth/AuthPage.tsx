import { useEffect } from 'react';
import { navigate, useSearch } from '@/app/router';
import { safeNext } from '@/app/routes';
import { Link } from '@/components/Link';
import { ArrowRightIcon } from '@/components/icons';
import { PageLoader } from '@/components/layout/PageLoader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { AuthPanel, type AuthMode } from '@/features/auth/AuthPanel';
import { useAuth } from '@/features/auth/useAuth';
import { usePageTitle } from '@/hooks/usePageTitle';

const copy: Record<
    AuthMode,
    { title: string; subtitle: string; panelTitle: string }
> = {
    signin: {
        title: 'Bienvenido de nuevo',
        subtitle: 'Entra para seguir tu ronda.',
        panelTitle: 'Tu cuenta',
    },
    signup: {
        title: 'Empieza tu primera ronda',
        subtitle: 'Crea una cuenta sin correo. Solo tu usuario y contraseña.',
        panelTitle: 'Nueva cuenta',
    },
};

export function AuthPage({ mode }: { mode: AuthMode }) {
    usePageTitle(
        mode === 'signin' ? 'Entrar — RONDA' : 'Crear cuenta — RONDA',
    );

    const { user, isLoading } = useAuth();
    const search = useSearch();
    const next = safeNext(search.get('next'));

    useEffect(() => {
        if (!isLoading && user) {
            navigate(next, { replace: true });
        }
    }, [isLoading, user, next]);

    if (user) {
        return <PageLoader label="Abriendo tu panel" />;
    }

    const content = copy[mode];

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="flex flex-1 items-center justify-center px-6 py-12 sm:py-16"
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
                        {content.panelTitle}
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold text-text sm:text-4xl">
                        {content.title}
                    </h1>
                    <p className="mt-3 text-text-muted">{content.subtitle}</p>

                    <div className="mt-8">
                        <AuthPanel
                            initialMode={mode}
                            onAuthenticated={() => navigate(next)}
                        />
                    </div>

                    <p className="mt-4 text-center text-xs text-text-subtle">
                        No pedimos correo. Tu nombre de usuario es tu
                        identificador.
                    </p>
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
