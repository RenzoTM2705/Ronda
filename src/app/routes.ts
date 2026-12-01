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
