import { motion, useReducedMotion } from 'motion/react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import {
    ArrowRightIcon,
    CheckIcon,
    GiftIcon,
    ShieldIcon,
    SparklesIcon,
    UsersIcon,
} from '@/components/icons';
import { Badge, Card, LinkButton } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { usePageTitle } from '@/hooks/usePageTitle';

const steps = [
    {
        number: '01',
        title: 'Crea tu intercambio',
        description:
            'Ponle nombre, fecha y las reglas de tu grupo. Sin hojas de cálculo.',
        icon: SparklesIcon,
    },
    {
        number: '02',
        title: 'Invita a tu ronda',
        description:
            'Comparte un enlace privado. Cada persona entra con su propia cuenta.',
        icon: UsersIcon,
    },
    {
        number: '03',
        title: 'Descubre tu secreto',
        description:
            'Cada participante ve únicamente su asignación. Ni el organizador ve las demás.',
        icon: GiftIcon,
    },
];

const privacyPoints = [
    'El organizador no puede ver las asignaciones.',
    'Cada persona ve solo la suya.',
    'Sin correos obligatorios ni datos de más.',
    'Puedes organizar y participar en la misma ronda.',
];

function HeroCard() {
    return (
        <Card className="relative overflow-hidden border-accent/20 bg-surface/80 p-6 sm:p-8">
            <div
                aria-hidden="true"
                className="absolute -right-20 -top-20 size-56 rounded-full bg-accent/10 blur-3xl"
            />

            <div className="relative flex items-center justify-between gap-4">
                <Badge tone="accent">Amigo secreto</Badge>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-subtle">
                    Ronda 01
                </span>
            </div>

            <div className="relative mx-auto mt-10 grid size-44 place-items-center">
                <div className="absolute inset-0 rounded-full border border-accent/15" />
                <div className="absolute inset-4 rounded-full border border-accent/20" />
                <div className="absolute inset-8 rounded-full border border-accent/30 bg-accent/5" />
                <div className="grid size-16 place-items-center rounded-full border border-accent/50 bg-accent/15 shadow-soft">
                    <GiftIcon className="size-7 text-accent" />
                </div>
            </div>

            <p className="relative mt-8 text-center font-heading text-xl font-semibold text-text">
                Tu asignación es secreta
            </p>
            <p className="relative mt-2 text-center text-sm text-text-muted">
                Solo tú puedes ver a quién te toca.
            </p>

            <ul className="relative mt-8 space-y-3 border-t border-border pt-6 text-sm text-text-muted">
                {['Invitación privada', 'Sorteo justo', 'Revelación personal'].map(
                    (item) => (
                        <li key={item} className="flex items-center gap-3">
                            <CheckIcon className="size-4 shrink-0 text-primary" />
                            {item}
                        </li>
                    ),
                )}
            </ul>
        </Card>
    );
}

function StepCard({
    number,
    title,
    description,
    icon: Icon,
}: (typeof steps)[number]) {
    return (
        <Card className="h-full">
            <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs tracking-[0.2em] text-accent">
                    {number}
                </span>
                <span className="grid size-10 place-items-center rounded-full border border-border bg-background text-primary">
                    <Icon className="size-5" />
                </span>
            </div>
            <h3 className="mt-6 font-heading text-xl font-semibold text-text">
                {title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">
                {description}
            </p>
        </Card>
    );
}

export function LandingPage() {
    usePageTitle('RONDA — Cada encuentro tiene su historia.');
    const reduceMotion = useReducedMotion();
    const { user } = useAuth();

    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader variant="landing" />

            <main id="contenido" tabIndex={-1} className="flex-1">
                <section className="relative overflow-hidden">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -z-10"
                    >
                        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
                        <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
                    </div>

                    <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-28">
                        <motion.div
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, y: 18 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, ease: 'easeOut' }}
                        >
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                Amigo secreto · sin fricción
                            </p>
                            <h1 className="mt-5 text-5xl font-semibold leading-[1.05] text-text sm:text-6xl">
                                Cada encuentro{' '}
                                <span className="text-accent">
                                    tiene su historia.
                                </span>
                            </h1>
                            <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-muted">
                                Organiza un amigo secreto privado, invita a tu
                                grupo y deja que el sorteo haga el resto. Sin
                                correos, sin hojas de cálculo y sin sustos.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <LinkButton
                                    to={user ? '/dashboard' : '/register'}
                                    size="md"
                                >
                                    {user ? 'Ir a mi panel' : 'Crear cuenta'}
                                    <ArrowRightIcon className="size-4" />
                                </LinkButton>
                                {user ? null : (
                                    <LinkButton
                                        to="/login"
                                        variant="secondary"
                                        size="md"
                                    >
                                        Ya tengo cuenta
                                    </LinkButton>
                                )}
                            </div>

                            <p className="mt-4 text-sm text-text-subtle">
                                Solo necesitas un usuario y una contraseña.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, y: 24 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.55,
                                delay: 0.1,
                                ease: 'easeOut',
                            }}
                        >
                            <HeroCard />
                        </motion.div>
                    </div>
                </section>

                <section
                    id="como-funciona"
                    className="scroll-mt-24 border-t border-border/60 bg-surface/20"
                >
                    <div className="mx-auto max-w-6xl px-6 py-20">
                        <div className="max-w-2xl">
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                Cómo funciona
                            </p>
                            <h2 className="mt-4 text-3xl font-semibold text-text sm:text-4xl">
                                Tres pasos. Una sola sorpresa.
                            </h2>
                            <p className="mt-4 text-text-muted">
                                RONDA se encarga de la logística para que tú
                                puedas disfrutar del encuentro.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-4 md:grid-cols-3">
                            {steps.map((step) => (
                                <StepCard key={step.number} {...step} />
                            ))}
                        </div>
                    </div>
                </section>

                <section id="privacidad" className="scroll-mt-24">
                    <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-2 lg:items-center">
                        <div>
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                                Privacidad
                            </p>
                            <h2 className="mt-4 text-3xl font-semibold text-text sm:text-4xl">
                                El secreto se queda entre vosotros.
                            </h2>
                            <p className="mt-4 max-w-xl leading-relaxed text-text-muted">
                                La gracia del amigo secreto está en no saber.
                                Por eso RONDA limita cada asignación a la
                                persona que debe verla, incluso cuando quien
                                organiza también participa.
                            </p>
                            <p className="mt-6 border-l-2 border-accent/50 pl-4 font-heading text-lg text-text">
                                La sorpresa no se explica: se cuida.
                            </p>
                        </div>

                        <Card className="bg-surface/70">
                            <div className="flex items-center gap-3">
                                <span className="grid size-10 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                                    <ShieldIcon className="size-5" />
                                </span>
                                <h3 className="font-heading text-lg font-semibold text-text">
                                    Privado por diseño
                                </h3>
                            </div>
                            <ul className="mt-6 space-y-4">
                                {privacyPoints.map((point) => (
                                    <li
                                        key={point}
                                        className="flex items-start gap-3 text-sm leading-relaxed text-text-muted"
                                    >
                                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </div>
                </section>

                <section className="mx-auto max-w-6xl px-6 pb-20">
                    <Card className="relative overflow-hidden border-primary/20 bg-surface/70 p-8 text-center sm:p-12">
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 -top-24 mx-auto size-64 rounded-full bg-primary/10 blur-3xl"
                        />
                        <p className="relative font-mono text-xs uppercase tracking-[0.2em] text-accent">
                            Tu próxima ronda
                        </p>
                        <h2 className="relative mt-4 text-3xl font-semibold text-text sm:text-4xl">
                            Reúne a los tuyos. Nosotros cuidamos el secreto.
                        </h2>
                        <p className="relative mx-auto mt-4 max-w-xl text-text-muted">
                            Crear una cuenta toma menos que elegir el regalo.
                        </p>
                        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                            <LinkButton
                                to={user ? '/dashboard' : '/register'}
                                size="md"
                            >
                                {user ? 'Ir a mi panel' : 'Crear cuenta'}
                            </LinkButton>
                            {user ? null : (
                                <LinkButton
                                    to="/login"
                                    variant="secondary"
                                    size="md"
                                >
                                    Ya tengo cuenta
                                </LinkButton>
                            )}
                        </div>
                    </Card>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
