import type { RecipeIngredient } from '#shared/domain/ingredient/types'
import type { RecipeCategory } from '#shared/domain/recipe/types'

export interface RecipeEditorCatalogs {
  categories: RecipeCategory[]
  ingredientNames: string[]
  units: string[]
}

export interface RecipeDraft {
  title: string
  description: string
  category: string
  categoryIcon?: string
  ingredients: RecipeIngredient[]
  photo: File | null
  removeImage: boolean
}
