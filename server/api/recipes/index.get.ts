import { desc } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const requestedCategory = query.category ?? query.tag
  const category = typeof requestedCategory === 'string' ? requestedCategory : null

  let rows = db.select().from(recipes).orderBy(desc(recipes.createdAt)).all()
  if (category) rows = rows.filter((r) => r.categories.includes(category))
  return rows
})
