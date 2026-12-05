import { test as base, createBdd } from 'playwright-bdd';
import { RoomsClient } from '@api/clients/rooms.client';
import type { Room } from '@api/schemas/room.schema';
import { HomePage } from '@web/pages/home.page';

type ScenarioState = {
  /** Rooms the scenario got from the API, shared between its steps. */
  rooms: Room[];
};

type Fixtures = {
  homePage: HomePage;
  roomsClient: RoomsClient;
  state: ScenarioState;
};

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  roomsClient: async ({ request }, use) => use(new RoomsClient(request)),
  state: async ({}, use) => use({ rooms: [] }),
});

export const { Given, When, Then } = createBdd(test);
