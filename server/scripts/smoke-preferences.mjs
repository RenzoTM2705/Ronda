/**
 * End-to-end smoke test for Fase 4 (preferences + wishlist).
 *
 * Requires a running API with a migrated database:
 *   pnpm api:dev
 *   pnpm api:smoke:preferences
 *
 * Optional DB cleanup when DATABASE_URL is set (removes fase4_* test rows).
 */

const baseUrl = process.env.API_URL ?? 'http://localhost:3001';
const stamp = Date.now().toString(36);
const password = 'fase4-smoke-123';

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

    put(path, payload) {
        return this.request(path, {
            method: 'PUT',
            body: JSON.stringify(payload ?? {}),
        });
    }

    patch(path, payload) {
        return this.request(path, {
            method: 'PATCH',
            body: JSON.stringify(payload ?? {}),
        });
    }

    delete(path) {
        return this.request(path, { method: 'DELETE' });
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

const organizer = new Client('org');
const participant = new Client('participant');
const outsider = new Client('outsider');
const anonymous = new Client('anonymous');

let createdEventId = null;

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
    const orgUsername = `fase4_org_${stamp}`;
    const partUsername = `fase4_part_${stamp}`;
    const outUsername = `fase4_out_${stamp}`;

    await signup(organizer, orgUsername, 'Organizadora');
    await signup(participant, partUsername, 'Participante');
    await signup(outsider, outUsername, 'Ajena');

    const created = await organizer.post('/api/events', {
        name: 'Ronda preferencias smoke',
        status: 'open',
        currency: 'EUR',
    });
    assert(created.status === 201, `create event: ${created.status}`);
    createdEventId = created.body.event.id;

    const invitation = await organizer.post(
        `/api/events/${createdEventId}/invitations`,
        { expiresInDays: 7 },
    );
    assert(invitation.status === 201, `invitation: ${invitation.status}`);

    const joined = await participant.post(
        `/api/join/${invitation.body.token}`,
    );
    assert(joined.status === 200, `join: ${joined.status}`);

    // ------------------------------- Preferencias -------------------------------
    const emptyPrefs = await participant.request(
        `/api/events/${createdEventId}/preferences`,
    );
    assert(emptyPrefs.status === 200, `empty prefs: ${emptyPrefs.status}`);
    assert(emptyPrefs.body.preferences === null, 'expected null preferences');

    const savedPrefs = await organizer.put(
        `/api/events/${createdEventId}/preferences`,
        {
            likes: 'Libros y café',
            dislikes: 'Nada de perfumes',
            giftIdeas: 'Una libreta bonita',
            sizes: 'Talla M',
            notes: 'Sorpresa, por favor',
        },
    );
    assert(savedPrefs.status === 200, `save prefs: ${savedPrefs.status}`);
    assert(savedPrefs.body.preferences.likes === 'Libros y café', 'likes');

    const ownPrefs = await organizer.request(
        `/api/events/${createdEventId}/preferences`,
    );
    assert(ownPrefs.status === 200, `own prefs: ${ownPrefs.status}`);
    assert(ownPrefs.body.preferences.giftIdeas === 'Una libreta bonita', 'ideas');

    const updatedPrefs = await organizer.put(
        `/api/events/${createdEventId}/preferences`,
        {
            likes: 'Libros, café y plantas',
            dislikes: null,
            giftIdeas: null,
            sizes: null,
            notes: null,
        },
    );
    assert(updatedPrefs.status === 200, 'update prefs');
    assert(
        updatedPrefs.body.preferences.likes === 'Libros, café y plantas',
        'updated likes',
    );

    const participantPrefs = await participant.put(
        `/api/events/${createdEventId}/preferences`,
        { likes: 'Música' },
    );
    assert(participantPrefs.status === 200, 'participant prefs');

    const outsiderPrefs = await outsider.request(
        `/api/events/${createdEventId}/preferences`,
    );
    assert(outsiderPrefs.status === 403, `outsider prefs: ${outsiderPrefs.status}`);

    const anonPrefs = await anonymous.request(
        `/api/events/${createdEventId}/preferences`,
    );
    assert(anonPrefs.status === 401, `anon prefs: ${anonPrefs.status}`);

    const tooLong = await organizer.put(
        `/api/events/${createdEventId}/preferences`,
        { likes: 'x'.repeat(1001) },
    );
    assert(tooLong.status === 400, `too long prefs: ${tooLong.status}`);

    // --------------------------------- Wishlist ---------------------------------
    const emptyWishlist = await organizer.request(
        `/api/events/${createdEventId}/wishlist`,
    );
    assert(emptyWishlist.status === 200, `empty wishlist: ${emptyWishlist.status}`);
    assert(
        emptyWishlist.body.wishlist.visibility === 'private',
        'wishlist default should be private',
    );
    assert(emptyWishlist.body.items.length === 0, 'wishlist should be empty');

    const privateView = await participant.request(
        `/api/events/${createdEventId}/members/${organizer.userId}/wishlist`,
    );
    assert(privateView.status === 403, `private view: ${privateView.status}`);

    const groupVisibility = await organizer.put(
        `/api/events/${createdEventId}/wishlist`,
        { visibility: 'group' },
    );
    assert(groupVisibility.status === 200, 'set group visibility');
    assert(groupVisibility.body.wishlist.visibility === 'group', 'visibility');

    const itemOne = await organizer.post(
        `/api/events/${createdEventId}/wishlist/items`,
        {
            title: 'Libro de cocina',
            url: 'https://example.com/libro',
            priceCents: 1999,
            notes: 'Tapa dura si es posible',
        },
    );
    assert(itemOne.status === 201, `add item: ${itemOne.status}`);
    assert(itemOne.body.item.title === 'Libro de cocina', 'item title');

    const itemTwo = await organizer.post(
        `/api/events/${createdEventId}/wishlist/items`,
        { title: 'Planta pequeña' },
    );
    assert(itemTwo.status === 201, 'add second item');

    const ownWishlist = await organizer.request(
        `/api/events/${createdEventId}/wishlist`,
    );
    assert(ownWishlist.status === 200, 'own wishlist');
    assert(ownWishlist.body.items.length === 2, 'own wishlist items');

    const groupView = await participant.request(
        `/api/events/${createdEventId}/members/${organizer.userId}/wishlist`,
    );
    assert(groupView.status === 200, `group view: ${groupView.status}`);
    assert(groupView.body.items.length === 2, 'group view items');
    assert(groupView.body.currency === 'EUR', 'group view currency');
    assert(
        groupView.body.owner.name === 'Organizadora',
        'group view owner name',
    );

    const outsiderView = await outsider.request(
        `/api/events/${createdEventId}/members/${organizer.userId}/wishlist`,
    );
    assert(outsiderView.status === 403, `outsider view: ${outsiderView.status}`);

    const foreignUpdate = await participant.patch(
        `/api/events/${createdEventId}/wishlist/items/${itemOne.body.item.id}`,
        { title: 'Secuestrado' },
    );
    assert(foreignUpdate.status === 404, `foreign update: ${foreignUpdate.status}`);

    const foreignDelete = await participant.delete(
        `/api/events/${createdEventId}/wishlist/items/${itemOne.body.item.id}`,
    );
    assert(foreignDelete.status === 404, `foreign delete: ${foreignDelete.status}`);

    const editItem = await organizer.patch(
        `/api/events/${createdEventId}/wishlist/items/${itemOne.body.item.id}`,
        { title: 'Libro de cocina vegana', priceCents: 2499 },
    );
    assert(editItem.status === 200, `edit item: ${editItem.status}`);
    assert(
        editItem.body.item.title === 'Libro de cocina vegana',
        'edited title',
    );

    const invalidVisibility = await organizer.put(
        `/api/events/${createdEventId}/wishlist`,
        { visibility: 'public' },
    );
    assert(
        invalidVisibility.status === 400,
        `invalid visibility: ${invalidVisibility.status}`,
    );

    const invalidUrl = await organizer.post(
        `/api/events/${createdEventId}/wishlist/items`,
        { title: 'Enlace roto', url: 'javascript:alert(1)' },
    );
    assert(invalidUrl.status === 400, `invalid url: ${invalidUrl.status}`);

    const negativePrice = await organizer.post(
        `/api/events/${createdEventId}/wishlist/items`,
        { title: 'Precio negativo', priceCents: -1 },
    );
    assert(
        negativePrice.status === 400,
        `negative price: ${negativePrice.status}`,
    );

    const assignedVisibility = await organizer.put(
        `/api/events/${createdEventId}/wishlist`,
        { visibility: 'assigned' },
    );
    assert(assignedVisibility.status === 200, 'set assigned visibility');

    const assignedView = await participant.request(
        `/api/events/${createdEventId}/members/${organizer.userId}/wishlist`,
    );
    assert(assignedView.status === 403, `assigned view: ${assignedView.status}`);

    const selfView = await organizer.request(
        `/api/events/${createdEventId}/members/${organizer.userId}/wishlist`,
    );
    assert(selfView.status === 200, `self view: ${selfView.status}`);

    const participantGroup = await participant.put(
        `/api/events/${createdEventId}/wishlist`,
        { visibility: 'group' },
    );
    assert(participantGroup.status === 200, 'participant group visibility');

    const participantItem = await participant.post(
        `/api/events/${createdEventId}/wishlist/items`,
        { title: 'Vinilo' },
    );
    assert(participantItem.status === 201, 'participant item');

    const organizerReadsParticipant = await organizer.request(
        `/api/events/${createdEventId}/members/${participant.userId}/wishlist`,
    );
    assert(
        organizerReadsParticipant.status === 200,
        `organizer reads participant: ${organizerReadsParticipant.status}`,
    );
    assert(
        organizerReadsParticipant.body.owner.name === 'Participante',
        'participant owner',
    );

    const deleted = await organizer.delete(
        `/api/events/${createdEventId}/wishlist/items/${itemTwo.body.item.id}`,
    );
    assert(deleted.status === 200, `delete item: ${deleted.status}`);

    const afterDelete = await organizer.request(
        `/api/events/${createdEventId}/wishlist`,
    );
    assert(afterDelete.body.items.length === 1, 'items after delete');

    const deleteAgain = await organizer.delete(
        `/api/events/${createdEventId}/wishlist/items/${itemTwo.body.item.id}`,
    );
    assert(deleteAgain.status === 404, `delete again: ${deleteAgain.status}`);

    console.log('Smoke preferences OK');
} finally {
    if (process.env.DATABASE_URL && createdEventId) {
        try {
            const { default: postgres } = await import('postgres');
            const sql = postgres(process.env.DATABASE_URL, { max: 1 });
            await sql`delete from events where id = ${createdEventId}`;
            await sql`delete from "user" where username like 'fase4_%'`;
            await sql.end();
        } catch (error) {
            console.error('cleanup failed', error);
        }
    }
}
