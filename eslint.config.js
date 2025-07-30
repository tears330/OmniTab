import antfu from '@antfu/eslint-config'

export default antfu(
  {
    typescript: true,
    react: true,
    ignores: [
      '**/dist',
      '**/node_modules',
      '**/.turbo',
      '**/coverage',
      '**/*.d.ts',
      '**/*.md',
      '**/LICENSE*',
    ],
  },
  {
    languageOptions: {
      globals: {
        chrome: 'readonly',
        process: 'readonly',
      },
    },
  },
  {
    rules: {
      // Allow unused vars with underscore prefix and caught errors
      'unused-imports/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      // Disable some rules that conflict with existing code
      'node/prefer-global/process': 'off',
      'no-restricted-globals': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'import/prefer-default-export': 'off',
      'regexp/no-unused-capturing-group': 'off',
      'react-hooks-extra/no-direct-set-state-in-use-effect': 'warn',
      'no-new': 'off',
      'dot-notation': 'off',
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/tests/**/*'],
    rules: {
      'no-restricted-globals': 'off',
    },
  },
)
