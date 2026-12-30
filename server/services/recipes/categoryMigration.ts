import type Database from 'better-sqlite3'
import { categoryNameKey, normalizeCategoryName } from '#shared/domain/recipe/categories'

const legacyLabels = new Map([
  ['breakfast', 'Завтрак'],
  ['lunch', 'Обед'],
  ['dinner', 'Ужин']
])

export function migrateRecipeCategories(sqlite: Database.Database) {
  const columns = sqlite.pragma('table_info(recipes)') as { name: string }[]
  if (columns.some(({ name }) => name === 'category_id')) return

  const source = columns.some(({ name }) => name === 'categories') ? 'categories' : 'tags'
  sqlite.exec('ALTER TABLE recipes ADD COLUMN category_id INTEGER REFERENCES categories(id)')

  const insert = sqlite.prepare('INSERT OR IGNORE INTO categories (name, name_key) VALUES (?, ?)')
  const lookup = sqlite.prepare('SELECT id FROM categories WHERE name_key = ?')
  const assign = sqlite.prepare('UPDATE recipes SET category_id = ? WHERE id = ?')
  const rows = sqlite.prepare(`SELECT id, ${source} AS legacy FROM recipes`).all() as {
    id: string
    legacy: string
  }[]
  for (const row of rows) {
    const values = JSON.parse(row.legacy) as unknown
    if (!Array.isArray(values)) continue

    for (const [position, value] of values.entries()) {
      if (typeof value !== 'string') continue
      const name = normalizeCategoryName(legacyLabels.get(value) ?? value)
      if (!name) continue

      const key = categoryNameKey(name)
      insert.run(name, key)
      if (position === 0) {
        const category = lookup.get(key) as { id: number }
        assign.run(category.id, row.id)
      }
    }
  }

  sqlite.exec(`ALTER TABLE recipes DROP COLUMN ${source}`)
}
