<script setup lang="ts">
const name = defineModel<string>({ required: true })
const emoji = defineModel<string>('emoji', { required: true })
const { data: catalog } = useFetch('/api/category-catalog', { key: 'category-catalog' })

const query = computed(() => categoryNameKey(name.value))
const isNew = computed(
  () =>
    !!query.value &&
    !!catalog.value &&
    !catalog.value.some((category) => categoryNameKey(category.name) === query.value)
)
const options = computed(() =>
  (catalog.value ?? [])
    .filter((category) => categoryNameKey(category.name).includes(query.value))
    .slice(0, 20)
)

function setName(value: string | null | undefined) {
  name.value = value ?? ''
  if (!isNew.value) emoji.value = ''
}
</script>

<template>
  <div class="space-y-2">
    <UFormField label="Категория">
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
        class="w-full"
        @update:model-value="setName"
      >
        <template #empty>
          {{ isNew ? 'Новая категория будет добавлена при сохранении' : 'Нет категорий' }}
        </template>
      </UInputMenu>
    </UFormField>

    <UFormField v-if="isNew" label="Эмодзи">
      <UInput
        v-model="emoji"
        maxlength="32"
        aria-label="Эмодзи"
        placeholder="Вставить эмодзи"
        autocomplete="off"
      />
    </UFormField>
  </div>
</template>
