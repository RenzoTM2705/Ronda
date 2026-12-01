/**
 * End-to-end smoke test for Fase 3 (events + invitations).
 *
 * Requires a running API with a migrated database:
 *   pnpm api:dev
 *   node server/scripts/smoke-events.mjs
 *
 * Optional DB cleanup when DATABASE_URL is set (removes fase3_* test rows).
 */

const baseUrl = process.env.API_URL ?? 'http://localhost:3001';
const stamp = Date.now().toString(36);

const password = 'fase3-smoke-123';

class Client {
    constructor(name) {
        this.name = name;
        this.cookies = new Map();
    }

    cookieHeader() {
        return [...this.cookies.entries()]
            .map(([k, v]) => `${k}=${v}`)
            .join('; ');
    }

    storeCookies(response) {
        const setCookies =
            typeof response.headers.getSetCookie === 'function'
                ? response.headers.getSetCookie()
                : [];

        for (const raw of setCookies) {
            const [pair] = raw.split(';');
            const i = pair.indexOf('=');
            if (i > 0) this.cookies.set(pair.slice(0, i), pair.slice(i + 1));
        }
    }

    async request(path, init = {}) {
        const headers = new Headers(init.headers);
        headers.set('origin', 'http://localhost:5173');
        headers.set('content-type', 'application/json');
        if (this.cookies.size > 0) headers.set('cookie', this.cookieHeader());

        const response = await fetch(`${baseUrl}${path}`, {
            ...init,
            headers,
            redirect: 'manual',
        });

        this.storeCookies(response);

        const text = await response.text();
        let body = null;
        try {
            body = text ? JSON.parse(text) : null;
        } catch {
            body = text;
        }

        return { status: response.status, body };
    }

    post(path, payload) {
        return this.request(path, {
            method: 'POST',
            body: JSON.stringify(payload ?? {}),
        });
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

const organizer = new Client('org');
const invited = new Client('invited');
const outsider = new Client('outsider');

async function signup(client, username, name) {
    const res = await client.post('/api/auth/sign-up/username', {
        username,
        name,
        password,
    });
    assert(res.status === 200, `signup ${username}: ${res.status}`);
}

let createdEventId = null;

try {
    const orgUsername = `fase3_org_${stamp}`;
    const invUsername = `fase3_inv_${stamp}`;
    const outUsername = `fase3_out_${stamp}`;

    await signup(organizer, orgUsername, 'Organizadora');
    await signup(invited, invUsername, 'Invitada');
    await signup(outsider, outUsername, 'Ajena');

    // Crear intercambio (organizadora).
    const created = await organizer.post('/api/events', {
        name: 'Ronda smoke',
        description: 'Prueba',
        status: 'open',
    });
    assert(created.status === 201, `create event: ${created.status}`);
    createdEventId = created.body.event.id;

    // Lista propia.
    const list = await organizer.request('/api/events');
    assert(list.status === 200, `list: ${list.status}`);
    assert(
        list.body.events.some((e) => e.id === createdEventId),
        'event not in list',
    );

    // Invitación.
    const invitation = await organizer.post(
        `/api/events/${createdEventId}/invitations`,
        { expiresInDays: 7 },
    );
    assert(invitation.status === 201, `invitation: ${invitation.status}`);
    const token = invitation.body.token;
    const invitationId = invitation.body.invitation.id;
    assert(typeof token === 'string' && token.length >= 16, 'token missing');
    assert(
        !('tokenHash' in invitation.body.invitation),
        'tokenHash leaked',
    );

    // Preview sin token privado.
    const preview = await invited.request(`/api/join/${token}`);
    assert(preview.status === 200, `preview: ${preview.status}`);
    assert(preview.body.eventName === 'Ronda smoke', 'preview name');

    // Incorporación.
    const joined = await invited.post(`/api/join/${token}`);
    assert(joined.status === 200, `join: ${joined.status}`);
    assert(joined.body.eventId === createdEventId, 'join event id');

    // No duplicar participación.
    const joinedAgain = await invited.post(`/api/join/${token}`);
    assert(joinedAgain.status === 200, `join again: ${joinedAgain.status}`);
    assert(joinedAgain.body.alreadyJoined === true, 'alreadyJoined false');

    const detail = await organizer.request(`/api/events/${createdEventId}`);
    assert(detail.status === 200, `detail: ${detail.status}`);
    assert(
        detail.body.event.members.length === 2,
        `members=${detail.body.event.members.length}`,
    );

    // Autorización server-side.
    const memberDetail = await invited.request(
        `/api/events/${createdEventId}`,
    );
    assert(memberDetail.status === 200, 'member detail');
    assert(memberDetail.body.event.myRole === 'participant', 'myRole');

    const editForbidden = await invited.request(
        `/api/events/${createdEventId}`,
        { method: 'PATCH', body: JSON.stringify({ name: 'x' }) },
    );
    assert(editForbidden.status === 403, `edit 403 got ${editForbidden.status}`);

    const inviteForbidden = await invited.post(
        `/api/events/${createdEventId}/invitations`,
        {},
    );
    assert(
        inviteForbidden.status === 403,
        `invite 403 got ${inviteForbidden.status}`,
    );

    const listInvitesForbidden = await invited.request(
        `/api/events/${createdEventId}/invitations`,
    );
    assert(listInvitesForbidden.status === 403, 'list invitations 403');

    const outsiderForbidden = await outsider.request(
        `/api/events/${createdEventId}`,
    );
    assert(outsiderForbidden.status === 403, `outsider 403`);

    const anonymous = await new Client('anon').request(
        `/api/events/${createdEventId}`,
    );
    assert(anonymous.status === 401, `anon 401 got ${anonymous.status}`);

    const missing = await organizer.request(
        '/api/events/00000000-0000-0000-0000-000000000000',
    );
    assert(missing.status === 404, `404 got ${missing.status}`);

    // Revocación de invitación.
    const revoked = await organizer.request(
        `/api/events/${createdEventId}/invitations/${invitationId}`,
        { method: 'DELETE' },
    );
    assert(revoked.status === 200, `revoke: ${revoked.status}`);
    assert(revoked.body.invitation.revokedAt !== null, 'revokedAt');

    const afterRevoke = await outsider.request(`/api/join/${token}`);
    assert(afterRevoke.status === 404, `revoked token 404 got ${afterRevoke.status}`);

    console.log('Smoke events OK');
} finally {
    if (process.env.DATABASE_URL && createdEventId) {
        try {
            const { default: postgres } = await import('postgres');
            const sql = postgres(process.env.DATABASE_URL, { max: 1 });
            await sql`delete from events where id = ${createdEventId}`;
            await sql`delete from "user" where username like 'fase3_%'`;
            await sql.end();
        } catch (error) {
            console.error('cleanup failed', error);
        }
    }
}
