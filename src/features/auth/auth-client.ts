import { createAuthClient } from 'better-auth/react';
import { usernameClient } from 'better-auth/client/plugins';
import { env } from '@/lib/env';

export const authClient = createAuthClient({
    baseURL: env.apiUrl,
    fetchOptions: { credentials: 'include' },
    plugins: [usernameClient({ displayUsername: false })],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = Omit<AuthSession['user'], 'email'> & {
    email: string | null;
};
