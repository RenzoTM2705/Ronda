import { defineConfig } from 'drizzle-kit';

// drizzle-kit runs from `server/`, so this loads `server/.env` when present.
try {
    process.loadEnvFile();
} catch {
    // Environment variables are injected by the host (Render).
}

const databaseUrl =
    process.env.DATABASE_URL ??
    // `drizzle-kit generate` does not connect to the database. This fallback
    // only keeps the config valid for schema generation.
    'postgresql://ronda:ronda@localhost:5432/ronda';

export default defineConfig({
    schema: './src/db/schema.ts',
    out: './migrations',
    dialect: 'postgresql',
    dbCredentials: { url: databaseUrl },
    strict: true,
    verbose: true,
});
