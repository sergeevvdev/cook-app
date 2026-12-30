'use client'

import { createContext, useContext } from 'react'
import type { RecipeCategory } from './recipe-types'

export const CookbookContext = createContext<{
  categories: RecipeCategory[]
  ingredientNames: string[]
  units: string[]
  selectSurpriseIngredient: (ingredient: string) => void
} | null>(null)

export function useCookbook() {
  const value = useContext(CookbookContext)
  if (!value) throw new Error('Recipe form must be rendered inside the cookbook')
  return value
}
