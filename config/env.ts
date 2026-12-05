import dotenv from 'dotenv';
import { z } from 'zod';

// ENV=dev|qa loads .env.dev|.env.qa; without ENV the plain .env is used.
const envFile = process.env.ENV ? `.env.${process.env.ENV}` : '.env';
dotenv.config({ path: envFile, quiet: true });

const envSchema = z.object({
  WEB_BASE_URL: z.url().default('https://automationintesting.online'),
  API_BASE_URL: z.url().default('https://automationintesting.online/api'),
  // Public credentials of the demo system.
  ADMIN_USERNAME: z.string().min(1).default('admin'),
  ADMIN_PASSWORD: z.string().min(1).default('password'),
});

const env = envSchema.parse(process.env);

export const config = {
  webBaseUrl: env.WEB_BASE_URL,
  apiBaseUrl: env.API_BASE_URL.replace(/\/$/, ''),
  admin: { username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD },
} as const;
