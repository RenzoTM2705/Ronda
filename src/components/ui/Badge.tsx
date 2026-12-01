import type { HTMLAttributes } from 'react';

type BadgeTone =
    | 'neutral'
    | 'primary'
    | 'accent'
    | 'success'
    | 'warning'
    | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
    neutral: 'border-border bg-surface-raised text-text-muted',
    primary: 'border-primary/40 bg-primary/10 text-primary',
    accent: 'border-accent/40 bg-accent/10 text-accent',
    success: 'border-primary/40 bg-primary/10 text-primary',
    warning: 'border-accent/40 bg-accent/10 text-accent',
    danger: 'border-error/40 bg-error-surface text-error',
};

export function Badge({
    tone = 'neutral',
    className = '',
    ...props
}: BadgeProps) {
    return (
        <span
            className={[
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                toneClasses[tone],
                className,
            ].join(' ')}
            {...props}
        />
    );
}
