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
    wishlistGroupVisible: boolean;
}

export interface EventDetail extends RondaEvent {
    myRole: MemberRole;
    members: EventMember[];
    draw: DrawSummary | null;
}

export interface DrawSummary {
    id: string;
    eventId: string;
    participantCount: number;
    createdAt: string;
    supersededAt: string | null;
    revealedCount: number;
    canRedraw: boolean;
}

export interface RevealedPreferences {
    likes: string | null;
    dislikes: string | null;
    giftIdeas: string | null;
    sizes: string | null;
    notes: string | null;
}

export interface RevealedAssignment {
    drawId: string;
    revealedAt: string;
    recipient: {
        userId: string;
        name: string;
        username: string | null;
    };
    preferences: RevealedPreferences | null;
    wishlist: {
        visibility: WishlistVisibility;
        items: WishlistItemData[];
    };
}

export interface RevealResponse {
    assignment: RevealedAssignment;
    event: {
        id: string;
        name: string;
        eventDate: string | null;
        budgetCents: number | null;
        currency: string;
    };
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

export type WishlistVisibility = 'private' | 'assigned' | 'group';

export interface ParticipantPreferences {
    id: string;
    eventId: string;
    userId: string;
    likes: string | null;
    dislikes: string | null;
    giftIdeas: string | null;
    sizes: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface PreferencesInput {
    likes: string | null;
    dislikes: string | null;
    giftIdeas: string | null;
    sizes: string | null;
    notes: string | null;
}

export interface WishlistItemData {
    id: string;
    wishlistId: string;
    title: string;
    url: string | null;
    priceCents: number | null;
    notes: string | null;
    sortOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface WishlistItemInput {
    title: string;
    url: string | null;
    priceCents: number | null;
    notes: string | null;
}

export interface OwnWishlist {
    id: string;
    eventId: string;
    userId: string;
    visibility: WishlistVisibility;
    createdAt: string;
    updatedAt: string;
}

export interface MyWishlistResponse {
    wishlist: OwnWishlist;
    items: WishlistItemData[];
}

export interface SharedWishlistResponse {
    owner: {
        userId: string;
        name: string;
        username: string | null;
    };
    currency: string;
    wishlist: {
        id: string;
        visibility: WishlistVisibility;
        updatedAt: string;
    };
    items: WishlistItemData[];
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

export function deleteEvent(eventId: string) {
    return apiFetch<{ deleted: boolean; eventId: string }>(
        `/api/events/${encodeURIComponent(eventId)}`,
        { method: 'DELETE' },
    );
}

// ---------------------------------- Sorteo ----------------------------------

export function closeEvent(eventId: string) {
    return apiFetch<{ event: RondaEvent }>(
        `/api/events/${encodeURIComponent(eventId)}/close`,
        { method: 'POST' },
    ).then((data) => data.event);
}

export function performDraw(eventId: string, drawId: string) {
    return apiFetch<{ draw: DrawSummary }>(
        `/api/events/${encodeURIComponent(eventId)}/draw`,
        { method: 'POST', body: JSON.stringify({ drawId }) },
    ).then((data) => data.draw);
}

export function getDrawSummary(eventId: string) {
    return apiFetch<{ draw: DrawSummary | null }>(
        `/api/events/${encodeURIComponent(eventId)}/draw`,
    ).then((data) => data.draw);
}

export function revealMyAssignment(eventId: string) {
    return apiFetch<RevealResponse>(
        `/api/events/${encodeURIComponent(eventId)}/reveal`,
        { method: 'POST' },
    );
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

// ------------------------------- Preferencias -------------------------------

export function getMyPreferences(eventId: string) {
    return apiFetch<{ preferences: ParticipantPreferences | null }>(
        `/api/events/${encodeURIComponent(eventId)}/preferences`,
    ).then((data) => data.preferences);
}

export function saveMyPreferences(
    eventId: string,
    input: PreferencesInput,
) {
    return apiFetch<{ preferences: ParticipantPreferences }>(
        `/api/events/${encodeURIComponent(eventId)}/preferences`,
        { method: 'PUT', body: JSON.stringify(input) },
    ).then((data) => data.preferences);
}

// -------------------------------- Wishlist ----------------------------------

export function getMyWishlist(eventId: string) {
    return apiFetch<MyWishlistResponse>(
        `/api/events/${encodeURIComponent(eventId)}/wishlist`,
    );
}

export function setWishlistVisibility(
    eventId: string,
    visibility: WishlistVisibility,
) {
    return apiFetch<{ wishlist: OwnWishlist }>(
        `/api/events/${encodeURIComponent(eventId)}/wishlist`,
        { method: 'PUT', body: JSON.stringify({ visibility }) },
    ).then((data) => data.wishlist);
}

export function addWishlistItem(
    eventId: string,
    input: WishlistItemInput,
) {
    return apiFetch<{ item: WishlistItemData }>(
        `/api/events/${encodeURIComponent(eventId)}/wishlist/items`,
        { method: 'POST', body: JSON.stringify(input) },
    ).then((data) => data.item);
}

export function updateWishlistItem(
    eventId: string,
    itemId: string,
    input: Partial<WishlistItemInput>,
) {
    return apiFetch<{ item: WishlistItemData }>(
        `/api/events/${encodeURIComponent(eventId)}/wishlist/items/${encodeURIComponent(itemId)}`,
        { method: 'PATCH', body: JSON.stringify(input) },
    ).then((data) => data.item);
}

export function deleteWishlistItem(eventId: string, itemId: string) {
    return apiFetch<{ deleted: boolean }>(
        `/api/events/${encodeURIComponent(eventId)}/wishlist/items/${encodeURIComponent(itemId)}`,
        { method: 'DELETE' },
    );
}

export function getMemberWishlist(eventId: string, memberId: string) {
    return apiFetch<SharedWishlistResponse>(
        `/api/events/${encodeURIComponent(eventId)}/members/${encodeURIComponent(memberId)}/wishlist`,
    );
}
