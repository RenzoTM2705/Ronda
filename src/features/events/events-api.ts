import { apiFetch } from '@/services/api';

export type EventStatus =
    | 'draft'
    | 'open'
    | 'closed'
    | 'drawn'
    | 'completed'
    | 'cancelled';

export type MemberRole = 'organizer' | 'participant';

export interface RondaEvent {
    id: string;
    organizerId: string;
    name: string;
    description: string | null;
    eventDate: string | null;
    budgetCents: number | null;
    currency: string;
    rules: string | null;
    status: EventStatus;
    createdAt: string;
    updatedAt: string;
    myRole?: MemberRole;
}

export interface EventMember {
    userId: string;
    name: string;
    username: string | null;
    role: MemberRole;
    joinedAt: string;
}

export interface EventDetail extends RondaEvent {
    myRole: MemberRole;
    members: EventMember[];
}

export interface EventInvitation {
    id: string;
    eventId: string;
    createdAt: string;
    expiresAt: string;
    revokedAt: string | null;
}

export interface CreatedInvitation {
    invitation: EventInvitation;
    token: string;
}

export interface EventFormInput {
    name: string;
    description: string | null;
    eventDate: string | null;
    budgetCents: number | null;
    currency: string;
    rules: string | null;
    status: 'draft' | 'open';
}

export function listEvents() {
    return apiFetch<{ events: RondaEvent[] }>('/api/events').then(
        (data) => data.events,
    );
}

export function createEvent(input: EventFormInput) {
    return apiFetch<{ event: RondaEvent }>('/api/events', {
        method: 'POST',
        body: JSON.stringify(input),
    }).then((data) => data.event);
}

export function getEvent(eventId: string) {
    return apiFetch<{ event: EventDetail }>(
        `/api/events/${encodeURIComponent(eventId)}`,
    ).then((data) => data.event);
}

export function updateEvent(
    eventId: string,
    input: Partial<EventFormInput>,
) {
    return apiFetch<{ event: RondaEvent }>(
        `/api/events/${encodeURIComponent(eventId)}`,
        { method: 'PATCH', body: JSON.stringify(input) },
    ).then((data) => data.event);
}

export function createInvitation(eventId: string, expiresInDays = 30) {
    return apiFetch<CreatedInvitation>(
        `/api/events/${encodeURIComponent(eventId)}/invitations`,
        { method: 'POST', body: JSON.stringify({ expiresInDays }) },
    );
}

export function listInvitations(eventId: string) {
    return apiFetch<{ invitations: EventInvitation[] }>(
        `/api/events/${encodeURIComponent(eventId)}/invitations`,
    ).then((data) => data.invitations);
}

export function revokeInvitation(eventId: string, invitationId: string) {
    return apiFetch<{ invitation: EventInvitation }>(
        `/api/events/${encodeURIComponent(eventId)}/invitations/${encodeURIComponent(invitationId)}`,
        { method: 'DELETE' },
    ).then((data) => data.invitation);
}

export function getJoinPreview(token: string) {
    return apiFetch<{
        eventName: string;
        status: EventStatus;
        expiresAt: string;
    }>(`/api/join/${encodeURIComponent(token)}`);
}

export function joinEvent(token: string) {
    return apiFetch<{ eventId: string; alreadyJoined: boolean }>(
        `/api/join/${encodeURIComponent(token)}`,
        { method: 'POST' },
    );
}
