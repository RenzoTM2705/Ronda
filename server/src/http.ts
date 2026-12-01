import type { ContentfulStatusCode } from 'hono/utils/http-status';

export class ApiError extends Error {
    readonly status: ContentfulStatusCode;

    constructor(status: ContentfulStatusCode, message: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }

    static notFound(message = 'No encontrado.') {
        return new ApiError(404, message);
    }

    static forbidden(message = 'No tienes permiso para esta acción.') {
        return new ApiError(403, message);
    }

    static badRequest(message = 'Datos inválidos.') {
        return new ApiError(400, message);
    }

    static conflict(message = 'La operación entra en conflicto.') {
        return new ApiError(409, message);
    }
}
