import {
    forwardRef,
    useId,
    type InputHTMLAttributes,
} from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    hint?: string;
    error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { id, label, hint, error, className = '', ...props },
    ref,
) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy =
        [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block text-sm font-medium text-text"
            >
                {label}
            </label>
            <input
                ref={ref}
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={[
                    'block h-11 w-full rounded-md border bg-background px-3 text-text',
                    'placeholder:text-text-subtle transition-colors',
                    'focus-visible:border-focus-ring',
                    error
                        ? 'border-error'
                        : 'border-border hover:border-border-strong',
                    className,
                ].join(' ')}
                {...props}
            />
            {hint && !error ? (
                <p id={hintId} className="text-xs text-text-subtle">
                    {hint}
                </p>
            ) : null}
            {error ? (
                <p id={errorId} className="text-sm text-error">
                    {error}
                </p>
            ) : null}
        </div>
    );
});
