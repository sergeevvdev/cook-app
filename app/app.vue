<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { DEFAULT_CATEGORY_ICON } from '#shared/domain/recipe/categories'
import { useRecipes } from '~/application/useRecipes'
import { useLoveSurprise } from '~/application/useLoveSurprise'
import { refreshRecipeData, useRecipeCatalogs } from '~/application/useRecipeCatalogs'
import { HolidayGarland } from '~/widgets/holiday-garland'
import { IngredientSearch } from '~/widgets/ingredient-search'
import { LoveSurprise } from '~/widgets/love-surprise'
import { RecipeEditor } from '~/widgets/recipe-editor'

const open = ref(true)
const drawerOpen = ref(false)
const saving = ref(false)
const holidayMode = useCookie<boolean>('cook-holiday-mode', {
  default: () => false,
  maxAge: 60 * 60 * 24 * 365
})

const route = useRoute()
const { data: recipes } = await useRecipes()
const { catalogs, ingredients } = useRecipeCatalogs()
const {
  open: surpriseOpen,
  complete,
  selectIngredient: selectSurpriseIngredient
} = useLoveSurprise()
const ingredient = computed(() =>
  route.path === '/' && typeof route.query.ingredient === 'string'
    ? route.query.ingredient
    : undefined
)

function selectIngredient(value: string | undefined) {
  const query = route.path === '/' ? { ...route.query } : {}
  if (value) {
    query.ingredient = value
    selectSurpriseIngredient(value)
  } else delete query.ingredient
  return navigateTo({ path: '/', query })
}

async function onRecipeCreated() {
  drawerOpen.value = false
  await refreshRecipeData()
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
      label: 'Избранное',
      icon: 'i-lucide-heart',
      ui: { item: 'mb-[30px]' },
      to: { path: '/', query: { favorites: '1' } },
      onSelect: closeMobileMenu,
      badge: recipes.value?.filter(({ favorite }) => favorite).length ?? 0,
      active: route.path === '/' && route.query.favorites === '1'
    },
    {
      label: 'Все рецепты',
      icon: 'i-lucide-book-open',
      to: '/',
      onSelect: closeMobileMenu,
      badge: recipes.value?.length ?? 0,
      active: route.path === '/' && !route.query.category && route.query.favorites !== '1'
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
    <div class="flex flex-1" :data-holiday-mode="holidayMode ? 'on' : undefined">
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
          <IngredientSearch
            :ingredient="ingredient"
            :names="catalogs.ingredientNames"
            :catalog-error="Boolean(ingredients.error.value)"
            @select="selectIngredient"
          />
          <UButton
            type="button"
            icon="i-lucide-snowflake"
            :color="holidayMode ? 'primary' : 'neutral'"
            :variant="holidayMode ? 'soft' : 'ghost'"
            :aria-pressed="holidayMode"
            aria-label="Новогодний режим"
            title="Новогодний режим"
            class="ml-auto shrink-0"
            @click="holidayMode = !holidayMode"
          />
        </div>

        <div v-if="holidayMode" class="px-4">
          <HolidayGarland class="mx-auto max-w-md" />
        </div>

        <div class="flex-1 p-4">
          <NuxtPage />
        </div>

        <UDrawer v-model:open="drawerOpen" title="Новый рецепт" :dismissible="!saving">
          <UButton
            icon="i-lucide-plus"
            aria-label="Новый рецепт"
            size="xl"
            color="primary"
            class="fixed right-6 bottom-6 z-30 rounded-full shadow-lg"
          />

          <template #content>
            <RecipeEditor
              :catalogs="catalogs"
              @cancel="drawerOpen = false"
              @success="onRecipeCreated"
              @saving="saving = $event"
              @ingredient-selected="selectSurpriseIngredient"
            />
          </template>
        </UDrawer>
      </div>
    </div>
    <LoveSurprise v-model="surpriseOpen" @complete="complete" />
  </UApp>
</template>
