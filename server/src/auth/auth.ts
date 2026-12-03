import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';
import { username } from 'better-auth/plugins';
import { db } from '../db/client.js';
import { account, session, user, verification } from '../db/schema.js';
import { env } from '../env.js';
import { usernameSignUp } from './username-sign-up.js';

export const auth = betterAuth({
    appName: 'RONDA',
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
        provider: 'pg',
        schema: { user, session, account, verification },
    }),
    emailAndPassword: {
        enabled: true,
        // Registration goes through /sign-up/username so an email is never
        // required. The built-in email sign-up endpoint stays disabled.
        disableSignUp: true,
        requireEmailVerification: false,
        minPasswordLength: 8,
        maxPasswordLength: 128,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 30, // 30 days
        updateAge: 60 * 60 * 24, // refresh once per day
    },
    advanced: {
        cookiePrefix: 'ronda',
        useSecureCookies: env.NODE_ENV === 'production',
        defaultCookieAttributes: {
            httpOnly: true,
            sameSite: 'lax',
            secure: env.NODE_ENV === 'production',
            path: '/',
        },
        database: {
            generateId: () => crypto.randomUUID(),
        },
    },
    rateLimit: {
        enabled: true,
        window: 60,
        max: 60,
        customRules: {
            '/sign-in/username': { window: 60, max: 10 },
            '/sign-up/username': { window: 60, max: 5 },
        },
    },
    trustedOrigins: env.CORS_ORIGIN,
    plugins: [
        username({
            minUsernameLength: 3,
            maxUsernameLength: 24,
            // The required `name` field is the public display name.
            displayUsername: false,
        }),
        usernameSignUp(),
    ],
});
