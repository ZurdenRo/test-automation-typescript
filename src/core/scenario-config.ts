import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';
import { z } from 'zod';
import type { CoreOptions } from './fixtures';

const BROWSERS = {
  chrome: devices['Desktop Chrome'],
  edge: { ...devices['Desktop Edge'], channel: 'msedge' },
};

export type Browser = keyof typeof BROWSERS;

/** `BROWSERS=chrome,edge` in the environment; Chrome alone when unset. */
export const browsersSchema = z
  .string()
  .default('chrome')
  .transform((list) => list.split(',').map((name) => name.trim()))
  .pipe(z.array(z.enum(Object.keys(BROWSERS) as [Browser, ...Browser[]])).min(1));

type ScenarioProject = { name: string; tags: string; use: PlaywrightTestConfig['use'] };

/**
 * Which scenarios run where: Web and Hybrid Scenarios in a browser project per browser,
 * API Scenarios in one project with no browser.
 */
export function scenarioProjects(browsers: Browser[]): ScenarioProject[] {
  return [
    ...browsers.map((browser) => ({
      name: `web-${browser}`,
      tags: '@web or @hybrid',
      use: BROWSERS[browser],
    })),
    { name: 'api', tags: '@api', use: {} },
  ];
}

type ScenarioConfigOptions = {
  /** Base URL of the web UI; omit for a project with no Web or Hybrid Scenarios. */
  webBaseUrl?: string;
  /** Base URL of the main API, used by the `http` fixture; omit for a project with no API. */
  apiBaseUrl?: string;
  /** The project's fixtures file, relative to its Playwright config, e.g. `src/app/fixtures/index.ts`. */
  fixtures: string;
  /** Browsers the web projects run in. Default: Chrome. */
  browsers?: Browser[];
};

/**
 * The whole Playwright config of a scenario project. Features live in `tests/features`,
 * steps in `tests/steps`. Adjust the returned object by spreading it.
 */
export function defineScenarioConfig({
  webBaseUrl,
  apiBaseUrl,
  fixtures,
  browsers = ['chrome'],
}: ScenarioConfigOptions) {
  const paths = {
    features: 'tests/features/**/*.feature',
    steps: ['tests/steps/**/*.ts', fixtures],
  };
  return defineConfig<CoreOptions>({
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
      baseURL: webBaseUrl,
      apiBaseUrl,
      trace: 'retain-on-failure',
      screenshot: 'only-on-failure',
      video: 'off',
    },
    projects: scenarioProjects(browsers).map(({ name, tags, use }) => ({
      ...defineBddProject({ ...paths, name, tags }),
      use,
    })),
  });
}
