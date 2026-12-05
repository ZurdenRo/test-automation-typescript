import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { noAuth, type AuthStrategy } from './auth';

type HttpClientOptions = {
  baseUrl: string;
  /** Applied to every request; anonymous when omitted. */
  auth?: AuthStrategy;
};

type Method = 'GET' | 'POST' | 'DELETE';

/**
 * Thin wrapper over Playwright's request context shared by every API Client.
 * It owns the base URL, the auth strategy, error handling and zod validation,
 * so API Clients only describe their resource.
 */
export class HttpClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly options: HttpClientOptions,
  ) {}

  /** Same client, authenticated with the given strategy. */
  withAuth(auth: AuthStrategy): HttpClient {
    return new HttpClient(this.request, { ...this.options, auth });
  }

  /** GET `path`; fails if the call is not successful or the body breaks the schema. */
  async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    return schema.parse(await (await this.ok('GET', path)).json());
  }

  /** POST `body` as JSON; fails if the call is not successful or the reply breaks the schema. */
  async post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
    return schema.parse(await (await this.ok('POST', path, body)).json());
  }

  /** DELETE `path`; fails if the call is not successful. */
  async delete(path: string): Promise<void> {
    await this.ok('DELETE', path);
  }

  /** Sends the request and returns the raw response, whatever its status. */
  async send(method: Method, path: string, body?: unknown): Promise<APIResponse> {
    return this.request.fetch(`${this.options.baseUrl.replace(/\/$/, '')}${path}`, {
      method,
      data: body,
      headers: (this.options.auth ?? noAuth).headers(),
    });
  }

  private async ok(method: Method, path: string, body?: unknown): Promise<APIResponse> {
    const response = await this.send(method, path, body);
    if (!response.ok()) {
      throw new Error(`${method} ${path} responded ${response.status()} ${response.statusText()}`);
    }
    return response;
  }
}
