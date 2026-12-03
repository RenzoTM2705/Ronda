import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    hint?: string;
    error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    function Textarea(
        { id, label, hint, error, className = '', rows = 4, ...props },
        ref,
    ) {
        const generatedId = useId();
        const textareaId = id ?? generatedId;
        const hintId = hint ? `${textareaId}-hint` : undefined;
        const errorId = error ? `${textareaId}-error` : undefined;
        const describedBy =
            [hintId, errorId].filter(Boolean).join(' ') || undefined;

        return (
            <div className="space-y-1.5">
                <label
                    htmlFor={textareaId}
                    className="block text-sm font-medium text-text"
                >
                    {label}
                </label>
                <textarea
                    ref={ref}
                    id={textareaId}
                    rows={rows}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    className={[
                        'block w-full rounded-md border bg-background px-3 py-2.5 text-text',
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
    },
);
