import { useEffect, type ReactNode } from 'react';
import { AppProviders } from '@/app/providers';
import {
    matchPath,
    navigate,
    useLocationPath,
    usePathname,
} from '@/app/router';
import { getRoute } from '@/app/routes';
import { PageLoader } from '@/components/layout/PageLoader';
import { AuthPage } from '@/features/auth/AuthPage';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { CreateEventPage } from '@/features/events/CreateEventPage';
import { EditEventPage } from '@/features/events/EditEventPage';
import { EventDetailPage } from '@/features/events/EventDetailPage';
import { JoinPage } from '@/features/events/JoinPage';
import { MemberWishlistPage } from '@/features/events/MemberWishlistPage';
import { PreferencesPage } from '@/features/events/PreferencesPage';
import { RevealPage } from '@/features/events/RevealPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';

function RequireAuth({ children }: { children: ReactNode }) {
    const { user, isLoading } = useAuth();
    const location = useLocationPath();

    useEffect(() => {
        if (!isLoading && !user) {
            navigate(`/login?next=${encodeURIComponent(location)}`, {
                replace: true,
            });
        }
    }, [isLoading, user, location]);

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

    // Intercambios e invitaciones (rutas dinámicas).
    if (pathname === '/events/new') {
        return (
            <RequireAuth>
                <CreateEventPage />
            </RequireAuth>
        );
    }

    const editParams = matchPath('/events/:id/edit', pathname);

    if (editParams?.id) {
        return (
            <RequireAuth>
                <EditEventPage eventId={editParams.id} />
            </RequireAuth>
        );
    }

    // Preferencias y wishlist.
    const preferencesParams = matchPath('/events/:id/preferences', pathname);

    if (preferencesParams?.id) {
        return (
            <RequireAuth>
                <PreferencesPage eventId={preferencesParams.id} />
            </RequireAuth>
        );
    }

    const memberWishlistParams = matchPath(
        '/events/:id/members/:userId/wishlist',
        pathname,
    );

    if (memberWishlistParams?.id && memberWishlistParams.userId) {
        return (
            <RequireAuth>
                <MemberWishlistPage
                    eventId={memberWishlistParams.id}
                    memberId={memberWishlistParams.userId}
                />
            </RequireAuth>
        );
    }

    const revealParams = matchPath('/events/:id/reveal', pathname);

    if (revealParams?.id) {
        return (
            <RequireAuth>
                <RevealPage eventId={revealParams.id} />
            </RequireAuth>
        );
    }

    const eventParams = matchPath('/events/:id', pathname);

    if (eventParams?.id) {
        return (
            <RequireAuth>
                <EventDetailPage eventId={eventParams.id} />
            </RequireAuth>
        );
    }
    const joinParams = matchPath('/join/:token', pathname);

    if (joinParams?.token) {
        return (
            <RequireAuth>
                <JoinPage token={joinParams.token} />
            </RequireAuth>
        );
    }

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
