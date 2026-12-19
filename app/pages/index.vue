<script setup lang="ts">
const route = useRoute()
const { data, pending, refresh } = await useRecipes()

const selectedCategory = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : undefined
)
const ingredient = computed(() =>
  typeof route.query.ingredient === 'string' ? route.query.ingredient : undefined
)
const {
  data: search,
  status: searchStatus,
  error: searchError
} = await useAsyncData(
  'recipe-ingredient-search',
  async (_app, { signal }) => {
    const selected = ingredient.value
    return {
      ingredient: selected,
      results: selected
        ? await $fetch('/api/recipes', { query: { ingredient: selected }, signal })
        : []
    }
  },
  { watch: [ingredient, data] }
)

const loading = computed(() =>
  ingredient.value ? searchStatus.value === 'pending' : pending.value
)
const recipes = computed(() => {
  if (ingredient.value) {
    return search.value?.ingredient === ingredient.value ? search.value.results : []
  }
  return (data.value ?? []).filter(
    (recipe) => !selectedCategory.value || String(recipe.category?.id) === selectedCategory.value
  )
})
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-6">
    <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <USkeleton v-for="i in 6" :key="i" class="h-72 rounded-xl" />
    </div>

    <p v-else-if="ingredient && searchError" class="text-error py-16 text-center" role="status">
      Не удалось загрузить результаты поиска
    </p>

    <div v-else-if="recipes.length === 0" class="text-muted py-16 text-center">
      <UIcon name="i-lucide-chef-hat" class="mx-auto mb-4 h-16 w-16 opacity-50" />
      <p class="text-lg">
        <template v-if="ingredient">Нет рецептов с ингредиентом «{{ ingredient }}»</template>
        <template v-else-if="selectedCategory">Пока нет рецептов в этой категории</template>
        <template v-else>Пока нет рецептов</template>
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RecipeCard v-for="r in recipes" :key="r.id" :recipe="r" @refresh="refresh" />
    </div>
  </main>
</template>
