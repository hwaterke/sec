// https://docs.expo.dev/guides/using-eslint/
const {defineConfig} = require('eslint/config')
const js = require('@eslint/js')
const expoConfig = require('eslint-config-expo/flat')
const tseslint = require('typescript-eslint')

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'coverage/*', '.agents/*', 'src/database/drizzle/*'],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/strict-boolean-expressions': 'error',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        {allowNumber: true},
      ],
      'import/order': 'off',
      'no-void': ['error', {allowAsStatement: true}],
      'react-hooks/exhaustive-deps': 'warn',
      'react/display-name': 'off',
    },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: {__dirname: 'readonly'},
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
])
