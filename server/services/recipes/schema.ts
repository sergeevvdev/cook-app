import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core'

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  nameKey: text('name_key').notNull().unique(),
  emoji: text('emoji'),
  icon: text('icon')
})

export const recipes = sqliteTable('recipes', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  imagePath: text('image_path'),
  favorite: integer('favorite', { mode: 'boolean' }).notNull().default(false),
  categoryId: integer('category_id').references(() => categories.id),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
})

export const ingredients = sqliteTable('ingredients', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  nameKey: text('name_key').notNull().unique()
})

export const ingredientUnits = sqliteTable('ingredient_units', {
  name: text('name').primaryKey()
})

export const recipeIngredients = sqliteTable(
  'recipe_ingredients',
  {
    recipeId: text('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id),
    amount: text('amount').notNull(),
    unit: text('unit').references(() => ingredientUnits.name)
  },
  (table) => [primaryKey({ columns: [table.recipeId, table.position] })]
)
