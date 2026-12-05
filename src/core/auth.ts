/** How a request proves who it is. Applied by HttpClient to every request it sends. */
export type AuthStrategy = {
  headers(): Record<string, string>;
};

/** No authentication. */
export const noAuth: AuthStrategy = { headers: () => ({}) };

/** `Authorization: Bearer <token>`. */
export const bearerAuth = (token: string): AuthStrategy => ({
  headers: () => ({ Authorization: `Bearer ${token}` }),
});

/** `Authorization: Basic <base64(username:password)>`. */
export const basicAuth = (username: string, password: string): AuthStrategy => ({
  headers: () => ({
    Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`,
  }),
});

/** A session cookie, e.g. `token=abc`. */
export const cookieAuth = (name: string, value: string): AuthStrategy => ({
  headers: () => ({ Cookie: `${name}=${value}` }),
});
