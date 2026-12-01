export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md';

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'bg-primary text-background hover:bg-primary-hover active:bg-primary-active',
    secondary:
        'border border-border bg-surface text-text hover:border-border-strong hover:bg-surface-raised',
    ghost: 'bg-transparent text-text hover:bg-surface',
    destructive: 'bg-error text-background hover:brightness-110',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-11 px-5 text-sm sm:text-base',
};

export function buttonClasses({
    variant = 'primary',
    size = 'md',
    className = '',
}: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
} = {}) {
    return [
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        className,
    ].join(' ');
}
