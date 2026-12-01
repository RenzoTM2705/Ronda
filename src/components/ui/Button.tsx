import {
    forwardRef,
    type ButtonHTMLAttributes,
    type ReactNode,
} from 'react';
import { Spinner } from './Spinner';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    children: ReactNode;
}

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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    function Button(
        {
            variant = 'primary',
            size = 'md',
            isLoading = false,
            className = '',
            children,
            disabled,
            type = 'button',
            ...props
        },
        ref,
    ) {
        return (
            <button
                ref={ref}
                type={type}
                disabled={disabled || isLoading}
                aria-busy={isLoading || undefined}
                className={[
                    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
                    'disabled:cursor-not-allowed disabled:opacity-60',
                    variantClasses[variant],
                    sizeClasses[size],
                    className,
                ].join(' ')}
                {...props}
            >
                {isLoading ? (
                    <Spinner className="size-4" label="Procesando" />
                ) : null}
                {children}
            </button>
        );
    },
);
