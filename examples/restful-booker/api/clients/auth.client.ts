import type { AuthStrategy } from '@core/auth';
import { cookieAuth } from '@core/auth';
import type { HttpClient } from '@core/http-client';

export class AuthClient {
  constructor(private readonly http: HttpClient) {}

  /**
   * Logs in and returns how to authenticate as that user. Logging in again is harmless,
   * so a transient 5xx from the demo site is retried.
   */
  async login(username: string, password: string): Promise<AuthStrategy> {
    const response = await this.http.call(
      'POST',
      '/auth/login',
      { username, password },
      { retry: true },
    );
    return cookieAuth('token', tokenFrom(response.headersArray()));
  }
}

function tokenFrom(headers: { name: string; value: string }[]): string {
  for (const { name, value } of headers) {
    const match = name.toLowerCase() === 'set-cookie' && /(?:^|;\s*)token=([^;]+)/.exec(value);
    if (match) return match[1];
  }
  throw new Error('POST /auth/login did not return a token cookie');
}
