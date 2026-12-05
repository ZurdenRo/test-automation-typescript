import type { HttpClient } from '@core/http-client';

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
      const response = await this.http.send('POST', '/auth/login', { username, password });
      if (response.ok()) return tokenFrom(response.headersArray());
      if (response.status() < 500 || attempt >= MAX_RETRIES) {
        throw new Error(`POST /auth/login responded ${response.status()} ${response.statusText()}`);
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
