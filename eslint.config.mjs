import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['**/node_modules', '**/.features-gen', '**/playwright-report', '**/test-results'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts', 'src/**/*.ts', 'examples/**/*.ts'],
  },
  {
    // Step definitions assert outside `test()` blocks; playwright-bdd wraps them in generated tests.
    files: ['tests/steps/**/*.ts', 'examples/**/tests/steps/**/*.ts'],
    rules: { 'playwright/no-standalone-expect': 'off' },
  },
  prettier,
);
