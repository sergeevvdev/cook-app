import { eq } from 'drizzle-orm'
import { writeFile, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400 })

  const existing = db.select().from(recipes).where(eq(recipes.id, id)).get()
  if (!existing) throw createError({ statusCode: 404 })

  const parts = await readMultipartFormData(event)
  if (!parts) throw createError({ statusCode: 400 })

  let title = existing.title
  let description = existing.description
  let categories = existing.categories
  const newCategories: string[] = []
  let hasCategoriesField = false
  const rawIngredients = parts.find((part) => part.name === 'ingredients')
  const ingredientRows =
    rawIngredients && readRecipeIngredients(rawIngredients.data.toString('utf-8'))
  let imageBuffer: Buffer | null = null
  let imageExt = ''
  let removeImage = false

  for (const part of parts) {
    if (part.name === 'title') title = part.data.toString('utf-8').trim()
    else if (part.name === 'description') description = part.data.toString('utf-8').trim()
    else if (part.name === 'categories' || part.name === 'tags') {
      hasCategoriesField = true
      newCategories.push(part.data.toString('utf-8'))
    } else if (part.name === 'removeImage') {
      removeImage = part.data.toString() === 'true'
    } else if (part.name === 'image' && part.filename) {
      imageBuffer = part.data
      imageExt = extname(part.filename).toLowerCase()
    }
  }

  if (hasCategoriesField) categories = newCategories
  if (!title) throw createError({ statusCode: 400, statusMessage: 'Название обязательно' })
  if (!description) throw createError({ statusCode: 400, statusMessage: 'Описание обязательно' })
  if (categories.length === 0)
    throw createError({ statusCode: 400, statusMessage: 'Выберите хотя бы одну категорию' })

  let imagePath = existing.imagePath
  if (imageBuffer) {
    if (existing.imagePath) {
      const oldFile = join(getUploadsPath(), basename(existing.imagePath))
      if (existsSync(oldFile)) await unlink(oldFile).catch(() => {})
    }
    const filename = `${randomUUID()}${imageExt}`
    await writeFile(join(getUploadsPath(), filename), imageBuffer)
    imagePath = `/uploads/${filename}`
  } else if (removeImage && existing.imagePath) {
    const oldFile = join(getUploadsPath(), basename(existing.imagePath))
    if (existsSync(oldFile)) await unlink(oldFile).catch(() => {})
    imagePath = null
  }

  db.transaction((tx) => {
    tx.update(recipes)
      .set({
        title,
        description,
        categories,
        imagePath,
        updatedAt: new Date()
      })
      .where(eq(recipes.id, id))
      .run()
    if (ingredientRows) replaceRecipeIngredients(tx, id, ingredientRows)
  })

  return { ok: true }
})
