import { setRecipeFavorite } from '../../../services/recipes/recipes'
import { RecipeError, recipeResponse } from '../../../services/recipes/response'

export default defineEventHandler((event) =>
  recipeResponse(async () => {
    const body = await readBody<{ favorite?: unknown } | null>(event)
    if (typeof body?.favorite !== 'boolean')
      throw new RecipeError(400, 'Некорректное значение избранного')
    return setRecipeFavorite(getRouterParam(event, 'id', { decode: true }) ?? '', body.favorite)
  })
)
