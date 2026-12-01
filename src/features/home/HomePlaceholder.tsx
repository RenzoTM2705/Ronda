export function HomePlaceholder() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16">
            <section className="max-w-xl text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[--color-accent]">
                    Fase 0b — esqueleto
                </p>
                <h1 className="mt-4 text-4xl font-semibold text-[--color-text] sm:text-5xl">
                    RONDA
                </h1>
                <p className="mt-3 text-lg text-[--color-text-muted]">
                    Cada encuentro tiene su historia.
                </p>
                <p className="mt-8 text-sm text-[--color-text-subtle]">
                    Esqueleto inicial sin lógica de negocio. Auth, sorteo y landing se
                    implementan en fases posteriores.
                </p>
            </section>
        </main>
    );
}