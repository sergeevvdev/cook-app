import type { RecipeIngredient } from '../ingredient/types'

export interface RecipeCategory {
  id: number
  name: string
  icon: string | null
  emoji: string | null
}

export interface RecipeSummary {
  id: string
  title: string
  imagePath: string | null
  favorite: boolean
  category: RecipeCategory | null
}

export interface RecipeDetails extends RecipeSummary {
  description: string
  ingredients: RecipeIngredient[]
}
