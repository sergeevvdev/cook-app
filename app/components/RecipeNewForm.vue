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
const category = ref('')
const categoryIcon = ref<string | undefined>()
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

function onCancel() {
  emit('cancel')
}

async function submit() {
  if (!title.value.trim()) return toast.add({ title: 'Введите название', color: 'error' })
  if (!description.value.trim()) return toast.add({ title: 'Введите описание', color: 'error' })

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('ingredients', JSON.stringify(ingredientRows.value))
    fd.append('title', title.value.trim())
    fd.append('description', description.value.trim())
    fd.append('category', category.value)
    if (categoryIcon.value !== undefined) fd.append('categoryIcon', categoryIcon.value)
    if (imageFile.value) fd.append('image', imageFile.value)

    const res = await $fetch<{ id: string }>('/api/recipes', { method: 'POST', body: fd })
    await refreshNuxtData(['ingredient-catalog', 'category-catalog'])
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
  <div
    class="bg-default flex flex-col"
    :class="standalone ? 'min-h-screen' : 'min-h-0 flex-1 overflow-hidden'"
  >
    <header class="border-default shrink-0 border-b">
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

    <div class="flex-1" :class="{ 'min-h-0 overflow-y-auto overscroll-contain': !standalone }">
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

        <RecipeCategoryField v-model="category" v-model:icon="categoryIcon" />

        <RecipeIngredientsEditor v-model="ingredientRows" />

        <UFormField label="Описание" required>
          <RecipeDescriptionEditor v-model="description" />
        </UFormField>
      </main>
    </div>

    <footer
      class="border-default bg-default shrink-0 border-t pb-[env(safe-area-inset-bottom)]"
      :class="{ 'sticky bottom-0 z-10': standalone }"
    >
      <div class="mx-auto flex max-w-3xl gap-2 px-4 py-3">
        <UButton :loading="submitting" :disabled="submitting" icon="i-lucide-check" @click="submit"
          >Добавить</UButton
        >
        <UButton variant="soft" color="neutral" :disabled="submitting" @click="onCancel">
          Отмена
        </UButton>
      </div>
    </footer>
  </div>
</template>
