import { test as base } from 'playwright-bdd';
import { HttpClient } from './http-client';

/** Options a project sets under `use` in its Playwright config. */
export type CoreOptions = {
  /** Base URL of the API under test, e.g. `https://example.com/api`. */
  apiBaseUrl: string;
};

type CoreFixtures = {
  /** Anonymous HTTP client for the API under test. */
  http: HttpClient;
};

/** Base `test` every project extends with its own Page Objects and API Clients. */
export const test = base.extend<CoreFixtures & CoreOptions>({
  apiBaseUrl: ['', { option: true }],
  http: async ({ request, apiBaseUrl }, use) =>
    use(new HttpClient(request, { baseUrl: apiBaseUrl })),
});
