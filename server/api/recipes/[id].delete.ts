import { deleteRecipe } from '../../services/recipes/recipes'
import { recipeResponse } from '../../services/recipes/response'

export default defineEventHandler((event) =>
  recipeResponse(() => deleteRecipe(getRouterParam(event, 'id', { decode: true }) ?? ''))
)
