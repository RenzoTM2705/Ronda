import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { client } from './db/client.js';
import { env } from './env.js';

const app = createApp();

const server = serve(
    { fetch: app.fetch, port: env.PORT },
    (info) => {
        console.log(
            `[ronda-api] listening on http://localhost:${info.port} (${env.NODE_ENV})`,
        );
    },
);

function shutdown(signal: string) {
    console.log(`[ronda-api] ${signal} received, shutting down`);

    server.close(() => {
        void client
            .end({ timeout: 5 })
            .catch((error) => console.error('[ronda-api] DB close failed', error))
            .finally(() => process.exit(0));
    });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
