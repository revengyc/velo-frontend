import { createContext } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastContextValue {
  showToast: (title: string, variant?: ToastVariant, message?: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
