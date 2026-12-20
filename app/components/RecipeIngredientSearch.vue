<script setup lang="ts">
const { ingredientOption } = useLoveSurprise()
const { data: ingredientCatalog, error: catalogError } = await useFetch('/api/ingredient-catalog', {
  key: 'ingredient-catalog'
})
const route = useRoute()
const ingredient = computed(() =>
  route.path === '/' && typeof route.query.ingredient === 'string'
    ? route.query.ingredient
    : undefined
)

function selectIngredient(value: string | undefined) {
  const query = route.path === '/' ? { ...route.query } : {}
  if (value) query.ingredient = value
  else delete query.ingredient
  return navigateTo({ path: '/', query })
}

const searchTerm = ref('')
const searchOpen = ref(false)
const ingredientQuery = computed(() => ingredientNameKey(searchTerm.value))
const suggestions = computed(() =>
  ingredientQuery.value.length < 2
    ? []
    : (ingredientCatalog.value?.names ?? [])
        .filter((name) => ingredientNameKey(name).includes(ingredientQuery.value))
        .slice(0, 20)
        .map(ingredientOption)
)
</script>

<template>
  <div class="min-w-0 flex-1 sm:max-w-sm">
    <UInputMenu
      :model-value="ingredient"
      v-model:search-term="searchTerm"
      :open="searchOpen && ingredientQuery.length >= 2"
      :items="suggestions"
      value-key="label"
      icon="i-lucide-search"
      clear
      ignore-filter
      aria-label="Поиск по ингредиенту"
      placeholder="Найти по ингредиенту"
      class="w-full"
      @update:open="searchOpen = $event"
      @update:model-value="selectIngredient"
    >
      <template #empty>Ингредиенты не найдены</template>
    </UInputMenu>

    <p v-if="catalogError" class="text-error text-xs" role="status">
      Не удалось загрузить справочник ингредиентов
    </p>
  </div>
</template>
