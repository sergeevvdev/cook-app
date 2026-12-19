export default defineEventHandler(() => ({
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
}))
