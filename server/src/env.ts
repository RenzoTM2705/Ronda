import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Local development: load `server/.env` if it exists. Production (Render)
// injects environment variables directly, so a missing file is fine.
try {
    process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
    // No .env file: rely on the process environment.
}

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    DATABASE_URL: z
        .string()
        .min(1, 'DATABASE_URL is required (PostgreSQL connection string).'),
    BETTER_AUTH_SECRET: z
        .string()
        .min(32, 'BETTER_AUTH_SECRET must be at least 32 characters long.'),
    BETTER_AUTH_URL: z.url().default('http://localhost:3001'),
    CORS_ORIGIN: z
        .string()
        .min(1)
        .default('http://localhost:5173')
        .transform((value) =>
            value
                .split(',')
                .map((origin) => origin.trim())
                .filter(Boolean),
        ),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('[ronda-api] Invalid environment variables:');
    for (const issue of parsed.error.issues) {
        console.error(`  - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    process.exit(1);
}

const env = parsed.data;

// Fail fast on insecure production configuration (D-026).
if (env.NODE_ENV === 'production') {
    const problems: string[] = [];

    if (!env.BETTER_AUTH_URL.startsWith('https://')) {
        problems.push('BETTER_AUTH_URL must use https:// in production.');
    }

    for (const origin of env.CORS_ORIGIN) {
        if (!origin.startsWith('https://')) {
            problems.push(`CORS_ORIGIN must use https:// in production: ${origin}`);
        }
    }

    if (env.BETTER_AUTH_SECRET.startsWith('replace-with-')) {
        problems.push('BETTER_AUTH_SECRET is still the example placeholder.');
    }

    if (problems.length > 0) {
        console.error('[ronda-api] Insecure production configuration:');
        for (const problem of problems) console.error(`  - ${problem}`);
        process.exit(1);
    }
}

export { env };
export type Env = typeof env;
