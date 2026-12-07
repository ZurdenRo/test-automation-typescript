import { test as base } from 'playwright-bdd';
import { Cleanup } from './cleanup';
import { HttpClient } from './http-client';

/** Options a project sets under `use` in its Playwright config. */
export type CoreOptions = {
  /** Base URL of the API under test, e.g. `https://example.com/api`. */
  apiBaseUrl: string;
};

type CoreFixtures = {
  /** Anonymous HTTP client for the API under test. */
  http: HttpClient;
  /** Undoes, when the scenario ends, what it created. Failures are annotated in the report. */
  cleanup: Cleanup;
};

/** Base `test` every project extends with its own Page Objects and API Clients. */
export const test = base.extend<CoreFixtures & CoreOptions>({
  apiBaseUrl: ['', { option: true }],
  http: async ({ request, apiBaseUrl }, use) =>
    use(new HttpClient(request, { baseUrl: apiBaseUrl })),
  // Depending on `request` keeps it open until the undos have run.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  cleanup: async ({ request: _request }, use, testInfo) => {
    const cleanup = new Cleanup();
    await use(cleanup);
    for (const { label, error } of await cleanup.run()) {
      const reason = error instanceof Error ? error.message : String(error);
      testInfo.annotations.push({ type: 'cleanup failed', description: `${label}: ${reason}` });
    }
  },
});
