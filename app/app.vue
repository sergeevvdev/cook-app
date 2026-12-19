<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const open = ref(true)
const drawerOpen = ref(false)
const holidayMode = useCookie<boolean>('cook-holiday-mode', {
  default: () => false,
  maxAge: 60 * 60 * 24 * 365
})

const route = useRoute()
const { data: recipes, refresh } = await useRecipes()

async function onRecipeCreated() {
  drawerOpen.value = false
  await refresh()
}

function closeMobileMenu() {
  // Match USidebar's lg breakpoint so the desktop sidebar keeps its state.
  if (!window.matchMedia('(min-width: 64rem)').matches) open.value = false
}

const items = computed<NavigationMenuItem[]>(() => {
  const counts = new Map<
    number,
    { id: number; name: string; emoji: string | null; icon: string | null; count: number }
  >()
  for (const { category } of recipes.value ?? []) {
    if (!category) continue
    const entry = counts.get(category.id)
    if (entry) entry.count++
    else counts.set(category.id, { ...category, count: 1 })
  }
  const categories = [...counts.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'))

  return [
    {
      label: 'Все рецепты',
      icon: 'i-lucide-book-open',
      to: '/',
      onSelect: closeMobileMenu,
      badge: recipes.value?.length ?? 0,
      active: route.path === '/' && !route.query.category
    },
    ...categories.map((category) => ({
      label: category.name,
      icon: category.emoji ? undefined : (category.icon ?? DEFAULT_CATEGORY_ICON),
      emoji: category.emoji,
      badge: category.count,
      to: { path: '/', query: { category: String(category.id) } },
      onSelect: closeMobileMenu,
      active: route.path === '/' && route.query.category === String(category.id)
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
        breakpoint="lg"
        :style="{ '--sidebar-width': '20rem' }"
        variant="floating"
      >
        <HolidayGarland v-if="holidayMode" />
        <UNavigationMenu
          :items="items"
          orientation="vertical"
          :ui="{ link: 'gap-2.5 overflow-hidden px-2 py-2' }"
        >
          <template #item-leading="{ item }">
            <span v-if="item.emoji" aria-hidden="true" class="size-5 shrink-0 text-center">{{
              item.emoji
            }}</span>
            <UIcon v-else-if="item.icon" :name="item.icon" class="size-5 shrink-0" />
          </template>
        </UNavigationMenu>
      </USidebar>

      <div class="flex min-w-0 flex-1 flex-col">
        <div
          class="border-default flex min-h-(--ui-header-height) shrink-0 items-center gap-2 border-b px-4 py-2"
        >
          <UButton
            icon="i-lucide-panel-left"
            color="neutral"
            variant="ghost"
            aria-label="Переключить боковое меню"
            @click="open = !open"
          />
          <RecipeIngredientSearch />
          <UButton
            type="button"
            icon="i-lucide-snowflake"
            :color="holidayMode ? 'primary' : 'neutral'"
            :variant="holidayMode ? 'soft' : 'ghost'"
            :aria-pressed="holidayMode"
            aria-label="Новогодний режим"
            title="Новогодний режим"
            class="relative ml-auto shrink-0"
            :class="{ 'holiday-snow-cap': holidayMode }"
            @click="holidayMode = !holidayMode"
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
            :class="{ 'holiday-snow-cap': holidayMode }"
          />

          <template #content>
            <RecipeNewForm @cancel="drawerOpen = false" @success="onRecipeCreated" />
          </template>
        </UDrawer>
      </div>
    </div>
  </UApp>
</template>

<style scoped>
.holiday-snow-cap::after {
  position: absolute;
  z-index: 1;
  top: -0.25rem;
  right: 0.25rem;
  width: 1.125rem;
  height: 0.5rem;
  border-radius: 60% 65% 45% 50%;
  background:
    radial-gradient(ellipse at 26% 58%, #fff 0 40%, transparent 45%),
    radial-gradient(ellipse at 60% 32%, #fff 0 42%, transparent 48%),
    radial-gradient(ellipse at 78% 60%, #e1f3fa 0 35%, transparent 44%);
  filter: drop-shadow(0 1px 1px #50809966);
  pointer-events: none;
  content: '';
}
</style>
