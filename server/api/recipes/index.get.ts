import { desc, eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const category = getQuery(event).category
  const selection = selectRecipesWithCategory().orderBy(desc(recipes.createdAt))
  if (typeof category === 'string' && category) {
    return selection.where(eq(recipes.categoryId, Number(category) || 0)).all()
  }
  return selection.all()
})
