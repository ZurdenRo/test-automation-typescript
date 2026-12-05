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

| Command                | What it runs                              |
| ---------------------- | ----------------------------------------- |
| `npm test`             | Your team's scenarios in `tests/`         |
| `npm run test:example` | The Restful Booker example (`examples/`)  |
| `npm run test:web`     | `@web` and `@hybrid` scenarios (Chromium) |
| `npm run test:api`     | `@api` scenarios (no browser)             |
| `npm run report`       | Open the Playwright HTML report           |
| `npm run lint`         | ESLint                                    |
| `npm run typecheck`    | `tsc --noEmit`                            |
| `npm run format`       | Prettier                                  |

## Scenario tags

| Tag       | Layer(s)       | Playwright project |
| --------- | -------------- | ------------------ |
| `@api`    | API only       | `api`              |
| `@web`    | Web UI only    | `web`              |
| `@hybrid` | Web UI and API | `web`              |

## Structure

```
src/core/               framework: HttpClient and the base fixtures (do not put app code here)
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

Admin credentials default to the demo's public ones; override with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
API scenarios that need admin access use the `adminRoomsClient` fixture: one login per worker, and rooms
it creates are removed when the scenario ends.

Only one environment is configured for now (`.env`). To add `dev` or `qa`, create `.env.dev` /
`.env.qa` and run with `ENV=dev npm test`.

## Reports

Playwright's HTML report is written to `playwright-report/` (traces and screenshots on failure).
CI uploads it as the `playwright-report` artifact.
