import { useState } from 'react';
import { Alert, Button, Card } from '@/components/ui';
import { GiftIcon } from '@/components/icons';
import {
    closeEvent,
    performDraw,
    type EventDetail,
} from './events-api';

function formatDateTime(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('es', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

export function DrawPanel({
    event,
    onChanged,
}: {
    event: EventDetail;
    onChanged: () => void;
}) {
    const [isWorking, setIsWorking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const canDraw = event.members.length >= 2;

    async function handleClose() {
        if (
            !window.confirm(
                'Al cerrar las inscripciones nadie más podrá unirse con el enlace de invitación. ¿Continuar?',
            )
        ) {
            return;
        }

        setError(null);
        setNotice(null);
        setIsWorking(true);

        try {
            await closeEvent(event.id);
            setNotice('Inscripciones cerradas.');
            onChanged();
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudieron cerrar las inscripciones.',
            );
        } finally {
            setIsWorking(false);
        }
    }

    async function handleDraw() {
        if (
            !window.confirm(
                'Se repartirán las asignaciones de forma aleatoria. Cada participante verá solo la suya en la revelación. ¿Realizar el sorteo?',
            )
        ) {
            return;
        }

        setError(null);
        setNotice(null);
        setIsWorking(true);

        try {
            // Stable idempotency key for this attempt. A retry after a network
            // error must not create a second draw.
            const drawId = crypto.randomUUID();
            await performDraw(event.id, drawId);
            setNotice('Sorteo realizado. Las asignaciones siguen siendo privadas.');
            onChanged();
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo realizar el sorteo.',
            );
        } finally {
            setIsWorking(false);
        }
    }

    return (
        <Card className="mt-8">
            <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-accent">
                    <GiftIcon className="size-5" />
                </span>
                <div>
                    <h2 className="font-heading text-lg font-semibold text-text">
                        Sorteo
                    </h2>
                    <p className="mt-1 text-sm text-text-muted">
                        El organizador no puede ver las asignaciones. Cada
                        participante verá únicamente la suya en la revelación.
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-text-muted">
                <span>
                    Participantes: <strong className="text-text">{event.members.length}</strong>
                </span>
                {event.draw ? (
                    <span>
                        Sorteo: <strong className="text-text">{formatDateTime(event.draw.createdAt)}</strong>
                    </span>
                ) : null}
            </div>

            {event.status === 'draft' ? (
                <p className="mt-4 text-sm text-text-muted">
                    Abre las inscripciones del intercambio para poder cerrarlas
                    y realizar el sorteo.
                </p>
            ) : null}

            {event.status === 'open' ? (
                <div className="mt-4 space-y-3">
                    <p className="text-sm text-text-muted">
                        Cierra las inscripciones cuando ya estén todos. El
                        enlace de invitación dejará de permitir incorporaciones.
                    </p>
                    <Button
                        variant="secondary"
                        isLoading={isWorking}
                        onClick={() => void handleClose()}
                    >
                        Cerrar inscripciones
                    </Button>
                </div>
            ) : null}

            {event.status === 'closed' ? (
                <div className="mt-4 space-y-3">
                    <p className="text-sm text-text-muted">
                        Las inscripciones están cerradas. Puedes realizar el
                        sorteo cuando quieras.
                    </p>
                    {!canDraw ? (
                        <Alert tone="warning">
                            Necesitas al menos dos participantes para sortear.
                        </Alert>
                    ) : null}
                    <Button
                        isLoading={isWorking}
                        disabled={!canDraw}
                        onClick={() => void handleDraw()}
                    >
                        Realizar sorteo
                    </Button>
                </div>
            ) : null}

            {event.status === 'drawn' ? (
                <div className="mt-4 space-y-3">
                    <Alert tone="success">
                        Sorteo realizado. Las asignaciones son privadas y no se
                        muestran al organizador.
                    </Alert>
                    {event.draw && !event.draw.canRedraw ? (
                        <Alert tone="warning">
                            Ya se ha revelado al menos una asignación. El sorteo
                            ya no se puede repetir.
                        </Alert>
                    ) : (
                        <Button
                            variant="secondary"
                            isLoading={isWorking}
                            onClick={() => void handleDraw()}
                        >
                            Repetir sorteo
                        </Button>
                    )}
                </div>
            ) : null}

            {notice ? <Alert tone="success">{notice}</Alert> : null}
            {error ? <Alert tone="error">{error}</Alert> : null}
        </Card>
    );
}
