<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const open = ref(true)
const drawerOpen = ref(false)

const route = useRoute()
const { data: recipes, refresh } = await useRecipes()

async function onRecipeCreated() {
  drawerOpen.value = false
  await refresh()
}

const items = computed<NavigationMenuItem[]>(() => {
  const categories = [...new Set(recipes.value?.flatMap((recipe) => recipe.categories))]
  const labelFor = (category: string) => CATEGORY_LABELS[category] ?? category
  categories.sort((a, b) => labelFor(a).localeCompare(labelFor(b), 'ru'))

  return [
    {
      label: 'Все рецепты',
      icon: 'i-lucide-book-open',
      to: '/',
      active: route.path === '/' && !route.query.category
    },
    ...categories.map((category) => ({
      label: labelFor(category),
      icon: 'i-lucide-folder',
      to: { path: '/', query: { category } },
      active: route.path === '/' && route.query.category === category
    }))
  ]
})
</script>

<template>
  <UApp>
    <div class="flex flex-1">
      <USidebar
        v-model:open="open"
        collapsible="icon"
        :style="{ '--sidebar-width': '20rem' }"
        variant="floating"
      >
        <UNavigationMenu
          :items="items"
          orientation="vertical"
          :ui="{ link: 'p-1.5 overflow-hidden' }"
        />
      </USidebar>

      <div class="flex flex-1 flex-col">
        <div class="border-default flex h-(--ui-header-height) shrink-0 items-center border-b px-4">
          <UButton
            icon="i-lucide-panel-left"
            color="neutral"
            variant="ghost"
            aria-label="Toggle sidebar"
            @click="open = !open"
          />
        </div>

        <div class="flex-1 p-4">
          <NuxtPage />
        </div>

        <UDrawer v-model:open="drawerOpen">
          <UButton
            icon="i-lucide-plus"
            size="xl"
            color="primary"
            class="fixed right-6 bottom-6 z-30 rounded-full shadow-lg"
          />

          <template #content>
            <RecipeNewForm @cancel="drawerOpen = false" @success="onRecipeCreated" />
          </template>
        </UDrawer>
      </div>
    </div>
  </UApp>
</template>
