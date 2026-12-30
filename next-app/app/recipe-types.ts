import type { RecipeIngredient } from '../../shared/types/ingredients'

export interface RecipeCategory {
  id: number
  name: string
  icon: string | null
  emoji: string | null
}

export interface RecipeCardData {
  id: string
  title: string
  imagePath: string | null
  category: RecipeCategory | null
}

export interface RecipeDetails extends RecipeCardData {
  description: string
  ingredients: RecipeIngredient[]
}

export async function recipeRequest(url: string, init: RequestInit) {
  const response = await fetch(url, init)
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.statusMessage || 'Не удалось сохранить изменения')
  return data
}
