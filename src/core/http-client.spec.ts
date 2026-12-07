import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';
import { z } from 'zod';
import { bearerAuth } from './auth';
import { HttpClient, HttpError } from './http-client';

// A real HTTP server on a free local port: requests go through Playwright's own request context.
let server: Server;
let baseUrl: string;

test.beforeAll(async () => {
  server = createServer((req, res) => {
    const json = (status: number, body: unknown) =>
      res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    if (req.url === '/item') json(200, { id: 1 });
    else if (req.url === '/forbidden') json(403, { error: 'admin only' });
    else if (req.url === '/broken') res.writeHead(502).end('bad gateway');
    else if (req.url === '/whoami') json(200, { auth: req.headers.authorization ?? null });
    else json(404, { error: 'not found' });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});

test.afterAll(() => new Promise((resolve) => server.close(resolve)));

const item = z.object({ id: z.number() });

test('returns the body parsed with the schema', async ({ request }) => {
  const http = new HttpClient(request, { baseUrl });
  expect(await http.get('/item', item)).toEqual({ id: 1 });
});

test('a non-2xx reply throws HttpError with the status, request and body', async ({ request }) => {
  const http = new HttpClient(request, { baseUrl });
  const error = await http.post('/forbidden', { name: 'x' }, item).catch((e: unknown) => e);

  expect(error).toBeInstanceOf(HttpError);
  expect(error).toMatchObject({
    method: 'POST',
    path: '/forbidden',
    status: 403,
    body: { error: 'admin only' },
    message: 'POST /forbidden responded 403 Forbidden',
  });
});

test('a body that is not JSON is kept as text', async ({ request }) => {
  const http = new HttpClient(request, { baseUrl });
  await expect(http.delete('/broken')).rejects.toMatchObject({ status: 502, body: 'bad gateway' });
});

test('a body that breaks the schema throws a ZodError, not HttpError', async ({ request }) => {
  const http = new HttpClient(request, { baseUrl });
  const error = await http.get('/item', z.object({ id: z.string() })).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(z.ZodError);
});

test('send returns the response whatever its status', async ({ request }) => {
  const http = new HttpClient(request, { baseUrl });
  expect((await http.send('GET', '/forbidden')).status()).toBe(403);
});

test('applies the auth strategy to every request', async ({ request }) => {
  const anonymous = new HttpClient(request, { baseUrl });
  const authed = anonymous.withAuth(bearerAuth('abc'));
  expect(await anonymous.get('/whoami', z.object({ auth: z.null() }))).toEqual({ auth: null });
  expect(await authed.get('/whoami', z.object({ auth: z.string() }))).toEqual({
    auth: 'Bearer abc',
  });
});
