const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

/**
 * `VITE_API_URL` se incorpora en tiempo de build y es opcional.
 *
 * En producción se usa el origen de la página porque Vercel reescribe `/api/*`
 * hacia Render: el navegador ve un único origen, requisito de `SameSite=Lax`,
 * y un despliegue sin la variable nunca apunta a localhost. En desarrollo se
 * sigue usando la API local en el puerto 3001.
 */
const apiUrl = configuredApiUrl
    ? configuredApiUrl
    : import.meta.env.DEV
      ? 'http://localhost:3001'
      : window.location.origin;

export const env = {
    apiUrl: apiUrl.replace(/\/+$/, ''),
} as const;
