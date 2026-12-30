import { listRecipes, saveRecipe } from '../../../server/recipes'
import { readForm, recipeResponse } from '../../../server/response'

export function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  return recipeResponse(() =>
    listRecipes(searchParams.get('category'), searchParams.get('ingredient'))
  )
}

export function POST(request: Request) {
  return recipeResponse(async () => saveRecipe(await readForm(request)))
}
