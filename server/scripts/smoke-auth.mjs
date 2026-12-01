/**
 * End-to-end smoke test for the username-only auth flow.
 *
 * Requires a running API with a migrated database:
 *   pnpm api:dev        (in another terminal)
 *   pnpm api:smoke
 */

const baseUrl = process.env.API_URL ?? 'http://localhost:3001';
const appOrigin = process.env.APP_ORIGIN ?? 'http://localhost:5173';
const username = `smoke_${Date.now().toString(36)}`;
const password = 'ronda-smoke-123';

const cookieJar = new Map();

function cookieHeader() {
    return [...cookieJar.entries()]
        .map(([key, value]) => `${key}=${value}`)
        .join('; ');
}

function storeCookies(response) {
    const setCookies =
        typeof response.headers.getSetCookie === 'function'
            ? response.headers.getSetCookie()
            : [];

    for (const raw of setCookies) {
        const [pair] = raw.split(';');
        const separator = pair.indexOf('=');

        if (separator > 0) {
            cookieJar.set(
                pair.slice(0, separator),
                pair.slice(separator + 1),
            );
        }
    }
}

async function request(path, init = {}) {
    const headers = new Headers(init.headers);

    // Browsers always send Origin on cross-origin POSTs; Better Auth's CSRF
    // check rejects cookie-authenticated requests without it.
    headers.set('origin', appOrigin);

    if (cookieJar.size > 0) {
        headers.set('cookie', cookieHeader());
    }

    const response = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers,
        redirect: 'manual',
    });

    storeCookies(response);

    const text = await response.text();
    let body = null;

    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        body = text;
    }

    return { status: response.status, body };
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function jsonPost(path, payload) {
    return request(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

const health = await request('/health');
assert(health.status === 200, `health expected 200, got ${health.status}`);

const signup = await jsonPost('/api/auth/sign-up/username', {
    username,
    name: 'Smoke Test',
    password,
});
assert(
    signup.status === 200,
    `signup expected 200, got ${signup.status}: ${JSON.stringify(signup.body)}`,
);
assert(
    signup.body?.user?.username === username,
    'signup returned a different username',
);
assert(
    signup.body?.user?.email === null,
    'signup should store a NULL email',
);
assert(cookieJar.size > 0, 'signup did not set a session cookie');

const me = await request('/api/me');
assert(me.status === 200, `me expected 200, got ${me.status}`);
assert(
    me.body?.user?.username === username,
    'me returned a different user',
);

const signout = await jsonPost('/api/auth/sign-out', {});
assert(
    signout.status === 200,
    `sign-out expected 200, got ${signout.status}`,
);

const meAfterSignout = await request('/api/me');
assert(
    meAfterSignout.status === 401,
    `me after sign-out expected 401, got ${meAfterSignout.status}`,
);

const signin = await jsonPost('/api/auth/sign-in/username', {
    username,
    password,
});
assert(
    signin.status === 200,
    `sign-in expected 200, got ${signin.status}: ${JSON.stringify(signin.body)}`,
);

const meAfterSignin = await request('/api/me');
assert(
    meAfterSignin.status === 200,
    `me after sign-in expected 200, got ${meAfterSignin.status}`,
);

const duplicate = await jsonPost('/api/auth/sign-up/username', {
    username,
    name: 'Duplicate',
    password,
});
assert(
    duplicate.status === 422,
    `duplicate signup expected 422, got ${duplicate.status}`,
);

const wrongPassword = await jsonPost('/api/auth/sign-in/username', {
    username,
    password: 'definitely-wrong',
});
assert(
    wrongPassword.status === 401,
    `wrong password expected 401, got ${wrongPassword.status}`,
);

console.log(`Smoke auth OK for @${username}`);
