import { saveRecipe } from '../../services/recipes/recipes'
import { readRecipeForm, recipeResponse } from '../../services/recipes/response'

export default defineEventHandler((event) =>
  recipeResponse(async () => {
    await saveRecipe(await readRecipeForm(event), getRouterParam(event, 'id', { decode: true }))
    return { ok: true }
  })
)
