import { vi } from 'vitest'
import { TEST_DATABASE_URL, TEST_UPLOAD_DIR } from './test-paths'

// Explicitly override loaded local configuration in every worker. Tests must
// never inherit the development database or private upload directory.
process.env.DATABASE_URL = TEST_DATABASE_URL
process.env.PRIVATE_UPLOAD_DIR = TEST_UPLOAD_DIR
process.env.NEXTAUTH_SECRET = 'eventguru-test-session-secret-only'

const testGlobal = globalThis as typeof globalThis & {
  __eventguruTestCookies?: Map<string, string>
}
testGlobal.__eventguruTestCookies = new Map()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = testGlobal.__eventguruTestCookies?.get(name)
      return value === undefined ? undefined : { name, value }
    },
    set: (name: string, value: string) => {
      testGlobal.__eventguruTestCookies?.set(name, value)
    },
    delete: (name: string) => {
      testGlobal.__eventguruTestCookies?.delete(name)
    },
  }),
}))
