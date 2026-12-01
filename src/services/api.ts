import { env } from '@/lib/env';

export class ApiError extends Error {
    readonly status: number;
    readonly code?: string;

    constructor(message: string, status: number, code?: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
    }
}

type ErrorBody = {
    message?: unknown;
    error?: unknown;
    code?: unknown;
};

export async function apiFetch<T>(
    path: string,
    init: RequestInit = {},
): Promise<T> {
    const headers = new Headers(init.headers);

    if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${env.apiUrl}${path}`, {
        ...init,
        headers,
        credentials: 'include',
    });

    const body: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        const data = (body ?? {}) as ErrorBody;
        const serverMessage =
            typeof data.message === 'string'
                ? data.message
                : typeof data.error === 'string'
                  ? data.error
                  : null;
        const message =
            response.status === 429
                ? 'Demasiados intentos. Espera un momento y vuelve a intentarlo.'
                : (serverMessage ??
                  'No se pudo completar la operación.');
        const code = typeof data.code === 'string' ? data.code : undefined;

        throw new ApiError(message, response.status, code);
    }

    return body as T;
}
