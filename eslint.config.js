import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

// ESLint = an automatic checker that spots common code mistakes.
export default [
  { ignores: ['dist', 'node_modules', 'part 1'] }, // "part 1" is a separate snapshot with its own checks
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Components (Capitalised names) are used inside JSX, which this rule can't see.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  // Rule: pages and components never reach the data directly.
  // Only src/services talks to data (through src/services/db.js).
  {
    files: ['src/pages/**/*.{js,jsx}', 'src/components/**/*.{js,jsx}', 'src/App.jsx', 'src/main.jsx'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['**/data/mockData*', '**/lib/supabase*', '@supabase/*', '**/services/db*'],
          message: 'Pages and components get data only from src/services.',
        }],
      }],
    },
  },
];
