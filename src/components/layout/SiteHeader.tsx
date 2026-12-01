import { useEffect, useState } from 'react';
import { usePathname } from '@/app/router';
import { Link } from '@/components/Link';
import { Logo } from '@/components/brand/Logo';
import { CloseIcon, MenuIcon } from '@/components/icons';
import { LinkButton, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';

type HeaderVariant = 'landing' | 'app';

type NavLink = {
    to: string;
    label: string;
};

function linkClasses(active: boolean) {
    return [
        'rounded-md px-3 py-2 text-sm font-medium transition-colors',
        active
            ? 'bg-surface text-text'
            : 'text-text-muted hover:bg-surface hover:text-text',
    ].join(' ');
}

export function SiteHeader({ variant = 'app' }: { variant?: HeaderVariant }) {
    const pathname = usePathname();
    const { user, isLoading } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) return;

        const previousOverflow = document.body.style.overflow;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setMenuOpen(false);
        }

        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [menuOpen]);

    const links: NavLink[] =
        variant === 'landing'
            ? [
                  { to: '/', label: 'Inicio' },
                  { to: '/#como-funciona', label: 'Cómo funciona' },
                  { to: '/#privacidad', label: 'Privacidad' },
              ]
            : [
                  { to: '/', label: 'Inicio' },
                  ...(user ? [{ to: '/dashboard', label: 'Panel' }] : []),
              ];

    return (
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
                <Link to="/" aria-label="RONDA, volver al inicio">
                    <Logo />
                </Link>

                <nav
                    aria-label="Navegación principal"
                    className="hidden items-center gap-1 md:flex"
                >
                    {links.map((link) => (
                        <Link
                            key={link.to}
                            to={link.to}
                            aria-current={
                                link.to === pathname ? 'page' : undefined
                            }
                            className={linkClasses(link.to === pathname)}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {isLoading ? (
                        <Skeleton className="h-9 w-28" />
                    ) : user ? (
                        <LinkButton to="/dashboard" size="sm">
                            Mi panel
                        </LinkButton>
                    ) : (
                        <>
                            <LinkButton
                                to="/login"
                                variant="ghost"
                                size="sm"
                            >
                                Entrar
                            </LinkButton>
                            <LinkButton to="/register" size="sm">
                                Crear cuenta
                            </LinkButton>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-controls="menu-movil"
                    aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    onClick={() => setMenuOpen((open) => !open)}
                    className="inline-flex size-10 items-center justify-center rounded-md border border-border text-text md:hidden"
                >
                    {menuOpen ? (
                        <CloseIcon className="size-5" />
                    ) : (
                        <MenuIcon className="size-5" />
                    )}
                </button>
            </div>

            {menuOpen ? (
                <div
                    id="menu-movil"
                    className="border-t border-border bg-background md:hidden"
                >
                    <nav
                        aria-label="Menú móvil"
                        className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-4"
                    >
                        {links.map((link) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={() => setMenuOpen(false)}
                                aria-current={
                                    link.to === pathname ? 'page' : undefined
                                }
                                className={linkClasses(link.to === pathname)}
                            >
                                {link.label}
                            </Link>
                        ))}

                        <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
                            {user ? (
                                <LinkButton
                                    to="/dashboard"
                                    className="w-full"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Mi panel
                                </LinkButton>
                            ) : (
                                <>
                                    <LinkButton
                                        to="/login"
                                        variant="secondary"
                                        className="w-full"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Entrar
                                    </LinkButton>
                                    <LinkButton
                                        to="/register"
                                        className="w-full"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Crear cuenta
                                    </LinkButton>
                                </>
                            )}
                        </div>
                    </nav>
                </div>
            ) : null}
        </header>
    );
}
