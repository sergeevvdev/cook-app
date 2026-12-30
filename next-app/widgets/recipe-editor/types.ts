import type { RecipeIngredient } from '@/domain/ingredient/types'
import type { RecipeCategory, RecipeDetails } from '@/domain/recipe/types'

export interface RecipeEditorCatalogs {
  categories: RecipeCategory[]
  ingredientNames: string[]
  units: string[]
}

export interface RecipeEditorProps {
  recipe?: RecipeDetails
  catalogs: RecipeEditorCatalogs
  onSaved: (id: string) => void
  onCancel: () => void
  onSaving?: (saving: boolean) => void
  onIngredientSelected?: (ingredient: string) => void
}

export type IngredientRow = RecipeIngredient & { id: number; customAmount: boolean }

export interface RecipeDraft {
  title: string
  description: string
  category: string
  categoryIcon?: string
  ingredients: RecipeIngredient[]
  photo: File | null
  removeImage: boolean
}
