import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  if (!parts) throw createError({ statusCode: 400, statusMessage: 'Нет данных' })

  let title = ''
  let description = ''
  const categories: string[] = []
  const rawIngredients = parts.find((part) => part.name === 'ingredients')
  const ingredientRows =
    rawIngredients && readRecipeIngredients(rawIngredients.data.toString('utf-8'))
  let imageBuffer: Buffer | null = null
  let imageExt = ''

  for (const part of parts) {
    if (part.name === 'title') title = part.data.toString('utf-8').trim()
    else if (part.name === 'description') description = part.data.toString('utf-8').trim()
    else if (part.name === 'categories' || part.name === 'tags')
      categories.push(part.data.toString('utf-8'))
    else if (part.name === 'image' && part.filename) {
      imageBuffer = part.data
      imageExt = extname(part.filename).toLowerCase()
    }
  }

  if (!title) throw createError({ statusCode: 400, statusMessage: 'Название обязательно' })
  if (!description) throw createError({ statusCode: 400, statusMessage: 'Описание обязательно' })
  if (categories.length === 0)
    throw createError({ statusCode: 400, statusMessage: 'Выберите хотя бы одну категорию' })

  let imagePath: string | null = null
  if (imageBuffer) {
    const filename = `${randomUUID()}${imageExt}`
    await writeFile(join(getUploadsPath(), filename), imageBuffer)
    imagePath = `/uploads/${filename}`
  }

  const now = new Date()
  const id = randomUUID()
  db.transaction((tx) => {
    tx.insert(recipes)
      .values({
        id,
        title,
        description,
        categories,
        imagePath,
        createdAt: now,
        updatedAt: now
      })
      .run()
    if (ingredientRows) replaceRecipeIngredients(tx, id, ingredientRows)
  })

  return { id }
})
