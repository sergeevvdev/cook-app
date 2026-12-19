import { eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400 })

  const recipe = selectRecipesWithCategory().where(eq(recipes.id, id)).get()
  if (!recipe) throw createError({ statusCode: 404, statusMessage: 'Не найдено' })
  return { ...recipe, ingredients: getRecipeIngredients(id) }
})
