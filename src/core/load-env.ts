import dotenv from 'dotenv';
import { z } from 'zod';

/**
 * Loads and validates environment variables. There are no defaults here: a variable the
 * schema requires and the environment lacks stops the run with a message saying which.
 *
 * `ENV=dev|qa` loads `.env.dev|.env.qa`; without `ENV` the plain `.env` is used.
 * Files are looked up in `dir` (the project's folder).
 */
export function loadEnv<Shape extends z.ZodRawShape>(
  shape: Shape,
  dir: string = process.cwd(),
): z.infer<z.ZodObject<Shape>> {
  const file = process.env.ENV ? `.env.${process.env.ENV}` : '.env';
  dotenv.config({ path: `${dir}/${file}`, quiet: true });

  const result = z.object(shape).safeParse(process.env);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}\n` +
        `Set them in the environment or in ${dir}/${file} (see .env.example).`,
    );
  }
  return result.data;
}
