export const RECIPES_KEY = 'recipes'

export const useRecipes = () => useFetch('/api/recipes', { key: RECIPES_KEY })
