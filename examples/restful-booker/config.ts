import { z } from 'zod';
import { loadEnv } from '@core/load-env';

const env = loadEnv(
  {
    WEB_BASE_URL: z.url(),
    API_BASE_URL: z.url(),
    ADMIN_USERNAME: z.string().min(1),
    ADMIN_PASSWORD: z.string().min(1),
  },
  import.meta.dirname,
);

export const config = {
  webBaseUrl: env.WEB_BASE_URL,
  apiBaseUrl: env.API_BASE_URL,
  admin: { username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD },
} as const;
