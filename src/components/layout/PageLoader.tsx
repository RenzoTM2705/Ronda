import { Spinner } from '@/components/ui';

export function PageLoader({ label = 'Cargando' }: { label?: string }) {
    return (
        <div className="grid min-h-dvh place-items-center px-6">
            <div className="flex flex-col items-center gap-3">
                <Spinner className="size-6 text-accent" />
                <p className="text-sm text-text-muted">{label}</p>
            </div>
        </div>
    );
}
