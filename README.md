# test-automation-typescript

Web and API test automation with **TypeScript**, **Playwright** and **playwright-bdd** (Gherkin).
Scenarios are written in business language and run against the
[Restful Booker Platform](https://automationintesting.online) demo hotel site.

## Setup

```bash
nvm use            # Node 26 (.nvmrc)
npm ci
npx playwright install chromium
cp .env.example .env
```

## Running tests

| Command                | What it runs                                  |
| ---------------------- | --------------------------------------------- |
| `npm test`             | Your team's scenarios in `tests/`             |
| `npm run test:example` | The Restful Booker example (`examples/`)      |
| `npm run test:core`    | Unit tests of the framework (`src/core/`)     |
| `npm run test:web`     | `@web` and `@hybrid` scenarios, every browser |
| `npm run test:api`     | `@api` scenarios (no browser)                 |
| `npm run report`       | Open the Playwright HTML report               |
| `npm run lint`         | ESLint                                        |
| `npm run typecheck`    | `tsc --noEmit`                                |
| `npm run format`       | Prettier                                      |

## Scenario tags

| Tag       | Layer(s)       | Playwright project |
| --------- | -------------- | ------------------ |
| `@api`    | API only       | `api`              |
| `@web`    | Web UI only    | `web-<browser>`    |
| `@hybrid` | Web UI and API | `web-<browser>`    |

## Structure

```
src/core/               framework: HttpClient, Cleanup and the base fixtures (do not put app code here)
src/app/                your team's code: web/pages, api/clients, api/schemas, fixtures
tests/features/         your Gherkin features, grouped by business area
tests/steps/            your step definitions
config/env.ts           typed environment config (.env, or .env.<ENV> when ENV is set)
examples/restful-booker/  complete example (own playwright config, run in CI); same layout as above
```

Steps are declarative and describe behaviour in business terms; UI and HTTP details live in
Page Objects and API Clients. Domain language is in [GLOSSARY.md](GLOSSARY.md); key decisions are
in [docs/adr](docs/adr).

## Environments

There are no default URLs or credentials: the variables your schema requires must be set, or the run
stops saying which are missing. Copy `.env.example` to `.env` and fill it in (the schema is `config/env.ts`).
`ENV=dev npm test` loads `.env.dev` instead. `examples/restful-booker/` has its own `.env.example`
with the public demo's values (`cp examples/restful-booker/.env.example examples/restful-booker/.env`).

`BROWSERS` picks the browsers for Web and Hybrid Scenarios: `chrome` (default), `edge`, or `chrome,edge`,
one `web-<browser>` project each. Playwright installs Edge only on Ubuntu and Debian
(`npx playwright install msedge`); CI runs both.

## Playwright config

`playwright.config.ts` is one call to `defineScenarioConfig` (from `@core/scenario-config`), which owns the
tag-to-project rules above, retries, traces and the HTML report. To change something, spread its result:
`export default { ...defineScenarioConfig({ ... }), retries: 2 }`. `webBaseUrl` and `apiBaseUrl` are optional
for projects without a web UI or an API.

**Several APIs**: `apiBaseUrl` is the main one, used by the `http` fixture. For another, add its URL to
`config/env.ts` and build its client in your fixtures:

```ts
billingHttp: async ({ request }, use) => use(new HttpClient(request, { baseUrl: config.billingApiUrl })),
```

## Authentication

`HttpClient` applies an auth strategy to every request: `cookieAuth`, `bearerAuth`, `basicAuth` or
`noAuth` (from `@core/auth`). Your app's login lives in your own API Client; see the example's
`AuthClient` (its `login` returns the strategy) and the worker-scoped `adminAuth` fixture (one login per worker).

A non-2xx reply throws `HttpError` (from `@core/http-client`) with its `status`, `method`, `path`
and parsed `body`: assert on those, not on the message. `send()` returns the raw response instead.

A 5xx is treated as transient: `GET` is retried up to twice with a growing pause. `POST` and `DELETE`
are retried only when the call passes `{ retry: true }`, because a `POST` that failed with a 5xx may
still have created something; use it for calls that are safe to repeat (the example's login does).

> The Restful Booker example runs against a public, shared site. Other people's data changes can
> occasionally make its scenarios fail; this is not a framework fault.

## Cleanup

An API Client that creates data takes the `cleanup` fixture and registers how to undo it:
`cleanup.defer('remove room 7', () => ...)`. When the scenario ends the undos run, newest first.
A failed undo does not fail the scenario; it shows in the report as a `cleanup failed` annotation.
See the example's `RoomsClient`.

## Reports

Playwright's HTML report is written to `playwright-report/` (traces and screenshots on failure).
CI uploads it as the `playwright-report` artifact.
