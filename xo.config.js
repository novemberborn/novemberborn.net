import globals from 'globals'

export default [
  {
    prettier: true,
    space: true,
    semicolon: false,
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
