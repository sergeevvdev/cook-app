import { eq, getTableColumns } from 'drizzle-orm'

export const categoryFields = {
  id: categories.id,
  name: categories.name,
  emoji: categories.emoji,
  icon: categories.icon
}

export function selectRecipesWithCategory() {
  return db
    .select({ ...getTableColumns(recipes), category: categoryFields })
    .from(recipes)
    .leftJoin(categories, eq(recipes.categoryId, categories.id))
}

const emojiPattern = new RegExp('^\\p{RGI_Emoji}$', 'v')

export function readRecipeCategory(parts: { name?: string; data: Buffer }[]) {
  const field = parts.find((part) => part.name === 'category')
  if (!field) return undefined

  const name = normalizeCategoryName(field.data.toString('utf-8'))
  const emoji =
    parts
      .find((part) => part.name === 'categoryEmoji')
      ?.data.toString('utf-8')
      .trim() || null
  const iconField = parts.find((part) => part.name === 'categoryIcon')
  const icon = iconField ? iconField.data.toString('utf-8').trim() || null : undefined
  if (!name) return null
  if (icon && !CATEGORY_ICONS.some((option) => option.icon === icon)) {
    throw createError({ statusCode: 400, statusMessage: 'Выберите иконку из списка' })
  }
  if (name.length > 80)
    throw createError({ statusCode: 400, statusMessage: 'Название категории слишком длинное' })
  if (emoji && (emoji.length > 32 || !emojiPattern.test(emoji))) {
    throw createError({ statusCode: 400, statusMessage: 'Введите один эмодзи для категории' })
  }
  return { name, emoji, icon }
}

export function resolveRecipeCategory(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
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
