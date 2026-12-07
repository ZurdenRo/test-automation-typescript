import { defineScenarioConfig } from '@core/scenario-config';
import { config } from './config';

export default defineScenarioConfig({
  webBaseUrl: config.webBaseUrl,
  apiBaseUrl: config.apiBaseUrl,
  browsers: config.browsers,
  fixtures: 'fixtures/index.ts',
});
