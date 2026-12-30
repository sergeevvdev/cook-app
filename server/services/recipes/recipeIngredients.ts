import { eq } from 'drizzle-orm'
import type { RecipeIngredient } from '#shared/domain/ingredient/types'
import {
  MAX_RECIPE_INGREDIENTS,
  ingredientNameKey,
  normalizeIngredientName
} from '#shared/domain/ingredient/rules'
import { getDb, type RecipeTransaction } from './db'
import { RecipeError } from './response'
import { ingredients, ingredientUnits, recipeIngredients } from './schema'

export function readRecipeIngredients(raw: string): RecipeIngredient[] {
  const invalid = () => new RecipeError(400, 'Некорректный список ингредиентов')
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw invalid()
  }

  if (!Array.isArray(value) || value.length > MAX_RECIPE_INGREDIENTS) throw invalid()

  const units = new Set(
    getDb()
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
  tx: RecipeTransaction,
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
  return getDb()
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
