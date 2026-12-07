import { expect, test } from '@playwright/test';
import { browsersSchema, scenarioProjects } from './scenario-config';

test('Web and Hybrid Scenarios run in a browser project per browser', () => {
  const web = scenarioProjects(['chrome', 'edge']).filter((p) => p.name.startsWith('web-'));
  expect(web.map((p) => [p.name, p.tags])).toEqual([
    ['web-chrome', '@web or @hybrid'],
    ['web-edge', '@web or @hybrid'],
  ]);
  expect(web[1].use).toMatchObject({ channel: 'msedge' });
});

test('API Scenarios run in one project with no browser', () => {
  const api = scenarioProjects(['chrome', 'edge']).filter((p) => p.tags.includes('@api'));
  expect(api).toEqual([{ name: 'api', tags: '@api', use: {} }]);
});

test('BROWSERS lists browsers, Chrome when unset, and rejects unknown ones', () => {
  expect(browsersSchema.parse(undefined)).toEqual(['chrome']);
  expect(browsersSchema.parse('chrome, edge')).toEqual(['chrome', 'edge']);
  expect(browsersSchema.safeParse('firefox').success).toBe(false);
});
