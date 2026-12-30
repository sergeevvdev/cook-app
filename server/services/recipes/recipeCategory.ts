import { eq, getTableColumns } from 'drizzle-orm'
import {
  CATEGORY_ICONS,
  categoryNameKey,
  normalizeCategoryName
} from '#shared/domain/recipe/categories'
import { getDb, type RecipeTransaction } from './db'
import { RecipeError } from './response'
import { categories, recipes } from './schema'

export const categoryFields = {
  id: categories.id,
  name: categories.name,
  emoji: categories.emoji,
  icon: categories.icon
}

export function selectRecipesWithCategory() {
  return getDb()
    .select({ ...getTableColumns(recipes), category: categoryFields })
    .from(recipes)
    .leftJoin(categories, eq(recipes.categoryId, categories.id))
}

const emojiPattern = new RegExp('^\\p{RGI_Emoji}$', 'v')

export function readRecipeCategory(form: FormData) {
  const field = form.get('category')
  if (typeof field !== 'string') return undefined

  const name = normalizeCategoryName(field)
  const emojiField = form.get('categoryEmoji')
  const emoji = typeof emojiField === 'string' ? emojiField.trim() || null : null
  const iconField = form.get('categoryIcon')
  const icon = typeof iconField === 'string' ? iconField.trim() || null : undefined
  if (!name) return null
  if (icon && !CATEGORY_ICONS.some((option) => option.icon === icon)) {
    throw new RecipeError(400, 'Выберите иконку из списка')
  }
  if (name.length > 80) throw new RecipeError(400, 'Название категории слишком длинное')
  if (emoji && (emoji.length > 32 || !emojiPattern.test(emoji))) {
    throw new RecipeError(400, 'Введите один эмодзи для категории')
  }
  return { name, emoji, icon }
}

export function resolveRecipeCategory(
  tx: RecipeTransaction,
  category: NonNullable<ReturnType<typeof readRecipeCategory>> | null
) {
  if (!category) return null
  const nameKey = categoryNameKey(category.name)
  const { icon, emoji, name } = category
  const insert = tx
    .insert(categories)
    .values({ name, nameKey, icon, emoji: icon === undefined ? emoji : null })
  if (icon === undefined) insert.onConflictDoNothing().run()
  else insert.onConflictDoUpdate({ target: categories.nameKey, set: { icon, emoji: null } }).run()
  const stored = tx
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.nameKey, nameKey))
    .get()!
  return stored.id
}
