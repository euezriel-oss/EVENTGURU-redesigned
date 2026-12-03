import { defineConfig } from 'vitest/config'
import path from 'node:path'
import { TEST_DATABASE_URL, TEST_UPLOAD_DIR } from './tests/test-paths'

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(process.cwd()) },
  },
  esbuild: {
    jsx: 'automatic',
  },
  test: {
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DATABASE_URL,
      PRIVATE_UPLOAD_DIR: TEST_UPLOAD_DIR,
      NEXTAUTH_SECRET: 'eventguru-test-session-secret-only',
    },
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    globalSetup: ['./tests/global-setup.ts'],
    fileParallelism: false,
    pool: 'forks',
    poolOptions: { forks: { singleFork: true } },
    testTimeout: 20000,
    hookTimeout: 30000,
  },
})
