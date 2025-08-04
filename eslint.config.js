import js from '@eslint/js';
import globals from 'globals';
import importPlugin from 'eslint-plugin-import';

export default [
  { ignores: ['eslint.config.*'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node, ...globals.es2024 },
    },
    plugins: { import: importPlugin },
    settings: {
      'import/resolver': {
        // TS resolver understands package "exports" and subpath imports
        typescript: {
          // works even without a tsconfig; set to your config if you have one:
          // project: './tsconfig.json',
          alwaysTryTypes: true,
        },
        node: {
          extensions: ['.js', '.mjs', '.cjs', '.ts', '.tsx', '.json'],
          moduleDirectory: ['node_modules', '.'],
        },
      },
    },
    rules: {
      'import/no-unresolved': 'error',
      'import/no-extraneous-dependencies': [
        'error',
        {
          devDependencies: [
            '**/*.test.*',
            '**/*.spec.*',
            'test/**',
            'scripts/**',
          ],
        },
      ],
    },
  },

  // Keep ESLint config itself out of dep checks (optional)
  {
    files: ['eslint.config.*'],
    rules: {
      'import/no-unresolved': 'off',
      'import/no-extraneous-dependencies': 'off',
    },
  },
];
