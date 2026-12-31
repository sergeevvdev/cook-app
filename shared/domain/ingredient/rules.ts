export const MAX_INGREDIENT_AMOUNT_LENGTH = 40
export const MAX_RECIPE_INGREDIENTS = 15
export const INGREDIENT_UNITS = [
  'шт.',
  'г',
  'кг',
  'мл',
  'л',
  'ч. л.',
  'ст. л.',
  'стакан',
  'щепотка'
]

export function normalizeIngredientName(name: string) {
  return name.trim().replace(/\s+/g, ' ')
}

export function ingredientNameKey(name: string) {
  return normalizeIngredientName(name).normalize('NFC').toLocaleLowerCase('ru')
}

export const LOVE_INGREDIENT_KEY = 'любовь'
