import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, type ReactNode } from 'react';
import { useToast } from '../hooks/useToast';
import { setSessionExpiredHandler } from '../services/apiClient';
import { authService, type LoginPayload, type RegisterPayload } from '../services/authService';
import type { User } from '../types/api';
import { AUTH_QUERY_KEY, AuthContext } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        return await authService.me(signal);
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    setSessionExpiredHandler(() => {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      showToast('Session expired', 'info', 'Please sign in again to continue.');
    });
  }, [queryClient, showToast]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const loggedInUser = await authService.login(payload);
      queryClient.setQueryData(AUTH_QUERY_KEY, loggedInUser);
      return loggedInUser;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const createdUser = await authService.register(payload);
      queryClient.setQueryData(AUTH_QUERY_KEY, createdUser);
      return createdUser;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    queryClient.removeQueries({ queryKey: ['bookings'] });
    queryClient.removeQueries({ queryKey: ['organizer'] });
    queryClient.removeQueries({ queryKey: ['admin'] });
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
