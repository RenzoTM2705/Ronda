export type RouteName =
    | 'landing'
    | 'login'
    | 'register'
    | 'dashboard'
    | 'notFound';

const routes: Record<string, RouteName> = {
    '/': 'landing',
    '/login': 'login',
    '/register': 'register',
    '/dashboard': 'dashboard',
};

export function getRoute(pathname: string): RouteName {
    const normalized = pathname.replace(/\/+$/, '') || '/';

    return routes[normalized] ?? 'notFound';
}

/** Only allow same-origin relative redirects to prevent open redirects. */
export function safeNext(value: string | null): string {
    if (!value || !value.startsWith('/') || value.startsWith('//')) {
        return '/dashboard';
    }

    return value;
}
