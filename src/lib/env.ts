const rawApiUrl =
    import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3001';

// VITE_API_URL is baked in at build time. Production builds must set it in
// Vercel; the localhost fallback is only for local development.
export const env = {
    apiUrl: rawApiUrl.replace(/\/+$/, ''),
} as const;
