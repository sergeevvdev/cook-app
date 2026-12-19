<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const toast = useToast()

const { data: recipe } = await useFetch(() => `/api/recipes/${route.params.id}`)

const title = ref(recipe.value?.title || '')
const description = ref(recipe.value?.description || '')
const selectedTags = ref<string[]>([...(recipe.value?.tags || [])])
const imageFile = ref<File | null>(null)
const removeImage = ref(false)
const previewUrl = ref<string | null>(null)
const submitting = ref(false)

watch(imageFile, (f) => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = f ? URL.createObjectURL(f) : null
  if (f) removeImage.value = false
})
onUnmounted(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  imageFile.value = input.files?.[0] ?? null
}

function toggleTag(value: string) {
  const i = selectedTags.value.indexOf(value)
  if (i >= 0) selectedTags.value.splice(i, 1)
  else selectedTags.value.push(value)
}

async function submit() {
  if (!title.value.trim()) return toast.add({ title: 'Введите название', color: 'error' })
  if (!description.value.trim()) return toast.add({ title: 'Введите описание', color: 'error' })
  if (selectedTags.value.length === 0)
    return toast.add({ title: 'Выберите хотя бы один тег', color: 'error' })

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('title', title.value.trim())
    fd.append('description', description.value.trim())
    for (const t of selectedTags.value) fd.append('tags', t)
    if (imageFile.value) fd.append('image', imageFile.value)
    if (removeImage.value) fd.append('removeImage', 'true')

    await $fetch(`/api/recipes/${route.params.id}`, { method: 'PUT', body: fd })
    toast.add({ title: 'Сохранено', color: 'success' })
    await router.push(`/recipes/${route.params.id}`)
  } catch (e: any) {
    toast.add({ title: 'Ошибка', description: e?.data?.statusMessage, color: 'error' })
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
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          @click="router.back()"
        />
        <h1 class="text-xl font-semibold">Редактирование</h1>
      </div>
    </header>

    <main class="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <UFormField label="Название" required>
        <UInput v-model="title" class="w-full" />
      </UFormField>

      <UFormField label="Фото">
        <div v-if="recipe?.imagePath && !removeImage" class="mb-3">
          <img :src="recipe.imagePath" class="border-default mb-2 max-h-60 rounded-lg border" />
          <UCheckbox v-model="removeImage" label="Удалить текущее фото" />
        </div>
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

      <UFormField label="Теги" required>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="tag in TAGS"
            :key="tag.value"
            :variant="selectedTags.includes(tag.value) ? 'solid' : 'soft'"
            :color="selectedTags.includes(tag.value) ? 'primary' : 'neutral'"
            @click="toggleTag(tag.value)"
          >
            {{ tag.label }}
          </UButton>
        </div>
      </UFormField>

      <UFormField label="Описание" required>
        <RecipeDescriptionEditor v-model="description" />
      </UFormField>

      <div class="flex gap-2">
        <UButton :loading="submitting" icon="i-lucide-check" @click="submit">Сохранить</UButton>
        <UButton :to="`/recipes/${route.params.id}`" variant="soft" color="neutral">Отмена</UButton>
      </div>
    </main>
  </div>
</template>
