import { requestJson } from '@/shared/api/request-json'
import type { RecipeDraft } from './types'

export async function saveRecipe(draft: RecipeDraft, recipeId?: string) {
  const form = new FormData()
  form.set('title', draft.title.trim())
  form.set('description', draft.description.trim())
  form.set('category', draft.category)
  form.set('ingredients', JSON.stringify(draft.ingredients))
  if (draft.categoryIcon !== undefined) form.set('categoryIcon', draft.categoryIcon)
  if (draft.photo) form.set('image', draft.photo)
  if (draft.removeImage) form.set('removeImage', 'true')

  const url = recipeId ? `/api/recipes/${encodeURIComponent(recipeId)}` : '/api/recipes'
  const result = await requestJson<{ id: string }>(
    url,
    { method: recipeId ? 'PUT' : 'POST', body: form },
    'Не удалось сохранить рецепт'
  )
  return recipeId ?? result.id
}
