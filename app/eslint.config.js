const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const eslintConfigPrettier = require('eslint-config-prettier/flat')

module.exports = defineConfig([
  globalIgnores(['dist', '.expo', 'android', 'ios', 'expo-env.d.ts']),
  expoConfig,
  eslintConfigPrettier,
])
