import { authClient, type AuthUser } from './auth-client';

export function useAuth() {
    const { data, isPending, error, refetch } = authClient.useSession();

    return {
        user: (data?.user ?? null) as AuthUser | null,
        isLoading: isPending,
        error,
        refetch,
    };
}
