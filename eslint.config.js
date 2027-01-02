import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  // app/, supabase/, sender/는 각자의 설정으로 따로 검사한다.
  globalIgnores([
    'app/**',
    'supabase/**',
    'sender/**',
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'blob-report',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  {
    files: ['*.config.ts', 'vitest.setup.ts', 'tests/**/*.ts', 'apps-script/tests/**/*.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    // Apps Script: 모든 파일이 한 전역 공간을 같이 쓰므로 파일 사이의 함수·변수는 전역으로 본다.
    files: ['apps-script/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'script',
    },
    rules: {
      'no-unused-vars': ['error', { vars: 'local' }],
      'no-undef': 'off',
    },
  },
  eslintConfigPrettier,
])
