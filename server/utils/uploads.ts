import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const uploadsPath = process.env.UPLOADS_PATH || './data/uploads'
mkdirSync(uploadsPath, { recursive: true })

export function getUploadsPath() {
  return uploadsPath
}

export function getUploadFilePath(filename: string) {
  return join(uploadsPath, filename)
}
