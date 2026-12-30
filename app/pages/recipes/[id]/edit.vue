<script setup lang="ts">
import type { RecipeDetails } from '#shared/domain/recipe/types'
import RecipeEditorPage from '~/application/RecipeEditorPage.vue'

const route = useRoute()
const { data: recipe, error } = await useFetch<RecipeDetails>(
  () => `/api/recipes/${encodeURIComponent(String(route.params.id))}`
)
</script>

<template>
  <RecipeEditorPage v-if="recipe" :key="recipe.id" :recipe="recipe" />
  <main v-else-if="error" class="text-muted mx-auto max-w-3xl px-4 py-16 text-center">
    <p class="text-lg">Рецепт не найден</p>
    <UButton to="/" class="mt-4">На главную</UButton>
  </main>
</template>
