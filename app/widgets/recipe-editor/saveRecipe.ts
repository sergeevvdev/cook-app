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

  if (recipeId) {
    await $fetch(`/api/recipes/${encodeURIComponent(recipeId)}`, { method: 'PUT', body: form })
    return recipeId
  }

  return (await $fetch<{ id: string }>('/api/recipes', { method: 'POST', body: form })).id
}
