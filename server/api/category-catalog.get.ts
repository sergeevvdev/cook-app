export default defineEventHandler(() =>
  db
    .select(categoryFields)
    .from(categories)
    .all()
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
)
