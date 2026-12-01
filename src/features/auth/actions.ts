import { apiFetch } from '@/services/api';
import { authClient, type AuthUser } from './auth-client';

export type SignUpInput = {
    username: string;
    name: string;
    password: string;
};

export type SignUpResult = {
    user: AuthUser;
};

export function signUpWithUsername(input: SignUpInput) {
    return apiFetch<SignUpResult>('/api/auth/sign-up/username', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export async function signInWithUsername(input: {
    username: string;
    password: string;
}) {
    const { data, error } = await authClient.signIn.username(input);

    if (error) {
        const message =
            error.code === 'INVALID_USERNAME_OR_PASSWORD' || error.status === 401
                ? 'Usuario o contraseña incorrectos.'
                : error.status === 429
                  ? 'Demasiados intentos. Espera un momento y vuelve a intentarlo.'
                  : (error.message ?? 'No se pudo iniciar sesión.');

        throw new Error(message);
    }

    return data;
}

export async function signOut() {
    const { error } = await authClient.signOut();

    if (error) {
        throw new Error(error.message ?? 'No se pudo cerrar sesión.');
    }
}
