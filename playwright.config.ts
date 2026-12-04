import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';
import { config } from './config/env';

const shared = {
  features: 'tests/features/**/*.feature',
  steps: ['tests/steps/**/*.ts', 'src/fixtures/index.ts'],
};

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: config.webBaseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      ...defineBddProject({ ...shared, name: 'web', tags: '@web or @hybrid' }),
      use: { ...devices['Desktop Chrome'] },
    },
    {
      ...defineBddProject({ ...shared, name: 'api', tags: '@api' }),
    },
  ],
});
