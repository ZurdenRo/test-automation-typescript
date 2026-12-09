import { createBdd } from 'playwright-bdd';
import { test as base } from '@core/fixtures';
import { config } from '@example/config';
import type { AuthStrategy } from '@core/auth';
import { HttpClient, type HttpError } from '@core/http-client';
import { AuthClient } from '@example/api/clients/auth.client';
import { RoomsClient } from '@example/api/clients/rooms.client';
import type { Room } from '@example/api/schemas/room.schema';
import { HomePage } from '@example/web/pages/home.page';

type ScenarioState = {
  /** Rooms the scenario got from the API, shared between its steps. */
  rooms: Room[];
  /** The room the scenario added as admin. */
  room?: Room;
  /** How the API rejected the last attempted call. */
  rejection?: HttpError;
};

type Fixtures = {
  homePage: HomePage;
  /** HTTP client for the API, authenticated as admin. */
  adminHttp: HttpClient;
  /** Rooms API as an anonymous caller. */
  roomsClient: RoomsClient;
  /** Rooms API as admin. */
  adminRoomsClient: RoomsClient;
  state: ScenarioState;
};

type WorkerFixtures = {
  /** How to authenticate as admin: one login per worker, shared by its scenarios. */
  adminAuth: AuthStrategy;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
  adminAuth: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext();
      try {
        const http = new HttpClient(request, { baseUrl: config.apiBaseUrl });
        await use(await new AuthClient(http).login(config.admin.username, config.admin.password));
      } finally {
        await request.dispose();
      }
    },
    { scope: 'worker' },
  ],
  homePage: async ({ page }, use) => use(new HomePage(page)),
  roomsClient: async ({ http, cleanup }, use) => use(new RoomsClient(http, cleanup)),
  adminHttp: async ({ http, adminAuth }, use) => use(http.withAuth(adminAuth)),
  adminRoomsClient: async ({ adminHttp, cleanup }, use) => use(new RoomsClient(adminHttp, cleanup)),
  state: async ({}, use) => use({ rooms: [] }),
});

export const { Given, When, Then } = createBdd(test);
