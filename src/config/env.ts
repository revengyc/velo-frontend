import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:5000/api/v1'),
  VITE_APP_NAME: z.string().min(1).default('Velo'),
});

const parsed = envSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || 'Velo',
});

if (!parsed.success) {
  throw new Error('Invalid frontend environment configuration');
}

export const env = parsed.data;
