<script setup lang="ts">
const route = useRoute()
const { data, pending, refresh } = await useRecipes()

const selectedCategory = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : undefined
)
const recipes = computed(() =>
  (data.value ?? []).filter(
    (recipe) => !selectedCategory.value || String(recipe.category?.id) === selectedCategory.value
  )
)
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-6">
    <div v-if="pending" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <USkeleton v-for="i in 6" :key="i" class="h-72 rounded-xl" />
    </div>

    <div v-else-if="recipes.length === 0" class="text-muted py-16 text-center">
      <UIcon name="i-lucide-chef-hat" class="mx-auto mb-4 h-16 w-16 opacity-50" />
      <p class="text-lg">
        {{ selectedCategory ? 'Пока нет рецептов в этой категории' : 'Пока нет рецептов' }}
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RecipeCard v-for="r in recipes" :key="r.id" :recipe="r" @refresh="refresh" />
    </div>
  </main>
</template>
