import { requestJson } from '@/shared/api/request-json'

export function deleteRecipe(id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/recipes/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    'Не удалось удалить рецепт'
  )
}
