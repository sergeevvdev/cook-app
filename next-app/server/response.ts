export class RecipeError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message)
  }
}

export async function readForm(request: Request) {
  try {
    return await request.formData()
  } catch {
    throw new RecipeError(400, 'Нет данных')
  }
}

export async function recipeResponse(action: () => unknown) {
  try {
    return Response.json(await action())
  } catch (error) {
    if (error instanceof RecipeError) {
      return Response.json({ statusMessage: error.message }, { status: error.status })
    }
    throw error
  }
}
