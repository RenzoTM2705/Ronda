import { useEffect, useState, type FormEvent } from 'react';
import {
    Alert,
    Button,
    Card,
    Input,
    Skeleton,
} from '@/components/ui';
import { signInWithUsername, signOut, signUpWithUsername } from './actions';
import { useAuth } from './useAuth';

export type AuthMode = 'signin' | 'signup';

function tabClasses(active: boolean) {
    return [
        'flex-1 rounded-sm px-3 py-2 text-sm font-medium transition-colors',
        active
            ? 'bg-surface text-text shadow-soft'
            : 'text-text-muted hover:text-text',
    ].join(' ');
}

export function AuthPanel({
    initialMode = 'signin',
    onAuthenticated,
}: {
    initialMode?: AuthMode;
    onAuthenticated?: () => void;
}) {
    const { user, isLoading, refetch } = useAuth();
    const [mode, setMode] = useState<AuthMode>(initialMode);
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode]);

    if (isLoading) {
        return (
            <Card aria-label="Cargando sesión">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-6 w-40" />
                <Skeleton className="mt-2 h-4 w-28" />
            </Card>
        );
    }

    if (user) {
        return (
            <Card>
                <p className="text-xs uppercase tracking-[0.18em] text-accent">
                    Sesión iniciada
                </p>
                <p className="mt-2 text-lg font-semibold text-text">
                    {user.name}
                </p>
                <p className="text-sm text-text-subtle">
                    @{user.username ?? 'sin-usuario'}
                </p>
                {notice ? (
                    <div className="mt-4">
                        <Alert tone="success">{notice}</Alert>
                    </div>
                ) : null}
                <div className="mt-4 space-y-3">
                    <Button
                        variant="secondary"
                        className="w-full"
                        isLoading={isSigningOut}
                        onClick={() => {
                            setError(null);
                            setNotice(null);
                            setIsSigningOut(true);
                            void signOut()
                                .then(() => refetch())
                                .catch((cause: unknown) => {
                                    setError(
                                        cause instanceof Error
                                            ? cause.message
                                            : 'No se pudo cerrar sesión.',
                                    );
                                })
                                .finally(() => setIsSigningOut(false));
                        }}
                    >
                        Cerrar sesión
                    </Button>
                    {error ? <Alert tone="error">{error}</Alert> : null}
                </div>
            </Card>
        );
    }

    function switchMode(next: AuthMode) {
        setMode(next);
        setError(null);
        setNotice(null);
        setPassword('');
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setNotice(null);

        const cleanUsername = username.trim();
        const cleanName = name.trim();

        if (mode === 'signup' && cleanName.length === 0) {
            setError('Escribe el nombre con el que quieres aparecer.');
            return;
        }

        if (cleanUsername.length < 3) {
            setError(
                'El nombre de usuario debe tener al menos 3 caracteres.',
            );
            return;
        }

        if (!/^[a-zA-Z0-9_.]+$/.test(cleanUsername)) {
            setError('Usa solo letras, números, puntos y guiones bajos.');
            return;
        }

        if (password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        setIsSubmitting(true);

        try {
            if (mode === 'signup') {
                await signUpWithUsername({
                    username: cleanUsername,
                    name: cleanName,
                    password,
                });
                setNotice('Cuenta creada. Tu sesión ya está activa.');
            } else {
                await signInWithUsername({
                    username: cleanUsername,
                    password,
                });
                setNotice('Sesión iniciada.');
            }

            setPassword('');
            await refetch();
            onAuthenticated?.();
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'No se pudo completar la operación.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card>
            <div
                className="flex gap-1 rounded-md border border-border bg-background p-1"
                role="group"
                aria-label="Acceso a la cuenta"
            >
                <button
                    type="button"
                    aria-pressed={mode === 'signin'}
                    className={tabClasses(mode === 'signin')}
                    onClick={() => switchMode('signin')}
                >
                    Entrar
                </button>
                <button
                    type="button"
                    aria-pressed={mode === 'signup'}
                    className={tabClasses(mode === 'signup')}
                    onClick={() => switchMode('signup')}
                >
                    Crear cuenta
                </button>
            </div>

            <p className="mt-4 text-sm text-text-muted">
                {mode === 'signin'
                    ? 'Entra con tu usuario y contraseña. No necesitas correo.'
                    : 'Elige un usuario y una contraseña. El correo no es necesario para empezar.'}
            </p>

            <form
                className="mt-4 space-y-4"
                onSubmit={(event) => void handleSubmit(event)}
                noValidate
            >
                {mode === 'signup' ? (
                    <Input
                        label="Nombre visible"
                        name="name"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        maxLength={80}
                        required
                    />
                ) : null}

                <Input
                    label="Usuario"
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    hint="Letras, números, puntos y guiones bajos."
                    maxLength={24}
                    required
                />

                <Input
                    label="Contraseña"
                    name="password"
                    type="password"
                    autoComplete={
                        mode === 'signup'
                            ? 'new-password'
                            : 'current-password'
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    maxLength={128}
                    required
                />

                {error ? <Alert tone="error">{error}</Alert> : null}
                {notice ? <Alert tone="success">{notice}</Alert> : null}

                <Button
                    type="submit"
                    className="w-full"
                    isLoading={isSubmitting}
                >
                    {mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
                </Button>
            </form>

            <p className="mt-3 text-center text-xs text-text-subtle">
                {mode === 'signin'
                    ? '¿Aún no tienes cuenta?'
                    : '¿Ya tienes cuenta?'}{' '}
                <button
                    type="button"
                    className="font-medium text-accent underline-offset-2 hover:underline"
                    onClick={() =>
                        switchMode(mode === 'signin' ? 'signup' : 'signin')
                    }
                >
                    {mode === 'signin' ? 'Crea una' : 'Entra'}
                </button>
            </p>
        </Card>
    );
}
