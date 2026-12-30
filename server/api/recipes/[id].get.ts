import { getRecipe } from '../../services/recipes/recipes'
import { RecipeError, recipeResponse } from '../../services/recipes/response'

export default defineEventHandler((event) =>
  recipeResponse(() => {
    const recipe = getRecipe(getRouterParam(event, 'id', { decode: true }) ?? '')
    if (!recipe) throw new RecipeError(404, 'Не найдено')
    return recipe
  })
)
