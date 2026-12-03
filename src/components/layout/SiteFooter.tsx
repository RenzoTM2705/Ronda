import { Link } from '@/components/Link';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/features/auth/useAuth';

export function SiteFooter() {
    const year = new Date().getFullYear();
    const { user } = useAuth();

    return (
        <footer className="border-t border-border/70 bg-background">
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <Logo />
                    <p className="mt-3 max-w-xs text-sm text-text-subtle">
                        Cada encuentro tiene su historia.
                    </p>
                </div>

                <nav
                    aria-label="Enlaces del pie"
                    className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted"
                >
                    <Link to="/" className="hover:text-text">
                        Inicio
                    </Link>
                    <Link to="/#como-funciona" className="hover:text-text">
                        Cómo funciona
                    </Link>
                    <Link to="/#privacidad" className="hover:text-text">
                        Privacidad
                    </Link>
                    {user ? (
                        <Link to="/dashboard" className="hover:text-text">
                            Mi panel
                        </Link>
                    ) : (
                        <Link to="/login" className="hover:text-text">
                            Entrar
                        </Link>
                    )}
                </nav>

                <p className="text-xs text-text-subtle">© {year} RONDA</p>
            </div>
        </footer>
    );
}
