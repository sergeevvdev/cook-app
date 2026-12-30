import { deleteRecipe, getRecipe, saveRecipe } from '../../../../server/recipes'
import { readForm, RecipeError, recipeResponse } from '../../../../server/response'

type Context = { params: Promise<{ id: string }> }

export function GET(_request: Request, { params }: Context) {
  return recipeResponse(async () => {
    const recipe = getRecipe((await params).id)
    if (!recipe) throw new RecipeError(404, 'Не найдено')
    return recipe
  })
}

export function PUT(request: Request, { params }: Context) {
  return recipeResponse(async () => {
    await saveRecipe(await readForm(request), (await params).id)
    return { ok: true }
  })
}

export function DELETE(_request: Request, { params }: Context) {
  return recipeResponse(async () => deleteRecipe((await params).id))
}
