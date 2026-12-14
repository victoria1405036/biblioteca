import cds from '@sap/eslint-plugin-cds'
import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['node_modules/', 'gen/', 'app/router/'] },
  js.configs.recommended,
  cds.configs.recommended,
  {
    files: ['srv/**/*.js', 'test/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } }
  },
  {
    files: ['app/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, sap: 'readonly' } }
  }
]
