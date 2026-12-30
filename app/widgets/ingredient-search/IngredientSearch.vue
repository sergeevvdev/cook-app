<script setup lang="ts">
import { ingredientNameKey } from '#shared/domain/ingredient/rules'

const props = defineProps<{
  ingredient?: string
  names: string[]
  catalogError?: boolean
}>()
const emit = defineEmits<{ select: [value: string | undefined] }>()

const searchTerm = ref('')
const searchOpen = ref(false)
const ingredientQuery = computed(() => ingredientNameKey(searchTerm.value))
const suggestions = computed(() =>
  ingredientQuery.value.length < 2
    ? []
    : props.names
        .filter((name) => ingredientNameKey(name).includes(ingredientQuery.value))
        .slice(0, 20)
        .map((label) => ({ label }))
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
      @update:model-value="emit('select', $event ?? undefined)"
    >
      <template #empty>Ингредиенты не найдены</template>
    </UInputMenu>

    <p v-if="catalogError" class="text-error text-xs" role="status">
      Не удалось загрузить справочник ингредиентов
    </p>
  </div>
</template>
