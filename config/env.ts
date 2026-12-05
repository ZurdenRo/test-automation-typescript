import { z } from 'zod';
import { loadEnv } from '@core/load-env';

// Your team's configuration: add the variables your app needs to the schema.
const env = loadEnv({
  WEB_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
});

export const config = {
  webBaseUrl: env.WEB_BASE_URL,
  apiBaseUrl: env.API_BASE_URL,
} as const;
