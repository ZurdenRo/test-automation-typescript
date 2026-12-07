import { z } from 'zod';
import { loadEnv } from '@core/load-env';
import { browsersSchema } from '@core/scenario-config';

// Your team's configuration: add the variables your app needs to the schema.
const env = loadEnv({
  WEB_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  BROWSERS: browsersSchema,
});

export const config = {
  webBaseUrl: env.WEB_BASE_URL,
  apiBaseUrl: env.API_BASE_URL,
  browsers: env.BROWSERS,
} as const;
