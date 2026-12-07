import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { noAuth, type AuthStrategy } from './auth';

type HttpClientOptions = {
  baseUrl: string;
  /** Applied to every request; anonymous when omitted. */
  auth?: AuthStrategy;
};

type Method = 'GET' | 'POST' | 'DELETE';

/** A request the API answered with a non-2xx status. */
export class HttpError extends Error {
  constructor(
    readonly method: Method,
    readonly path: string,
    readonly status: number,
    statusText: string,
    /** The reply body: parsed JSON, or the raw text when it is not JSON. Kept out of the message. */
    readonly body: unknown,
  ) {
    super(`${method} ${path} responded ${status} ${statusText}`);
    this.name = 'HttpError';
  }
}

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

  /** GET `path`; throws `HttpError` if the call is not successful, or a ZodError if the body breaks the schema. */
  async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    return schema.parse(await (await this.call('GET', path)).json());
  }

  /** POST `body` as JSON; throws `HttpError` if the call is not successful, or a ZodError if the reply breaks the schema. */
  async post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
    return schema.parse(await (await this.call('POST', path, body)).json());
  }

  /** DELETE `path`; throws `HttpError` if the call is not successful. */
  async delete(path: string): Promise<void> {
    await this.call('DELETE', path);
  }

  /** Sends the request and returns the raw response, whatever its status; never throws `HttpError`. */
  async send(method: Method, path: string, body?: unknown): Promise<APIResponse> {
    return this.request.fetch(`${this.options.baseUrl.replace(/\/$/, '')}${path}`, {
      method,
      data: body,
      headers: (this.options.auth ?? noAuth).headers(),
    });
  }

  /** Sends the request and returns the response; throws `HttpError` if it is not successful. */
  async call(method: Method, path: string, body?: unknown): Promise<APIResponse> {
    const response = await this.send(method, path, body);
    if (!response.ok()) {
      const text = await response.text();
      throw new HttpError(method, path, response.status(), response.statusText(), parsed(text));
    }
    return response;
  }
}

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
