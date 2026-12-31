<script setup lang="ts">
import type { RecipeSummary } from '#shared/domain/recipe/types'
import RecipeCard from './RecipeCard.vue'

defineProps<{
  recipes: RecipeSummary[]
  loading: boolean
  error: boolean
  ingredient?: string
  selectedCategory?: string
  favoritesOnly?: boolean
}>()
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-6">
    <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <USkeleton v-for="i in 6" :key="i" class="h-72 rounded-xl" />
    </div>

    <p v-else-if="error" class="text-error py-16 text-center" role="status">
      {{ ingredient ? 'Не удалось загрузить результаты поиска' : 'Не удалось загрузить рецепты' }}
    </p>

    <div v-else-if="recipes.length === 0" class="text-muted py-16 text-center">
      <UIcon name="i-lucide-chef-hat" class="mx-auto mb-4 h-16 w-16 opacity-50" />
      <p class="text-lg">
        <template v-if="ingredient">Нет рецептов с ингредиентом «{{ ingredient }}»</template>
        <template v-else-if="favoritesOnly">Пока нет избранных рецептов</template>
        <template v-else-if="selectedCategory">Пока нет рецептов в этой категории</template>
        <template v-else>Пока нет рецептов</template>
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RecipeCard v-for="r in recipes" :key="r.id" :recipe="r">
        <template #favorite><slot name="favorite" :recipe="r" /></template>
      </RecipeCard>
    </div>
  </main>
</template>
