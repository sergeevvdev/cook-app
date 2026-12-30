import 'server-only'

import { cache } from 'react'
import { ingredientCatalog, listCategories } from '@/server/recipes'
import type { RecipeEditorCatalogs } from '@/widgets/recipe-editor'

export const getRecipeEditorCatalogs = cache((): RecipeEditorCatalogs => {
  const { names, units } = ingredientCatalog()
  return { categories: listCategories(), ingredientNames: names, units }
})
