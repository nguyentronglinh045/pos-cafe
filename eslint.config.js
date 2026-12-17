// Lint configuration for every JavaScript and TypeScript file in the repository.
// Run with `npm run lint`; CI runs the same command and fails on any problem.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    // Generated output and folders the tools write; .gitignore lists the same paths.
    ignores: [
      'node_modules/', 'dist/', 'coverage/', 'artifacts/', 'playwright-report/', 'test-results/',
      'graphify-out/', 'supabase/.temp/', 'ui-audit/out/', '.claude/',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      globals: { ...globals.node },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      // A leading underscore marks a parameter or binding that is unused on purpose.
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_',
        caughtErrors: 'none', ignoreRestSiblings: true,
      }],
      // Best-effort cleanup ignores its own failure with `catch {}`.
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Input checks reject control characters, so the patterns name them on purpose.
      'no-control-regex': 'off',
      // Tools rethrow a fixed error code and drop the original error on purpose:
      // its message can carry connection strings, tokens or personal data.
      'preserve-caught-error': 'off',
    },
  },
  {
    // The application runs in the browser.
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    // Scripts injected into a page by Playwright or the UI tools.
    files: ['ui-audit/**/*.{js,mjs}', 'ui-remake/**/*.{js,mjs}', 'tests/**/*.{ts,mjs}', 'scripts/**/*.mjs'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    // Test doubles often stand in for only part of a typed object. Application
    // code keeps the rule.
    files: ['**/*.test.{ts,tsx,mjs}', '**/*.spec.ts', 'tests/**/*.ts', 'src/test/**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
  {
    // Supabase Edge Functions run on Deno.
    files: ['supabase/functions/**/*.ts'],
    languageOptions: { globals: { Deno: 'readonly' } },
  },
);
