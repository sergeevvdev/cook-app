import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { INGREDIENT_UNITS, LOVE_INGREDIENT_KEY } from '#shared/domain/ingredient/rules'
import { migrateRecipeCategories } from './categoryMigration'

function openDatabase() {
  const dbPath = process.env.DB_PATH || './data/app.db'
  mkdirSync(dirname(dbPath), { recursive: true })

  const sqlite = new Database(dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite
    .transaction(() => {
      sqlite.exec(`
  CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL UNIQUE,
      emoji TEXT,
      icon TEXT
    );
  CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      image_path TEXT,
      favorite INTEGER NOT NULL DEFAULT 0,
      category_id INTEGER REFERENCES categories(id),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL UNIQUE
    );
  CREATE TABLE IF NOT EXISTS ingredient_units (
      name TEXT PRIMARY KEY
    );
  CREATE TABLE IF NOT EXISTS recipe_ingredients (
      recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
      amount TEXT NOT NULL,
      unit TEXT REFERENCES ingredient_units(name),
      PRIMARY KEY (recipe_id, position)
    );
  `)
      sqlite
        .prepare('INSERT OR IGNORE INTO ingredients (name, name_key) VALUES (?, ?)')
        .run(LOVE_INGREDIENT_KEY, LOVE_INGREDIENT_KEY)

      const insertUnit = sqlite.prepare('INSERT OR IGNORE INTO ingredient_units (name) VALUES (?)')
      for (const unit of INGREDIENT_UNITS) insertUnit.run(unit)

      const categoryColumns = sqlite.pragma('table_info(categories)') as { name: string }[]
      if (!categoryColumns.some(({ name }) => name === 'icon')) {
        sqlite.exec('ALTER TABLE categories ADD COLUMN icon TEXT')
      }

      migrateRecipeCategories(sqlite)
      const recipeColumns = sqlite.pragma('table_info(recipes)') as { name: string }[]
      if (!recipeColumns.some(({ name }) => name === 'favorite')) {
        sqlite.exec('ALTER TABLE recipes ADD COLUMN favorite INTEGER NOT NULL DEFAULT 0')
      }
    })
    .immediate()

  return drizzle(sqlite)
}

let database: ReturnType<typeof openDatabase> | undefined

export function getDb() {
  return (database ??= openDatabase())
}

export type RecipeTransaction = Parameters<
  Parameters<ReturnType<typeof getDb>['transaction']>[0]
>[0]
