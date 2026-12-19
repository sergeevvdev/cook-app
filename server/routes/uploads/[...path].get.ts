import { createReadStream, existsSync, statSync } from 'node:fs'
import { resolve, extname } from 'node:path'

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
}

export default defineEventHandler((event) => {
  const path = getRouterParam(event, 'path')
  if (!path) throw createError({ statusCode: 400 })

  const base = resolve(getUploadsPath())
  const fullPath = resolve(base, path)
  if (!fullPath.startsWith(base + '/') && fullPath !== base) {
    throw createError({ statusCode: 403 })
  }
  if (!existsSync(fullPath)) throw createError({ statusCode: 404 })

  const stat = statSync(fullPath)
  setHeader(
    event,
    'Content-Type',
    MIME[extname(fullPath).toLowerCase()] || 'application/octet-stream'
  )
  setHeader(event, 'Content-Length', stat.size)
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')

  return sendStream(event, createReadStream(fullPath))
})
