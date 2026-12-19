import js from '@eslint/js';
import react from '@eslint-react/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import hooks from 'eslint-plugin-react-hooks';
import refresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default defineConfig([
    globalIgnores(['docs/**', 'legacy/**', 'dist/**']),
    js.configs.recommended,
    {
        files: ['src/**/*.{js,jsx}'],
        extends: [
            react.configs.recommended,
            hooks.configs.flat.recommended,
            refresh.configs.vite,
        ],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
    },
    prettier,
]);
