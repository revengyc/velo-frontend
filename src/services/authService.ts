import type { ApiSuccessResponse, User } from '../types/api';
import { apiClient } from './apiClient';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: 'user' | 'organizer';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async me(signal?: AbortSignal): Promise<User> {
    const res = await apiClient.get<ApiSuccessResponse<{ user: User }>>('/auth/me', { signal });
    return res.data.data.user;
  },

  async login(payload: LoginPayload): Promise<User> {
    const res = await apiClient.post<ApiSuccessResponse<{ user: User }>>('/auth/login', payload);
    return res.data.data.user;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const res = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
      '/auth/register',
      payload,
    );
    return res.data.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async updateProfile(name: string): Promise<User> {
    const res = await apiClient.patch<ApiSuccessResponse<{ user: User }>>('/users/profile', {
      name,
    });
    return res.data.data.user;
  },
};
