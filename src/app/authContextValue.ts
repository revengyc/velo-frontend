import { createContext } from 'react';
import type { LoginPayload, RegisterPayload } from '../services/authService';
import type { User } from '../types/api';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AUTH_QUERY_KEY = ['auth', 'me'] as const;

export const AuthContext = createContext<AuthContextValue | null>(null);
