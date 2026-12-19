<script setup lang="ts">
const activeTag = ref<string>('breakfast')

const { data: recipes, pending, refresh } = await useRecipes()

function selectTag(value: string) {
  activeTag.value = value
}
</script>

<template>
  <!--  <div class="min-h-screen bg-default light text-highlighted">-->
  <!--    <header class="sticky top-0 z-20 bg-default/90 backdrop-blur border-b border-default">-->
  <!--      <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">-->
  <!--        <span class="text-xl font-semibold">Рецепты</span>-->
  <!--        <nav class="flex gap-2">-->
  <!--          <UButton-->
  <!--              v-for="tag in TAGS"-->
  <!--              :key="tag.value"-->
  <!--              :variant="activeTag === tag.value ? 'solid' : 'soft'"-->
  <!--              :color="activeTag === tag.value ? 'primary' : 'neutral'"-->
  <!--              @click="selectTag(tag.value)"-->
  <!--          >-->
  <!--            {{ tag.label }}-->
  <!--          </UButton>-->
  <!--        </nav>-->
  <!--      </div>-->
  <!--    </header>-->

  <main class="mx-auto max-w-6xl px-4 py-6">
    <div v-if="pending" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <USkeleton v-for="i in 6" :key="i" class="h-72 rounded-xl" />
    </div>

    <div v-else-if="!recipes || recipes.length === 0" class="text-muted py-16 text-center">
      <UIcon name="i-lucide-chef-hat" class="mx-auto mb-4 h-16 w-16 opacity-50" />
      <p class="text-lg">Пока нет рецептов в этой категории</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RecipeCard v-for="r in recipes" :key="r.id" :recipe="r" @refresh="refresh" />
    </div>
  </main>

  <!--    </div>-->
</template>
