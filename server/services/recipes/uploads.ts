import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const uploadsPath = path.resolve(
  /* turbopackIgnore: true */ process.env.UPLOADS_PATH || './data/uploads'
)

export const imageMime: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
  '.bmp': 'image/bmp'
}

export async function savePhoto(file: File) {
  const extension = path.extname(file.name).toLowerCase()
  const filename = randomUUID() + (/^\.[a-z0-9]{1,10}$/.test(extension) ? extension : '')
  await mkdir(uploadsPath, { recursive: true })
  const destination = path.join(/* turbopackIgnore: true */ uploadsPath, filename)
  try {
    await writeFile(destination, Buffer.from(await file.arrayBuffer()), { flag: 'wx' })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST')
      await unlink(destination).catch(() => {})
    throw error
  }
  return `/uploads/${filename}`
}

export async function removePhoto(imagePath: string | null) {
  if (!imagePath?.startsWith('/uploads/')) return
  const filename = imagePath.slice('/uploads/'.length)
  if (!filename || filename === '.' || filename === '..' || filename !== path.basename(filename))
    return
  try {
    await unlink(path.join(/* turbopackIgnore: true */ uploadsPath, filename))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
      console.error('Could not remove recipe photo', error)
  }
}
