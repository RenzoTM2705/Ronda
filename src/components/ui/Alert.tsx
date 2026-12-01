import type { ReactNode } from 'react';

type AlertTone = 'error' | 'success' | 'info' | 'warning';

export interface AlertProps {
    tone?: AlertTone;
    title?: string;
    children: ReactNode;
    className?: string;
}

const toneClasses: Record<AlertTone, string> = {
    error: 'border-error/40 bg-error-surface text-error',
    success: 'border-primary/40 bg-primary/10 text-primary',
    info: 'border-border bg-surface-raised text-text-muted',
    warning: 'border-accent/40 bg-accent/10 text-accent',
};

export function Alert({
    tone = 'info',
    title,
    children,
    className = '',
}: AlertProps) {
    return (
        <div
            role={tone === 'error' ? 'alert' : 'status'}
            className={[
                'rounded-md border px-4 py-3 text-sm',
                toneClasses[tone],
                className,
            ].join(' ')}
        >
            {title ? <p className="font-medium">{title}</p> : null}
            <div className={title ? 'mt-1' : ''}>{children}</div>
        </div>
    );
}
