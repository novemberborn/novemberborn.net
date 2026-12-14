import globals from 'globals'

export default [
  {
    prettier: 'compat',
  },
  {
    files: 'package.json',
    rules: {
      // Node.js is declared in devEngines.
      'package-json/require-engines': 'off',
    },
  },
  {
    files: 'layouts/*.html',
    rules: {
      // The description is added per page when building.
      '@html-eslint/require-meta-description': 'off',
      '@html-eslint/require-open-graph-protocol': 'off',
      '@html-eslint/use-baseline': 'off',
    },
  },
  {
    files: 'public/assets/**/*.js',
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'no-bitwise': 'off',
    },
  },
]
