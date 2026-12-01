const { defineConfig } = require('eslint/config');
const js = require('@eslint/js');
const ts = require('typescript-eslint');
const hooks = require('eslint-plugin-react-hooks');
const globals = require('globals');
module.exports = defineConfig([
  {
    ignores: [
      'node_modules/**',
      '.vendor/**',
      'modules/guardian-security/vendor/**',
      'assets/**',
      'src/components/puppertino/bundle.ts',
      'src/components/puppertino/vault-dom.js',
      'src/constants/licenses.ts',
      'coverage/**',
      'dist/**',
      'android/**',
      'ios/**',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, ...globals.jest, __DEV__: 'readonly' },
    },
  },
  { ...hooks.configs.flat.recommended, files: ['app/**/*.tsx', 'src/**/*.tsx'] },
  { files: ['**/*.js'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
]);
