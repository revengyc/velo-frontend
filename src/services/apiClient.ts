import axios, { AxiosError } from 'axios';
import { env } from '../config/env';
import type { NormalizedApiError } from '../types/api';

let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

export const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  config.headers['X-Correlation-Id'] = crypto.randomUUID();
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: { code?: string; message?: string; details?: Array<{ path: string; message: string }> } }>) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status ?? 0;
    const apiErr = error.response?.data?.error;

    if (status === 401 && apiErr?.code === 'SESSION_EXPIRED' && onSessionExpired) {
      onSessionExpired();
    }

    const normalized: NormalizedApiError = {
      status,
      code: apiErr?.code ?? (status === 0 ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR'),
      message:
        apiErr?.message ??
        (status === 0
          ? 'Unable to connect to the server. Please check your connection.'
          : 'An unexpected error occurred.'),
      details: apiErr?.details,
    };

    return Promise.reject(normalized);
  },
);

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (err && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
    return (err as { message: string }).message;
  }
  return fallback;
}
