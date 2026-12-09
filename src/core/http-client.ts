import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { noAuth, type AuthStrategy } from './auth';

type HttpClientOptions = {
  baseUrl: string;
  /** Applied to every request; anonymous when omitted. */
  auth?: AuthStrategy;
  /** Pause before the first retry (the second waits twice as long). Default 500; tests lower it. */
  backoffMs?: number;
};

type CallOptions = {
  /** Retry a transient failure even though the method is not GET. Only for calls safe to repeat. */
  retry?: boolean;
};

const MAX_RETRIES = 2;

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
 * It owns the base URL, the auth strategy, error handling, retries and zod validation,
 * so API Clients only describe their resource.
 *
 * A 5xx is treated as transient: GET retries it up to twice with a growing pause. Other methods
 * retry only when the caller passes `{ retry: true }`, because a POST that failed with a 5xx may
 * still have created something.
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
  async post<T>(
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    options?: CallOptions,
  ): Promise<T> {
    return schema.parse(await (await this.call('POST', path, body, options)).json());
  }

  /** DELETE `path`; throws `HttpError` if the call is not successful. */
  async delete(path: string, options?: CallOptions): Promise<void> {
    await this.call('DELETE', path, undefined, options);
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
  async call(
    method: Method,
    path: string,
    body?: unknown,
    options: CallOptions = {},
  ): Promise<APIResponse> {
    const retries = method === 'GET' || options.retry ? MAX_RETRIES : 0;
    for (let attempt = 0; ; attempt++) {
      const response = await this.send(method, path, body);
      if (response.ok()) return response;
      if (response.status() >= 500 && attempt < retries) {
        const pause = (this.options.backoffMs ?? 500) * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, pause));
        continue;
      }
      const text = await response.text();
      throw new HttpError(method, path, response.status(), response.statusText(), parsed(text));
    }
  }
}

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
