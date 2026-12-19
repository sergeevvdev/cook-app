import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const dbPath = process.env.DB_PATH || './data/app.db'
mkdirSync(dirname(dbPath), { recursive: true })

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite
  .transaction(() => {
    sqlite.exec(`
  CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image_path TEXT,
    categories TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )
`)

    const columns = sqlite.pragma('table_info(recipes)') as { name: string }[]
    if (columns.some(({ name }) => name === 'tags')) {
      sqlite.exec('ALTER TABLE recipes RENAME COLUMN tags TO categories')
    }
  })
  .immediate()

export const db = drizzle(sqlite)
