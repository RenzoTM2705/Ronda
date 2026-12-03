import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button } from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import {
    createInvitation,
    listInvitations,
    revokeInvitation,
    type EventInvitation,
} from './events-api';

function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(date);
}

export function InvitationPanel({ eventId }: { eventId: string }) {
    const [invitations, setInvitations] = useState<EventInvitation[]>([]);
    const [newToken, setNewToken] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadInvitations = useCallback(async () => {
        try {
            const list = await listInvitations(eventId);
            setInvitations(list);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudieron cargar las invitaciones.',
            );
        } finally {
            setIsLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        void loadInvitations();
    }, [loadInvitations]);

    const invitationLink = newToken
        ? `${window.location.origin}/join/${newToken}`
        : null;

    async function handleCreate() {
        setError(null);
        setCopied(false);
        setIsCreating(true);

        try {
            const result = await createInvitation(eventId);
            setNewToken(result.token);
            await loadInvitations();
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo crear la invitación.',
            );
        } finally {
            setIsCreating(false);
        }
    }

    async function handleCopy() {
        if (!invitationLink) return;

        try {
            await navigator.clipboard.writeText(invitationLink);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setError(
                'No se pudo copiar automáticamente. Copia el enlace manualmente.',
            );
        }
    }

    async function handleRevoke(invitationId: string) {
        setError(null);

        try {
            await revokeInvitation(eventId, invitationId);
            if (newToken) setNewToken(null);
            await loadInvitations();
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo revocar la invitación.',
            );
        }
    }

    const activeCount = invitations.filter((i) => !i.revokedAt).length;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-heading text-base font-semibold text-text">
                        Enlace de invitación
                    </h3>
                    <p className="mt-1 text-sm text-text-muted">
                        Comparte un enlace único. Puedes revocarlo cuando
                        quieras.
                    </p>
                </div>
                <Badge tone="neutral" className="shrink-0">
                    {activeCount === 1
                        ? '1 activa'
                        : `${activeCount} activas`}
                </Badge>
            </div>

            <Button
                className="w-full"
                isLoading={isCreating}
                onClick={() => void handleCreate()}
            >
                Generar enlace de invitación
            </Button>

            {invitationLink ? (
                <div className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-4">
                    <p className="text-xs font-medium text-primary">
                        Copia este enlace ahora. No se puede recuperar después.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            readOnly
                            value={invitationLink}
                            aria-label="Enlace de invitación"
                            className="h-11 w-full rounded-md border border-border bg-background px-3 text-xs text-text"
                            onFocus={(event) => event.currentTarget.select()}
                        />
                        <Button
                            variant="secondary"
                            onClick={() => void handleCopy()}
                        >
                            {copied ? (
                                <>
                                    <CheckIcon className="size-4" />
                                    Copiado
                                </>
                            ) : (
                                'Copiar'
                            )}
                        </Button>
                    </div>
                </div>
            ) : null}

            {error ? <Alert tone="error">{error}</Alert> : null}

            <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-subtle">
                    Historial
                </p>
                {isLoading ? (
                    <p className="text-sm text-text-muted">
                        Cargando invitaciones…
                    </p>
                ) : invitations.length === 0 ? (
                    <p className="text-sm text-text-muted">
                        Aún no has generado enlaces.
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {invitations.map((invitation) => (
                            <li
                                key={invitation.id}
                                className="flex flex-col gap-2 rounded-md border border-border bg-background p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <p className="text-text">
                                        Caduca el {formatDate(invitation.expiresAt)}
                                    </p>
                                    <p className="text-xs text-text-subtle">
                                        Creado el {formatDate(invitation.createdAt)}
                                    </p>
                                </div>
                                {invitation.revokedAt ? (
                                    <Badge tone="danger">Revocada</Badge>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Badge tone="success">Activa</Badge>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                void handleRevoke(invitation.id)
                                            }
                                        >
                                            Revocar
                                        </Button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
