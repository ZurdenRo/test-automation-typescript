import { test as base, createBdd } from 'playwright-bdd';
import { config } from '@config';
import { HttpClient } from '@api/http-client';
import { AuthClient } from '@api/clients/auth.client';
import { RoomsClient } from '@api/clients/rooms.client';
import type { Room } from '@api/schemas/room.schema';
import { HomePage } from '@web/pages/home.page';

type ScenarioState = {
  /** Rooms the scenario got from the API, shared between its steps. */
  rooms: Room[];
  /** The room the scenario added as admin. */
  room?: Room;
  /** Why the last attempted call was rejected. */
  rejection?: string;
};

type Fixtures = {
  homePage: HomePage;
  /** Anonymous HTTP client. */
  http: HttpClient;
  /** Rooms API as an anonymous caller. */
  roomsClient: RoomsClient;
  /** Rooms API as admin. Rooms added through it are removed when the scenario ends. */
  adminRoomsClient: RoomsClient;
  state: ScenarioState;
};

type WorkerFixtures = {
  /** Admin session token: one login per worker, shared by its scenarios. */
  adminToken: string;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
  adminToken: [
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
  http: async ({ request }, use) => use(new HttpClient(request, { baseUrl: config.apiBaseUrl })),
  roomsClient: async ({ http }, use) => use(new RoomsClient(http)),
  adminRoomsClient: async ({ http, adminToken }, use) => {
    const rooms = new RoomsClient(http.withToken(adminToken));
    const created: number[] = [];
    const create = rooms.create.bind(rooms);
    rooms.create = async (room) => {
      const added = await create(room);
      created.push(added.roomid);
      return added;
    };
    await use(rooms);
    const remove = rooms.remove.bind(rooms);
    for (const id of created) await remove(id).catch(() => {});
  },
  state: async ({}, use) => use({ rooms: [] }),
});

export const { Given, When, Then } = createBdd(test);
