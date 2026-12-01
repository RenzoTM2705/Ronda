export function Spinner({
    className = '',
    label = 'Cargando',
}: {
    className?: string;
    label?: string;
}) {
    return (
        <span
            role="status"
            className={`inline-flex items-center justify-center ${className}`}
        >
            <span className="sr-only">{label}</span>
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-full animate-spin"
            >
                <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="opacity-25"
                />
                <path
                    d="M22 12a10 10 0 0 1-10 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </svg>
        </span>
    );
}
