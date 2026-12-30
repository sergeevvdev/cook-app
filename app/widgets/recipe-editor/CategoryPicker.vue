<script setup lang="ts">
import {
  CATEGORY_ICONS,
  DEFAULT_CATEGORY_ICON,
  categoryNameKey
} from '#shared/domain/recipe/categories'
import type { RecipeCategory } from '#shared/domain/recipe/types'

const props = defineProps<{ categories?: RecipeCategory[] }>()
const name = defineModel<string>({ required: true })
const icon = defineModel<string | undefined>('icon')

const open = ref(false)
const query = computed(() => categoryNameKey(name.value))
const currentCategory = computed(() =>
  props.categories?.find((category) => categoryNameKey(category.name) === query.value)
)
const isNew = computed(() => !!query.value && !!props.categories && !currentCategory.value)
const currentIcon = computed(
  () => (icon.value ?? currentCategory.value?.icon) || DEFAULT_CATEGORY_ICON
)
const currentEmoji = computed(() =>
  icon.value === undefined ? currentCategory.value?.emoji : null
)
const options = computed(() =>
  (props.categories ?? [])
    .filter((category) => categoryNameKey(category.name).includes(query.value))
    .slice(0, 20)
)

function setName(value: string | null | undefined) {
  const next = value ?? ''
  if (categoryNameKey(next) !== query.value) {
    icon.value = undefined
    open.value = false
  }
  name.value = next
}

function selectIcon(value: string) {
  icon.value = value
  open.value = false
}
</script>

<template>
  <UFormField label="Категория">
    <div class="flex items-center gap-2">
      <UPopover v-model:open="open" :content="{ align: 'start' }">
        <UButton
          type="button"
          color="neutral"
          variant="outline"
          square
          :disabled="!query"
          aria-label="Выбрать иконку категории"
        >
          <span v-if="currentEmoji" aria-hidden="true" class="size-5 text-center">{{
            currentEmoji
          }}</span>
          <UIcon v-else :name="currentIcon" class="size-5" />
        </UButton>
        <template #content>
          <div class="space-y-2 p-2">
            <div class="grid grid-cols-5 gap-1" role="group" aria-label="Иконки категории">
              <UButton
                v-for="option in CATEGORY_ICONS"
                :key="option.icon"
                type="button"
                :icon="option.icon"
                :aria-label="option.label"
                :title="option.label"
                :aria-pressed="currentIcon === option.icon"
                :color="currentIcon === option.icon ? 'primary' : 'neutral'"
                :variant="currentIcon === option.icon ? 'soft' : 'ghost'"
                class="size-9 justify-center"
                square
                @click="selectIcon(option.icon)"
              />
            </div>
            <UButton
              type="button"
              :icon="DEFAULT_CATEGORY_ICON"
              color="neutral"
              variant="ghost"
              block
              @click="selectIcon('')"
            >
              По умолчанию
            </UButton>
          </div>
        </template>
      </UPopover>
      <UInputMenu
        :model-value="name"
        :items="options"
        value-key="name"
        label-key="name"
        mode="autocomplete"
        open-on-focus
        ignore-filter
        clear
        :reset-search-term-on-blur="false"
        maxlength="80"
        aria-label="Категория"
        placeholder="Найти или ввести категорию"
        class="min-w-0 flex-1"
        @update:model-value="setName"
      >
        <template #empty>
          {{ isNew ? 'Новая категория будет добавлена при сохранении' : 'Нет категорий' }}
        </template>
      </UInputMenu>
    </div>
  </UFormField>
</template>
