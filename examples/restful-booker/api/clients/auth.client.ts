import { HttpError, type HttpClient } from '@core/http-client';

const MAX_RETRIES = 2;
const BACKOFF_MS = 500;

export class AuthClient {
  constructor(private readonly http: HttpClient) {}

  /**
   * Logs in and returns the session token. The demo site sometimes answers 5xx
   * (a gateway hiccup), so only those are retried, a few times with a short backoff.
   */
  async login(username: string, password: string): Promise<string> {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await this.http.call('POST', '/auth/login', { username, password });
        return tokenFrom(response.headersArray());
      } catch (error) {
        const transient = error instanceof HttpError && error.status >= 500;
        if (!transient || attempt >= MAX_RETRIES) throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, BACKOFF_MS * (attempt + 1)));
    }
  }
}

function tokenFrom(headers: { name: string; value: string }[]): string {
  for (const { name, value } of headers) {
    const match = name.toLowerCase() === 'set-cookie' && /(?:^|;\s*)token=([^;]+)/.exec(value);
    if (match) return match[1];
  }
  throw new Error('POST /auth/login did not return a token cookie');
}
