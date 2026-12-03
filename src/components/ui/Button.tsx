import {
    forwardRef,
    type ButtonHTMLAttributes,
    type ReactNode,
} from 'react';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button-styles';
import { Spinner } from './Spinner';

export type { ButtonSize, ButtonVariant } from './button-styles';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    children: ReactNode;
}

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
                className={buttonClasses({ variant, size, className })}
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
