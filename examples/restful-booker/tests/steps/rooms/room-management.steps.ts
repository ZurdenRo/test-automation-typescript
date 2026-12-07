import { expect } from '@playwright/test';
import { HttpError } from '@core/http-client';
import { aRoom } from '@example/api/test-data';
import { Given, When, Then } from '@example/fixtures';

Given('the admin has added a room', async ({ adminRoomsClient, state }) => {
  state.room = await adminRoomsClient.create(aRoom());
});

When('the admin adds a room', async ({ adminRoomsClient, state }) => {
  state.room = await adminRoomsClient.create(aRoom());
});

When('the admin removes that room', async ({ adminRoomsClient, state }) => {
  await adminRoomsClient.remove(state.room!.roomid);
});

When('someone without admin access tries to add a room', async ({ roomsClient, state }) => {
  await roomsClient.create(aRoom()).catch((error: unknown) => {
    if (!(error instanceof HttpError)) throw error;
    state.rejection = error;
  });
});

Then('the hotel offers that room', async ({ roomsClient, state }) => {
  const rooms = await roomsClient.list();
  expect(rooms.map((room) => room.roomid)).toContain(state.room!.roomid);
});

Then('the hotel no longer offers that room', async ({ roomsClient, state }) => {
  const rooms = await roomsClient.list();
  expect(rooms.map((room) => room.roomid)).not.toContain(state.room!.roomid);
});

Then('the hotel rejects it as forbidden', async ({ state }) => {
  expect(state.rejection?.status, 'the call should have been rejected').toBe(403);
});
