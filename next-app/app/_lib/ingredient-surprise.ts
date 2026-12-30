'use client'

import { createContext, useContext } from 'react'
import { ingredientNameKey, LOVE_INGREDIENT_KEY } from '@/domain/ingredient/rules'

export const IngredientSurpriseContext = createContext<{
  available: boolean
  onIngredientSelected: (name: string) => void
} | null>(null)

export function useIngredientSurprise() {
  const context = useContext(IngredientSurpriseContext)
  if (!context) throw new Error('Recipe page must be rendered inside the cookbook')
  return context
}

export function availableIngredientNames(names: string[], surpriseAvailable: boolean) {
  return surpriseAvailable
    ? names
    : names.filter((name) => ingredientNameKey(name) !== LOVE_INGREDIENT_KEY)
}
