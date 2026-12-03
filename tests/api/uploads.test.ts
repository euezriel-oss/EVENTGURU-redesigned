import { access, readFile, rm, unlink } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import { privateUploadPath, removeUploads, saveUpload, type PrivateUploadKind, type SavedUpload } from '@/lib/uploads'
import { TEST_UPLOAD_DIR } from '../test-paths'

function uploadPath(saved: SavedUpload, kind: PrivateUploadKind = 'payment') {
  const filename = saved.url.split('/').pop()
  if (!filename) throw new Error('Saved upload has no filename')
  return privateUploadPath(kind, filename)
}

async function savePayment() {
  return saveUpload(new File([new Uint8Array([137, 80, 78, 71])], 'proof.png', { type: 'image/png' }), 'payment')
}

beforeEach(async () => {
  await rm(TEST_UPLOAD_DIR, { recursive: true, force: true })
})

describe('abandoned upload cleanup', () => {
  it('deletes a file previously returned by saveUpload', async () => {
    const saved = await savePayment()
    const destination = uploadPath(saved)
    await expect(access(destination)).resolves.toBeUndefined()

    await removeUploads([saved])

    await expect(access(destination)).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('treats an already missing file as successfully cleaned up', async () => {
    const saved = await savePayment()
    const destination = uploadPath(saved)
    await unlink(destination)

    await expect(removeUploads([saved])).resolves.toBeUndefined()
  })

  it.each([
    ['an unsupported upload kind', (saved: SavedUpload) => saved.url.replace('/payment/', '/public/')],
    ['a non-private URL', () => '/uploads/proof.png'],
  ])('leaves the saved file untouched for %s', async (_label, urlFor) => {
    const saved = await savePayment()
    const destination = uploadPath(saved)

    await removeUploads([{ ...saved, url: urlFor(saved) }])

    expect([...await readFile(destination)]).toEqual([137, 80, 78, 71])
  })
})
