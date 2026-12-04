# playwright-bdd instead of @cucumber/cucumber

Scenarios are written in Gherkin (`.feature`) but executed by **playwright-bdd** on the Playwright Test runner, not by `@cucumber/cucumber`. This gives us Playwright's fixtures, parallelism, retries, traces and HTML report with no glue code; native Cucumber would require hand-building the World, the browser lifecycle hooks and the reporting integration.

## Consequences

- Step definitions are declared with playwright-bdd's `createBdd()` and receive Playwright fixtures; they do not use Cucumber's `this` (World).
- The official report is Playwright's HTML report; Cucumber formatters do not apply.
- Each `.feature` is compiled into a Playwright test file (`bddgen`) before running.
