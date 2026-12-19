import { eq } from 'drizzle-orm'
import type { RecipeIngredient } from '#shared/types/ingredients'

export function readRecipeIngredients(raw: string): RecipeIngredient[] {
  const invalid = () =>
    createError({ statusCode: 400, statusMessage: 'Некорректный список ингредиентов' })
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw invalid()
  }

  if (!Array.isArray(value) || value.length > MAX_RECIPE_INGREDIENTS) throw invalid()

  const units = new Set(
    db
      .select()
      .from(ingredientUnits)
      .all()
      .map(({ name }) => name)
  )
  const result: RecipeIngredient[] = []
  for (const row of value) {
    if (
      !row ||
      typeof row.name !== 'string' ||
      typeof row.amount !== 'string' ||
      typeof row.unit !== 'string'
    ) {
      throw invalid()
    }
    const name = normalizeIngredientName(row.name)
    const amount = row.amount.trim()
    const unit = row.unit.trim()

    if (!name && !amount && !unit) continue
    if (!name || name.length > 120 || amount.length > 40 || (unit && !units.has(unit)))
      throw invalid()
    result.push({ name, amount, unit })
  }
  return result
}

export function replaceRecipeIngredients(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  recipeId: string,
  rows: RecipeIngredient[]
) {
  tx.delete(recipeIngredients).where(eq(recipeIngredients.recipeId, recipeId)).run()
  rows.forEach(({ name, amount, unit }, position) => {
    const nameKey = ingredientNameKey(name)
    tx.insert(ingredients).values({ name, nameKey }).onConflictDoNothing().run()
    const ingredient = tx
      .select({ id: ingredients.id })
      .from(ingredients)
      .where(eq(ingredients.nameKey, nameKey))
      .get()!
    tx.insert(recipeIngredients)
      .values({
        recipeId,
        position,
        ingredientId: ingredient.id,
        amount,
        unit: unit || null
      })
      .run()
  })
}

export function getRecipeIngredients(recipeId: string): RecipeIngredient[] {
  return db
    .select({
      name: ingredients.name,
      amount: recipeIngredients.amount,
      unit: recipeIngredients.unit
    })
    .from(recipeIngredients)
    .innerJoin(ingredients, eq(ingredients.id, recipeIngredients.ingredientId))
    .where(eq(recipeIngredients.recipeId, recipeId))
    .orderBy(recipeIngredients.position)
    .all()
    .map((row) => ({ ...row, unit: row.unit ?? '' }))
}
