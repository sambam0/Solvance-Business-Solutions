import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { del, put } from '@vercel/blob'
import { randomUUID } from 'node:crypto'

export const MAX_FILE_BYTES = 20 * 1024 * 1024

const ALLOWED_PREFIXES = [
  'image/',
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.',
]

export function isAllowedContentType(contentType: string): boolean {
  const type = contentType.toLowerCase().split(';')[0].trim()
  if (!type) return false
  if (type === 'application/octet-stream') return true
  return ALLOWED_PREFIXES.some((prefix) => type.startsWith(prefix) || type === prefix)
}

export function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\- ()[\]]+/g, '_').trim()
  return base.slice(0, 180) || 'file'
}

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())
}

function localRoot() {
  return path.join(process.cwd(), '.data', 'files')
}

export type StoredFile = {
  storageDriver: 'blob' | 'local'
  storageKey: string
}

export async function storeProjectFile(opts: {
  projectId: string
  fileName: string
  contentType: string
  bytes: Buffer
}): Promise<StoredFile> {
  const safeName = sanitizeFileName(opts.fileName)
  const key = `projects/${opts.projectId}/${randomUUID()}-${safeName}`

  if (hasBlobToken()) {
    const result = await put(key, opts.bytes, {
      access: 'public',
      contentType: opts.contentType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: false,
    })
    return { storageDriver: 'blob', storageKey: result.url }
  }

  const fullPath = path.join(localRoot(), key)
  await mkdir(path.dirname(fullPath), { recursive: true })
  await writeFile(fullPath, opts.bytes)
  return { storageDriver: 'local', storageKey: key }
}

export async function readStoredFile(stored: StoredFile): Promise<Buffer> {
  if (stored.storageDriver === 'blob') {
    const res = await fetch(stored.storageKey)
    if (!res.ok) throw new Error('File not found in storage')
    return Buffer.from(await res.arrayBuffer())
  }
  return readFile(path.join(localRoot(), stored.storageKey))
}

export async function deleteStoredFile(stored: StoredFile): Promise<void> {
  if (stored.storageDriver === 'blob') {
    await del(stored.storageKey, { token: process.env.BLOB_READ_WRITE_TOKEN })
    return
  }
  await unlink(path.join(localRoot(), stored.storageKey)).catch(() => undefined)
}
