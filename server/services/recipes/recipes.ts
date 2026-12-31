import { randomUUID } from 'node:crypto'
import { and, desc, eq, exists } from 'drizzle-orm'
import { ingredientNameKey } from '#shared/domain/ingredient/rules'
import { getDb } from './db'
import {
  categoryFields,
  readRecipeCategory,
  resolveRecipeCategory,
  selectRecipesWithCategory
} from './recipeCategory'
import {
  getRecipeIngredients,
  readRecipeIngredients,
  replaceRecipeIngredients
} from './recipeIngredients'
import { readTextField, RecipeError } from './response'
import { categories, ingredients, ingredientUnits, recipeIngredients, recipes } from './schema'
import { removePhoto, savePhoto } from './uploads'

export function listRecipes(category?: string | null, ingredient?: string | null) {
  const db = getDb()
  const selection = selectRecipesWithCategory().orderBy(desc(recipes.createdAt))
  const ingredientKey = ingredient && ingredientNameKey(ingredient)
  if (ingredientKey) {
    const matches = db
      .select({ id: recipeIngredients.ingredientId })
      .from(recipeIngredients)
      .innerJoin(ingredients, eq(recipeIngredients.ingredientId, ingredients.id))
      .where(
        and(eq(ingredients.nameKey, ingredientKey), eq(recipeIngredients.recipeId, recipes.id))
      )
    return selection.where(exists(matches)).all()
  }
  if (category) return selection.where(eq(recipes.categoryId, Number(category) || 0)).all()
  return selection.all()
}

export function getRecipe(id: string) {
  const recipe = selectRecipesWithCategory().where(eq(recipes.id, id)).get()
  return recipe ? { ...recipe, ingredients: getRecipeIngredients(id) } : undefined
}

export function listCategories() {
  return getDb()
    .select(categoryFields)
    .from(categories)
    .all()
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export function ingredientCatalog() {
  const db = getDb()
  return {
    names: db
      .select({ name: ingredients.name })
      .from(ingredients)
      .all()
      .map(({ name }) => name)
      .sort((a, b) => a.localeCompare(b, 'ru')),
    units: db
      .select()
      .from(ingredientUnits)
      .all()
      .map(({ name }) => name)
  }
}

async function removeUnusedPhoto(imagePath: string | null) {
  if (!imagePath) return
  const reference = getDb()
    .select({ id: recipes.id })
    .from(recipes)
    .where(eq(recipes.imagePath, imagePath))
    .get()
  if (!reference) await removePhoto(imagePath)
}

export async function saveRecipe(form: FormData, recipeId?: string) {
  const db = getDb()
  const id = recipeId ?? randomUUID()
  const category = readRecipeCategory(form)
  const rawRows = readTextField(form, 'ingredients')
  const titleField = readTextField(form, 'title')
  const descriptionField = readTextField(form, 'description')
  const removeImageField = readTextField(form, 'removeImage')
  if (removeImageField !== undefined && !['true', 'false'].includes(removeImageField)) {
    throw new RecipeError(400, 'Некорректное значение удаления фотографии')
  }
  const removeImage = removeImageField === 'true'
  const file = form.get('image')
  if (file !== null && !(file instanceof File))
    throw new RecipeError(400, 'Ожидается файл фотографии')
  const newPath = file && (file.name || file.size) ? await savePhoto(file) : null

  let replacedPath: string | null
  try {
    // Read the previous record inside the write transaction, after awaiting the upload.
    replacedPath = db.transaction(
      (tx) => {
        const current = recipeId
          ? tx.select().from(recipes).where(eq(recipes.id, id)).get()
          : undefined
        if (recipeId && !current) throw new RecipeError(404, 'Не найдено')
        const title = titleField ?? current?.title
        const description = descriptionField ?? current?.description
        if (!title) throw new RecipeError(400, 'Название обязательно')
        if (!description) throw new RecipeError(400, 'Описание обязательно')

        const rows =
          rawRows === undefined
            ? undefined
            : readRecipeIngredients(rawRows, current ? getRecipeIngredients(id) : [])
        const imagePath = newPath ?? (removeImage ? null : (current?.imagePath ?? null))
        const categoryId =
          category === undefined
            ? (current?.categoryId ?? null)
            : resolveRecipeCategory(tx, category)
        const updatedAt = new Date()
        const fields = { title, description, imagePath, categoryId, updatedAt }
        if (current) tx.update(recipes).set(fields).where(eq(recipes.id, id)).run()
        else
          tx.insert(recipes)
            .values({ id, ...fields, createdAt: updatedAt })
            .run()
        if (rows) replaceRecipeIngredients(tx, id, rows)
        return current?.imagePath && current.imagePath !== imagePath ? current.imagePath : null
      },
      { behavior: 'immediate' }
    )
  } catch (error) {
    await removePhoto(newPath)
    throw error
  }

  await removeUnusedPhoto(replacedPath)
  return { id }
}

export function setRecipeFavorite(id: string, favorite: boolean) {
  const result = getDb()
    .update(recipes)
    .set({ favorite })
    .where(eq(recipes.id, id))
    .returning({ favorite: recipes.favorite })
    .get()
  if (!result) throw new RecipeError(404, 'Не найдено')
  return result
}

export async function deleteRecipe(id: string) {
  const deleted = getDb()
    .delete(recipes)
    .where(eq(recipes.id, id))
    .returning({ imagePath: recipes.imagePath })
    .get()
  if (!deleted) throw new RecipeError(404, 'Не найдено')
  await removeUnusedPhoto(deleted.imagePath)
  return { ok: true }
}
