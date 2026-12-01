import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '../env.js';
import * as schema from './schema.js';

const requiresSsl =
    env.NODE_ENV === 'production' || env.DATABASE_URL.includes('sslmode=require');

/**
 * Supabase's pooler (Supavisor) does not support prepared statements in
 * transaction mode, so `prepare` stays disabled. The pool is small because
 * Render runs a single instance during the MVP (D-026).
 */
export const client = postgres(env.DATABASE_URL, {
    max: env.NODE_ENV === 'production' ? 10 : 5,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
    ...(requiresSsl ? { ssl: 'require' as const } : {}),
});

export const db = drizzle(client, { schema });
