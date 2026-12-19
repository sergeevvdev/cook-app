import { eq } from 'drizzle-orm'
import { unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, basename } from 'node:path'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400 })

  const existing = db.select().from(recipes).where(eq(recipes.id, id)).get()
  if (!existing) throw createError({ statusCode: 404 })

  if (existing.imagePath) {
    const filePath = join(getUploadsPath(), basename(existing.imagePath))
    if (existsSync(filePath)) await unlink(filePath).catch(() => {})
  }

  db.delete(recipes).where(eq(recipes.id, id)).run()
  return { ok: true }
})
