import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';
import type { NewRoom } from '@example/api/schemas/room.schema';
import { Given, When, Then } from '@example/fixtures';

function aRoom(): NewRoom {
  return {
    roomName: `qa-${randomUUID().slice(0, 8)}`,
    type: 'Single',
    accessible: false,
    image: '/images/room1.jpg',
    description: 'Room added by the automated tests',
    features: ['WiFi'],
    roomPrice: 100,
  };
}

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
  await roomsClient.create(aRoom()).catch((error: Error) => {
    state.rejection = error.message;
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
  expect(state.rejection, 'the call should have been rejected').toContain('403');
});
