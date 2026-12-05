import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';

type HttpClientOptions = {
  baseUrl: string;
  /** Sent as the `token` cookie on every request when present. */
  token?: string;
};

/**
 * Thin wrapper over Playwright's request context shared by every API Client.
 * It owns the base URL, the optional auth token, error handling and zod validation,
 * so API Clients only describe their resource.
 */
export class HttpClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly options: HttpClientOptions,
  ) {}

  /** Same client, authenticated with the given token. */
  withToken(token: string): HttpClient {
    return new HttpClient(this.request, { ...this.options, token });
  }

  /** GET `path`; fails if the call is not successful or the body breaks the schema. */
  async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await this.request.get(`${this.options.baseUrl}${path}`, {
      headers: this.headers(),
    });
    if (!response.ok()) {
      throw new Error(`GET ${path} responded ${response.status()} ${response.statusText()}`);
    }
    return schema.parse(await response.json());
  }

  private headers(): Record<string, string> {
    return this.options.token ? { Cookie: `token=${this.options.token}` } : {};
  }
}
