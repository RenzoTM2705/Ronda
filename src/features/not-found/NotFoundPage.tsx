import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { LinkButton } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';

export function NotFoundPage() {
    usePageTitle('Página no encontrada — RONDA');

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader />

            <main
                id="contenido"
                tabIndex={-1}
                className="flex flex-1 items-center justify-center px-6 py-16"
            >
                <div className="max-w-md text-center">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                        Error 404
                    </p>
                    <h1 className="mt-4 text-4xl font-semibold text-text">
                        Esta página no existe.
                    </h1>
                    <p className="mt-4 text-text-muted">
                        Puede que el enlace haya cambiado o que la ronda aún no
                        haya empezado.
                    </p>
                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <LinkButton to="/">Volver al inicio</LinkButton>
                        <LinkButton to="/login" variant="secondary">
                            Entrar
                        </LinkButton>
                    </div>
                </div>
            </main>

            <SiteFooter />
        </div>
    );
}
