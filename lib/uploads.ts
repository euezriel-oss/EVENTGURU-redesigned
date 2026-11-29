import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_BYTES = 5 * 1024 * 1024

export interface SavedUpload {
  url: string
  bytes: number
  type: string
}

export async function saveUpload(file: File, prefix = 'upload'): Promise<SavedUpload> {
  if (!file || typeof file === 'string') throw new Error('A file is required')
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, WEBP, or GIF images are allowed')
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error('Images must be 5 MB or smaller')
  }

  await mkdir(UPLOAD_DIR, { recursive: true })
  const ext = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(path.join(UPLOAD_DIR, filename), buffer)

  return {
    url: `/uploads/${filename}`,
    bytes: file.size,
    type: file.type,
  }
}

export async function saveUploads(files: File[], prefix = 'upload'): Promise<SavedUpload[]> {
  const results: SavedUpload[] = []
  for (const file of files) {
    if (file && file.size > 0) results.push(await saveUpload(file, prefix))
  }
  return results
}
