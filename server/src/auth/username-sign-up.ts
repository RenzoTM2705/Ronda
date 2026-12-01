import { APIError, createAuthEndpoint } from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import { z } from 'zod';

/**
 * RONDA never requires an email (D-008, D-023), but Better Auth's built-in
 * `/sign-up/email` endpoint does. This plugin adds `/sign-up/username`, which
 * reuses Better Auth's password hashing, account linking and session/cookie
 * handling while storing a NULL email.
 *
 * This is a narrow adaptation of Better Auth's own sign-up flow, not a custom
 * authentication implementation. It must be reviewed against Better Auth
 * releases when upgrading the dependency (see D-028).
 */

const bodySchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, 'El nombre de usuario debe tener al menos 3 caracteres.')
        .max(24, 'El nombre de usuario no puede superar los 24 caracteres.')
        .regex(
            /^[a-zA-Z0-9_.]+$/,
            'Usa solo letras, números, puntos y guiones bajos.',
        ),
    name: z
        .string()
        .trim()
        .min(1, 'El nombre visible es obligatorio.')
        .max(80, 'El nombre visible no puede superar los 80 caracteres.'),
    password: z
        .string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres.')
        .max(128, 'La contraseña no puede superar los 128 caracteres.'),
    rememberMe: z.boolean().optional(),
});

export function usernameSignUp() {
    return {
        id: 'username-sign-up',
        endpoints: {
            signUpUsername: createAuthEndpoint(
                '/sign-up/username',
                {
                    method: 'POST',
                    body: bodySchema,
                },
                async (ctx) => {
                    // SameSite=Lax cookies already block cross-site POSTs in the
                    // browser; this check adds defence in depth for clients that
                    // send an Origin header.
                    const origin = ctx.request?.headers.get('origin');
                    if (
                        origin &&
                        !ctx.context.trustedOrigins.includes(origin)
                    ) {
                        throw new APIError('FORBIDDEN', {
                            message: 'Origen no permitido.',
                        });
                    }

                    const { username, name, password, rememberMe } = ctx.body;
                    const normalizedUsername = username.toLowerCase();

                    const existing = await ctx.context.adapter.findOne<{
                        id: string;
                    }>({
                        model: 'user',
                        where: [
                            {
                                field: 'username',
                                value: normalizedUsername,
                            },
                        ],
                    });

                    if (existing) {
                        throw new APIError('UNPROCESSABLE_ENTITY', {
                            message:
                                'Ese nombre de usuario ya está en uso. Elige otro.',
                        });
                    }

                    const hash = await ctx.context.password.hash(password);

                    let createdUser;
                    try {
                        createdUser =
                            await ctx.context.internalAdapter.createUser({
                                // RONDA stores no email for username accounts.
                                // The column is nullable in the Drizzle schema.
                                email: null as unknown as string,
                                name,
                                username: normalizedUsername,
                                emailVerified: false,
                            }, { method: 'email-password' });
                    } catch (error) {
                        if (error instanceof APIError) throw error;
                        ctx.context.logger.error(
                            'Failed to create username user',
                            error,
                        );
                        throw new APIError('UNPROCESSABLE_ENTITY', {
                            message: 'No se pudo crear la cuenta.',
                        });
                    }

                    if (!createdUser) {
                        throw new APIError('UNPROCESSABLE_ENTITY', {
                            message: 'No se pudo crear la cuenta.',
                        });
                    }

                    await ctx.context.internalAdapter.linkAccount({
                        userId: createdUser.id,
                        providerId: 'credential',
                        accountId: createdUser.id,
                        password: hash,
                    });

                    const session =
                        await ctx.context.internalAdapter.createSession(
                            createdUser.id,
                            rememberMe === false,
                        );

                    if (!session) {
                        throw new APIError('INTERNAL_SERVER_ERROR', {
                            message: 'No se pudo crear la sesión.',
                        });
                    }

                    await setSessionCookie(
                        ctx,
                        { session, user: createdUser },
                        rememberMe === false,
                    );

                    return ctx.json({
                        user: createdUser,
                    });
                },
            ),
        },
    };
}
