export function Logo({ className = '' }: { className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <span
                aria-hidden="true"
                className="relative grid size-8 place-items-center rounded-full border border-accent/40 bg-accent/10"
            >
                <span className="absolute inset-1 rounded-full border border-accent/20" />
                <span className="size-2.5 rounded-full bg-accent" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-[0.18em] text-text">
                RONDA
            </span>
        </span>
    );
}
