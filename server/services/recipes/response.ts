import { readFormData, type H3Event } from 'h3'

export class RecipeError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message)
  }
}

export async function readRecipeForm(event: H3Event) {
  try {
    return await readFormData(event)
  } catch {
    throw new RecipeError(400, 'Нет данных')
  }
}

export async function recipeResponse<T>(action: () => T | Promise<T>) {
  try {
    return await action()
  } catch (error) {
    if (error instanceof RecipeError) {
      return Response.json({ statusMessage: error.message }, { status: error.status })
    }
    throw error
  }
}
