<script setup lang="ts">
import { useRecipes } from '~/application/useRecipes'
import { RecipeList } from '~/widgets/recipe-list'
const route = useRoute()
const { data, pending, error } = await useRecipes()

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
  <RecipeList
    :recipes="recipes"
    :loading="loading"
    :error="Boolean(ingredient ? searchError : error)"
    :ingredient="ingredient"
    :selected-category="selectedCategory"
  />
</template>
