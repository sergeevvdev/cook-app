import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  MAX_RECIPE_PHOTO_SIZE,
  RECIPE_PHOTO_FORMAT_ERROR,
  RECIPE_PHOTO_SIZE_ERROR
} from '#shared/domain/recipe/photo'
import { RecipeError } from './response'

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

function photoExtension(bytes: Buffer) {
  const hex = bytes.subarray(0, 8).toString('hex')
  const label = bytes.toString('ascii', 0, 6)
  if (hex === '89504e470d0a1a0a') return '.png'
  if (hex.startsWith('ffd8ff')) return '.jpg'
  if (label === 'GIF87a' || label === 'GIF89a') return '.gif'
  if (label.startsWith('BM') && bytes.length >= 26) return '.bmp'
  if (label.startsWith('RIFF') && bytes.toString('ascii', 8, 12) === 'WEBP') return '.webp'
  if (bytes.length >= 16 && bytes.toString('ascii', 4, 8) === 'ftyp') {
    const brands = [bytes.toString('ascii', 8, 12)]
    const boxEnd = Math.min(bytes.readUInt32BE(0), bytes.length, 256)
    for (let offset = 16; offset + 4 <= boxEnd; offset += 4) {
      brands.push(bytes.toString('ascii', offset, offset + 4))
    }
    if (brands.some((brand) => ['avif', 'avis'].includes(brand))) return '.avif'
    if (brands.some((brand) => ['heic', 'heix', 'hevc', 'hevx'].includes(brand))) return '.heic'
    if (brands.some((brand) => ['mif1', 'msf1'].includes(brand))) return '.heif'
  }
}

export async function savePhoto(file: File) {
  if (file.size > MAX_RECIPE_PHOTO_SIZE) throw new RecipeError(400, RECIPE_PHOTO_SIZE_ERROR)
  const bytes = Buffer.from(await file.arrayBuffer())
  const extension = photoExtension(bytes)
  if (!extension) throw new RecipeError(400, RECIPE_PHOTO_FORMAT_ERROR)
  const filename = randomUUID() + extension
  await mkdir(uploadsPath, { recursive: true })
  const destination = path.join(/* turbopackIgnore: true */ uploadsPath, filename)
  try {
    await writeFile(destination, bytes, { flag: 'wx' })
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
