import { useEffect, type ReactNode } from 'react';
import { AppProviders } from '@/app/providers';
import { navigate, usePathname } from '@/app/router';
import { getRoute } from '@/app/routes';
import { PageLoader } from '@/components/layout/PageLoader';
import { AuthPage } from '@/features/auth/AuthPage';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';

function RequireAuth({ children }: { children: ReactNode }) {
    const { user, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && !user) {
            navigate('/login', { replace: true });
        }
    }, [isLoading, user]);

    if (isLoading) {
        return <PageLoader label="Comprobando tu sesión" />;
    }

    if (!user) {
        return <PageLoader label="Redirigiendo al acceso" />;
    }

    return <>{children}</>;
}

function RouteEffects() {
    const pathname = usePathname();

    useEffect(() => {
        window.scrollTo(0, 0);

        const main = document.getElementById('contenido');
        main?.focus({ preventScroll: true });
    }, [pathname]);

    return null;
}

function AppRoutes() {
    const pathname = usePathname();

    switch (getRoute(pathname)) {
        case 'landing':
            return <LandingPage />;
        case 'login':
            return <AuthPage mode="signin" />;
        case 'register':
            return <AuthPage mode="signup" />;
        case 'dashboard':
            return (
                <RequireAuth>
                    <DashboardPage />
                </RequireAuth>
            );
        default:
            return <NotFoundPage />;
    }
}

export function App() {
    return (
        <AppProviders>
            <a
                href="#contenido"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-text"
            >
                Saltar al contenido
            </a>
            <RouteEffects />
            <AppRoutes />
        </AppProviders>
    );
}
