import js from '@eslint/js';
import globals from 'globals';

export default [
  // .claude/ holds third-party skills; they follow their own style. tools/ holds vendored tools.
  {
    ignores: ['dist/', 'playwright-report/', 'test-results/', '.claude/', 'docs/', 'tools/'],
  },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.config.js', 'scripts/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    // Playwright tests run in Node; callbacks passed to page.evaluate run in the browser.
    files: ['tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
