import { saveRecipe } from '../../services/recipes/recipes'
import { readRecipeForm, recipeResponse } from '../../services/recipes/response'

export default defineEventHandler((event) =>
  recipeResponse(async () => saveRecipe(await readRecipeForm(event)))
)
