import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'
import { TEST_DATABASE_PATH, TEST_DATABASE_URL, TEST_UPLOAD_DIR } from './test-paths'

function removeTestArtifacts() {
  if (path.basename(TEST_DATABASE_PATH) !== 'eventguru-test.db' || path.basename(TEST_UPLOAD_DIR) !== '.eventguru-test-uploads') {
    throw new Error('Refusing to clean an unexpected test path')
  }
  for (const suffix of ['', '-journal', '-shm', '-wal']) rmSync(`${TEST_DATABASE_PATH}${suffix}`, { force: true })
  rmSync(TEST_UPLOAD_DIR, { recursive: true, force: true })
}

export default function setup() {
  removeTestArtifacts()
  execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'pipe',
  })
  return removeTestArtifacts
}
