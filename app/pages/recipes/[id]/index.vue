<script setup lang="ts">
import type { RecipeDetails as RecipeDetailsData } from '#shared/domain/recipe/types'
import { refreshRecipeData } from '~/application/useRecipeCatalogs'
import { FavoriteButton } from '~/widgets/recipe-favorite'
import { RecipeDetails } from '~/widgets/recipe-details'

const route = useRoute()
const {
  data: recipe,
  error,
  refresh
} = await useFetch<RecipeDetailsData>(
  () => `/api/recipes/${encodeURIComponent(String(route.params.id))}`
)

async function onFavoriteChanged() {
  await Promise.all([refresh(), refreshNuxtData('recipes')])
}

async function onDeleted() {
  await refreshRecipeData()
  await navigateTo('/')
}
</script>

<template>
  <RecipeDetails v-if="recipe" :recipe="recipe" @deleted="onDeleted">
    <template #favorite>
      <FavoriteButton
        :key="recipe.id"
        :recipe-id="recipe.id"
        :favorite="recipe.favorite"
        @changed="onFavoriteChanged"
      />
    </template>
  </RecipeDetails>
  <main v-else-if="error" class="text-muted mx-auto max-w-3xl px-4 py-16 text-center">
    <UIcon name="i-lucide-circle-alert" class="mx-auto mb-4 h-16 w-16" />
    <p class="text-lg">Рецепт не найден</p>
    <UButton to="/" class="mt-4">На главную</UButton>
  </main>
</template>
