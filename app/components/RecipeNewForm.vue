<script setup lang="ts">
import type { RecipeIngredient } from '#shared/types/ingredients'

const emit = defineEmits<{
  cancel: []
  success: [id: string]
}>()

defineProps<{ standalone?: boolean }>()
const toast = useToast()

const ingredientRows = ref<RecipeIngredient[]>([])
const title = ref('')
const description = ref('')
const selectedCategories = ref<string[]>([])
const imageFile = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const submitting = ref(false)

watch(imageFile, (f) => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = f ? URL.createObjectURL(f) : null
})
onUnmounted(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  imageFile.value = input.files?.[0] ?? null
}

function toggleCategory(value: string) {
  const i = selectedCategories.value.indexOf(value)
  if (i >= 0) selectedCategories.value.splice(i, 1)
  else selectedCategories.value.push(value)
}

function onCancel() {
  emit('cancel')
}

async function submit() {
  if (!title.value.trim()) return toast.add({ title: 'Введите название', color: 'error' })
  if (!description.value.trim()) return toast.add({ title: 'Введите описание', color: 'error' })
  if (selectedCategories.value.length === 0)
    return toast.add({ title: 'Выберите хотя бы одну категорию', color: 'error' })

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('ingredients', JSON.stringify(ingredientRows.value))
    fd.append('title', title.value.trim())
    fd.append('description', description.value.trim())
    for (const t of selectedCategories.value) fd.append('categories', t)
    if (imageFile.value) fd.append('image', imageFile.value)

    const res = await $fetch<{ id: string }>('/api/recipes', { method: 'POST', body: fd })
    await refreshNuxtData('ingredient-catalog')
    toast.add({ title: 'Рецепт создан', color: 'success' })
    emit('success', res.id)
  } catch (e: any) {
    toast.add({
      title: 'Ошибка',
      description: e?.data?.statusMessage || e?.message,
      color: 'error'
    })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="bg-default min-h-screen">
    <header class="border-default border-b">
      <div class="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <UButton
          v-if="standalone"
          to="/"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          aria-label="На главную"
        />
        <h1 class="text-xl font-semibold">Новый рецепт</h1>
      </div>
    </header>

    <main class="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <UFormField label="Название" required>
        <UInput v-model="title" placeholder="Например, овсяная каша" class="w-full" />
      </UFormField>

      <UFormField label="Фото">
        <input
          type="file"
          accept="image/*"
          @change="onFileChange"
          class="text-muted file:bg-primary hover:file:bg-primary/90 block w-full cursor-pointer text-sm file:mr-4 file:rounded-md file:border-0 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
        />
        <div v-if="previewUrl" class="mt-3">
          <img :src="previewUrl" class="border-default max-h-60 rounded-lg border" />
        </div>
      </UFormField>

      <UFormField label="Категории" required>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="category in CATEGORIES"
            :key="category.value"
            :variant="selectedCategories.includes(category.value) ? 'solid' : 'soft'"
            :color="selectedCategories.includes(category.value) ? 'primary' : 'neutral'"
            @click="toggleCategory(category.value)"
          >
            {{ category.label }}
          </UButton>
        </div>
      </UFormField>

      <RecipeIngredientsEditor v-model="ingredientRows" />

      <UFormField label="Описание" required>
        <RecipeDescriptionEditor v-model="description" />
      </UFormField>

      <div class="flex gap-2">
        <UButton :loading="submitting" :disabled="submitting" icon="i-lucide-check" @click="submit"
          >Добавить</UButton
        >
        <UButton variant="soft" color="neutral" :disabled="submitting" @click="onCancel">
          Отмена
        </UButton>
      </div>
    </main>
  </div>
</template>
