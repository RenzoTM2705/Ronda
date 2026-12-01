import { AuthPanel } from '@/features/auth/AuthPanel';

export function HomePlaceholder() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16">
            <section className="max-w-xl text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                    Fase 1 — fundaciones
                </p>
                <h1 className="mt-4 text-4xl font-semibold text-text sm:text-5xl">
                    RONDA
                </h1>
                <p className="mt-3 text-lg text-text-muted">
                    Cada encuentro tiene su historia.
                </p>
                <p className="mt-8 text-sm text-text-subtle">
                    Cuentas, sesiones y base del backend listas. La landing, el
                    dashboard y los intercambios llegan en las siguientes fases.
                </p>
            </section>

            <div className="mt-10 w-full max-w-md">
                <AuthPanel />
            </div>

            <p className="mt-6 max-w-md text-center text-xs text-text-subtle">
                RONDA usa tu nombre de usuario como identificador. El correo es
                opcional y no se solicita para crear una cuenta.
            </p>
        </main>
    );
}
