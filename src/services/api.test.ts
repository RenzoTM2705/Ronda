import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch } from './api';

function mockFetch(response: Response) {
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('ApiError', () => {
    it('keeps the HTTP status and optional code', () => {
        const error = new ApiError('No autorizado.', 401, 'UNAUTHORIZED');

        expect(error).toBeInstanceOf(Error);
        expect(error.name).toBe('ApiError');
        expect(error.message).toBe('No autorizado.');
        expect(error.status).toBe(401);
        expect(error.code).toBe('UNAUTHORIZED');
    });
});

describe('apiFetch', () => {
    it('returns parsed JSON and sends credentials', async () => {
        const fetchMock = mockFetch(
            new Response(JSON.stringify({ ok: true }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            }),
        );

        await expect(apiFetch<{ ok: boolean }>('/health')).resolves.toEqual({
            ok: true,
        });

        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('http://localhost:3001/health');
        expect(init.credentials).toBe('include');
    });

    it('sets a JSON content type when a body is present', async () => {
        const fetchMock = mockFetch(
            new Response(JSON.stringify({ ok: true }), { status: 200 }),
        );

        await apiFetch('/api/auth/sign-in/username', {
            method: 'POST',
            body: JSON.stringify({ username: 'ana', password: 'secret123' }),
        });

        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(new Headers(init.headers).get('content-type')).toBe(
            'application/json',
        );
    });

    it('throws ApiError with the server message and code', async () => {
        mockFetch(
            new Response(
                JSON.stringify({
                    message: 'Ese nombre de usuario ya está en uso.',
                    code: 'USERNAME_IS_TAKEN',
                }),
                { status: 422 },
            ),
        );

        await expect(apiFetch('/api/auth/sign-up/username')).rejects.toMatchObject(
            {
                name: 'ApiError',
                message: 'Ese nombre de usuario ya está en uso.',
                status: 422,
                code: 'USERNAME_IS_TAKEN',
            },
        );
    });

    it('falls back to a generic message for non-JSON errors', async () => {
        mockFetch(new Response('Internal Server Error', { status: 500 }));

        await expect(apiFetch('/health')).rejects.toMatchObject({
            name: 'ApiError',
            status: 500,
            message: 'No se pudo completar la operación.',
        });
    });
});
