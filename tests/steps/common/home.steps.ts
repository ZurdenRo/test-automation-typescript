import { Given } from '@fixtures';

Given('a guest is on the hotel home page', async ({ homePage }) => {
  await homePage.open();
});
