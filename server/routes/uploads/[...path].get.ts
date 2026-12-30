import { open, realpath } from 'node:fs/promises'
import path from 'node:path'
import { imageMime, uploadsPath } from '../../services/recipes/uploads'

export default defineEventHandler(async (event) => {
  const requestedPath = getRouterParam(event, 'path')
  const parts =
    requestedPath?.split('/').map((part) => {
      try {
        return decodeURIComponent(part)
      } catch {
        return ''
      }
    }) ?? []
  if (!parts.length) return new Response(null, { status: 404 })
  if (parts.some((part) => !part || part === '.' || part === '..' || /[\\/\0]/.test(part))) {
    return new Response(null, { status: 404 })
  }

  try {
    const base = await realpath(uploadsPath)
    const file = await realpath(path.join(base, ...parts))
    if (!file.startsWith(base + path.sep)) return new Response(null, { status: 404 })
    const handle = await open(file, 'r')
    try {
      const stat = await handle.stat()
      if (!stat.isFile()) {
        await handle.close()
        return new Response(null, { status: 404 })
      }

      return new Response(
        handle.readableWebStream({ autoClose: true }) as unknown as ReadableStream,
        {
          headers: {
            'Content-Type':
              imageMime[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
            'Content-Length': String(stat.size),
            'Cache-Control': 'public, max-age=31536000, immutable',
            'Content-Security-Policy': "default-src 'none'; sandbox",
            'X-Content-Type-Options': 'nosniff'
          }
        }
      )
    } catch (error) {
      await handle.close()
      throw error
    }
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes((error as NodeJS.ErrnoException).code ?? '')) {
      return new Response(null, { status: 404 })
    }
    throw error
  }
})
