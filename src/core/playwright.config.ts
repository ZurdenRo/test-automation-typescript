import { defineConfig } from '@playwright/test';

// Unit tests of the framework itself, kept apart from the teams' scenarios.
export default defineConfig({
  testDir: '.',
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
});
