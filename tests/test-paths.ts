import path from 'node:path'

const root = process.cwd()
export const TEST_DATABASE_PATH = path.resolve(root, 'prisma', 'eventguru-test.db')
export const TEST_DATABASE_URL = `file:${TEST_DATABASE_PATH.replace(/\\/g, '/')}`
export const TEST_UPLOAD_DIR = path.resolve(root, '.eventguru-test-uploads')
