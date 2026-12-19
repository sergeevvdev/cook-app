import { and, desc, eq, exists } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const { category, ingredient } = getQuery(event)
  const selection = selectRecipesWithCategory().orderBy(desc(recipes.createdAt))
  if (typeof ingredient === 'string' && ingredientNameKey(ingredient)) {
    const matchingIngredients = db
      .select({ id: recipeIngredients.ingredientId })
      .from(recipeIngredients)
      .innerJoin(ingredients, eq(recipeIngredients.ingredientId, ingredients.id))
      .where(
        and(
          eq(ingredients.nameKey, ingredientNameKey(ingredient)),
          eq(recipeIngredients.recipeId, recipes.id)
        )
      )
    return selection.where(exists(matchingIngredients)).all()
  }
  if (typeof category === 'string' && category) {
    return selection.where(eq(recipes.categoryId, Number(category) || 0)).all()
  }
  return selection.all()
})
