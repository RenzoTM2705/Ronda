/**
 * End-to-end smoke test for Fase 5 (close + secure draw).
 *
 * Requires a running API with migrated database:
 *   pnpm api:dev
 *   pnpm api:smoke:draw
 *
 * Requires DATABASE_URL to verify assignments and the post-revelation lock.
 * Test rows are removed at the end.
 */

const baseUrl = process.env.API_URL ?? 'http://localhost:3001';
const stamp = Date.now().toString(36);
const password = 'fase5-smoke-123';

class Client {
    constructor(name) {
        this.name = name;
        this.cookies = new Map();
        this.userId = null;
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
const alice = new Client('alice');
const bob = new Client('bob');
const carol = new Client('carol');
const outsider = new Client('outsider');
const anonymous = new Client('anonymous');

const createdEventIds = [];
let sqlClient = null;

async function getSql() {
    if (!sqlClient) {
        const { default: postgres } = await import('postgres');
        sqlClient = postgres(process.env.DATABASE_URL, { max: 1 });
    }

    return sqlClient;
}

async function signup(client, username, name) {
    const res = await client.post('/api/auth/sign-up/username', {
        username,
        name,
        password,
    });
    assert(res.status === 200, `signup ${username}: ${res.status}`);
    client.userId = res.body.user.id;
}

try {
    await signup(organizer, `fase5_org_${stamp}`, 'Organizadora');
    await signup(alice, `fase5_alice_${stamp}`, 'Alice');
    await signup(bob, `fase5_bob_${stamp}`, 'Bob');
    await signup(carol, `fase5_carol_${stamp}`, 'Carol');
    await signup(outsider, `fase5_out_${stamp}`, 'Ajena');

    const created = await organizer.post('/api/events', {
        name: 'Ronda sorteo smoke',
        status: 'open',
    });
    assert(created.status === 201, `create event: ${created.status}`);
    const eventId = created.body.event.id;
    createdEventIds.push(eventId);

    const invitation = await organizer.post(
        `/api/events/${eventId}/invitations`,
        { expiresInDays: 7 },
    );
    assert(invitation.status === 201, `invitation: ${invitation.status}`);

    for (const client of [alice, bob, carol]) {
        const joined = await client.post(`/api/join/${invitation.body.token}`);
        assert(joined.status === 200, `join ${client.name}: ${joined.status}`);
    }

    // Draw cannot run before closing registrations.
    const earlyDraw = await organizer.post(`/api/events/${eventId}/draw`, {
        drawId: crypto.randomUUID(),
    });
    assert(earlyDraw.status === 409, `early draw: ${earlyDraw.status}`);

    // Non-organizers cannot close or draw.
    const participantClose = await alice.post(
        `/api/events/${eventId}/close`,
    );
    assert(participantClose.status === 403, 'participant close should be 403');

    const participantDraw = await alice.post(`/api/events/${eventId}/draw`, {
        drawId: crypto.randomUUID(),
    });
    assert(participantDraw.status === 403, 'participant draw should be 403');

    const outsiderClose = await outsider.post(`/api/events/${eventId}/close`);
    assert(outsiderClose.status === 403, 'outsider close should be 403');

    const anonymousClose = await anonymous.post(
        `/api/events/${eventId}/close`,
    );
    assert(anonymousClose.status === 401, 'anonymous close should be 401');

    // Close registrations.
    const closed = await organizer.post(`/api/events/${eventId}/close`);
    assert(closed.status === 200, `close: ${closed.status}`);
    assert(closed.body.event.status === 'closed', 'event should be closed');

    const closedAgain = await organizer.post(`/api/events/${eventId}/close`);
    assert(closedAgain.status === 200, 'close should be idempotent');

    const lateJoin = await outsider.post(`/api/join/${invitation.body.token}`);
    assert(lateJoin.status === 403, `late join: ${lateJoin.status}`);

    // First draw.
    const drawId = crypto.randomUUID();
    const first = await organizer.post(`/api/events/${eventId}/draw`, {
        drawId,
    });
    assert(first.status === 201, `first draw: ${first.status}`);
    assert(first.body.draw.id === drawId, 'draw id should be the idempotency key');
    assert(first.body.draw.participantCount === 4, 'participant count');
    assert(first.body.draw.revealedCount === 0, 'revealed count');
    assert(!('assignments' in first.body), 'assignments must not be exposed');

    const detail = await organizer.request(`/api/events/${eventId}`);
    assert(detail.status === 200, `detail: ${detail.status}`);
    assert(detail.body.event.status === 'drawn', 'event should be drawn');
    assert(detail.body.event.members.length === 4, 'four members');
    assert(detail.body.event.draw.id === drawId, 'draw summary id');
    const serialized = JSON.stringify(detail.body);
    assert(!serialized.includes('recipientId'), 'recipient ids leaked');
    assert(!serialized.includes('giverId'), 'giver ids leaked');
    assert(!serialized.includes('gift_assignments'), 'assignments leaked');

    const participantDetail = await alice.request(`/api/events/${eventId}`);
    assert(participantDetail.status === 200, 'participant detail');
    assert(participantDetail.body.event.draw === null, 'participant draw summary');

    const participantSummary = await alice.request(
        `/api/events/${eventId}/draw`,
    );
    assert(participantSummary.status === 403, 'participant draw summary 403');

    const organizerSummary = await organizer.request(
        `/api/events/${eventId}/draw`,
    );
    assert(organizerSummary.status === 200, 'organizer draw summary');
    assert(organizerSummary.body.draw.id === drawId, 'summary id');
    assert(organizerSummary.body.draw.canRedraw === true, 'can redraw');

    // Same draw_id must be idempotent.
    const retry = await organizer.post(`/api/events/${eventId}/draw`, {
        drawId,
    });
    assert(retry.status === 201, `retry draw: ${retry.status}`);
    assert(retry.body.draw.id === drawId, 'retry keeps draw id');
    assert(retry.body.draw.idempotent === true, 'retry should be idempotent');

    // Re-draw before revelation.
    const secondDrawId = crypto.randomUUID();
    const second = await organizer.post(`/api/events/${eventId}/draw`, {
        drawId: secondDrawId,
    });
    assert(second.status === 201, `second draw: ${second.status}`);
    assert(second.body.draw.id !== drawId, 're-draw should create a new draw');
    assert(second.body.draw.participantCount === 4, 're-draw participants');

    // Verify the permutation directly in the database.
    const sql = await getSql();

    const [stats] = await sql`
        select
            count(*)::int as total,
            count(distinct giver_id)::int as givers,
            count(distinct recipient_id)::int as recipients,
            count(*) filter (where giver_id = recipient_id)::int as self_assignments
        from gift_assignments
        where draw_id = ${secondDrawId}
    `;
    assert(stats.total === 4, `assignments=${stats.total}`);
    assert(stats.givers === 4, `givers=${stats.givers}`);
    assert(stats.recipients === 4, `recipients=${stats.recipients}`);
    assert(stats.self_assignments === 0, 'self assignment found');

    // Re-draw is forbidden after the first revelation.
    await sql`
        update gift_assignments
        set revealed_at = now()
        where id = (
            select id from gift_assignments
            where draw_id = ${secondDrawId}
            limit 1
        )
    `;

    const blocked = await organizer.post(`/api/events/${eventId}/draw`, {
        drawId: crypto.randomUUID(),
    });
    assert(blocked.status === 409, `post-revelation redraw: ${blocked.status}`);
    assert(
        typeof blocked.body.error === 'string' &&
            blocked.body.error.includes('revel'),
        'post-revelation error message',
    );

    console.log('Smoke draw OK');
} finally {
    if (process.env.DATABASE_URL) {
        try {
            const sql = await getSql();

            for (const eventId of createdEventIds) {
                await sql`delete from events where id = ${eventId}`;
            }
            await sql`delete from "user" where username like 'fase5_%'`;
        } catch (error) {
            console.error('cleanup failed', error);
        } finally {
            if (sqlClient) await sqlClient.end();
        }
    }
}
