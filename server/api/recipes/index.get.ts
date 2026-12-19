import { desc } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const tag = typeof query.tag === 'string' ? query.tag : null

  let rows = db.select().from(recipes).orderBy(desc(recipes.createdAt)).all()
  if (tag) rows = rows.filter((r) => r.tags.includes(tag))
  return rows
})
