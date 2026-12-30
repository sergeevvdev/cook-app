import { useLoveSurprise } from './useLoveSurprise'

export function useRecipeCatalogs() {
  const categories = useFetch('/api/category-catalog', { key: 'category-catalog' })
  const ingredients = useFetch('/api/ingredient-catalog', { key: 'ingredient-catalog' })
  const { availableNames } = useLoveSurprise()
  const catalogs = computed(() => ({
    categories: categories.data.value ?? [],
    ingredientNames: availableNames(ingredients.data.value?.names ?? []),
    units: ingredients.data.value?.units ?? []
  }))

  return { categories, ingredients, catalogs }
}

export function refreshRecipeData() {
  return refreshNuxtData(['recipes', 'ingredient-catalog', 'category-catalog'])
}
