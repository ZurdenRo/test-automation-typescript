import { createBdd } from 'playwright-bdd';
import { test as base } from '@core/fixtures';

// Extend `base` with your Page Objects and API Clients, e.g.:
//   export const test = base.extend<{ loginPage: LoginPage }>({ ... });
// See examples/restful-booker/fixtures for a complete example.
export const test = base;

export const { Given, When, Then } = createBdd(test);
