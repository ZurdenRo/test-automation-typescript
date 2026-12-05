import { expect } from '@playwright/test';
import { isLasting } from '@example/api/test-data';
import { Given, When, Then } from '@example/fixtures';

When("the hotel's rooms are requested", async ({ roomsClient, state }) => {
  state.rooms = await roomsClient.list();
});

Given('the hotel offers rooms', async ({ roomsClient, state }) => {
  // Rooms that tests add and remove in parallel would make the page comparison racy.
  state.rooms = (await roomsClient.list()).filter(isLasting);
});

Then('the hotel offers at least one room', async ({ state }) => {
  expect(state.rooms.length).toBeGreaterThan(0);
});

Then('every room has a price', async ({ state }) => {
  for (const room of state.rooms) {
    expect(room.roomPrice, `price of room ${room.roomName}`).toBeGreaterThan(0);
  }
});

Then('the guest sees the rooms on offer', async ({ homePage }) => {
  await expect(homePage.roomCards).not.toHaveCount(0);
  for (const card of await homePage.roomCards.all()) await expect(card).toBeVisible();
});

Then('the guest sees every room with its type and price', async ({ homePage, state }) => {
  for (const room of state.rooms) {
    await expect(homePage.roomCardFor(room), `card of room ${room.roomName}`).toBeVisible();
  }
});
