import { config } from './config/env';
import { defineScenarioConfig } from './src/core/scenario-config';

export default defineScenarioConfig({
  webBaseUrl: config.webBaseUrl,
  apiBaseUrl: config.apiBaseUrl,
  browsers: config.browsers,
  fixtures: 'src/app/fixtures/index.ts',
});
