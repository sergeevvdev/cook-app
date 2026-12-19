export const useRecipes = (category?: Ref<string> | string) => {
  // const value = isRef(category) ? category : ref(category)

  return useFetch('/api/recipes', {
    // key: `recipes-${value.value}`, // ключ формируется здесь один раз
    // query: { tag: value }
    // при необходимости можно добавить transform, pick и т.д.
  })
}
