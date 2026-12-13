<script setup lang="ts">
const router = useRouter()
const toast = useToast()

const title = ref('')
const description = ref('')
const selectedTags = ref<string[]>([])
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

function toggleTag(value: string) {
  const i = selectedTags.value.indexOf(value)
  if (i >= 0) selectedTags.value.splice(i, 1)
  else selectedTags.value.push(value)
}

async function submit() {
  if (!title.value.trim()) return toast.add({ title: 'Введите название', color: 'error' })
  if (!description.value.trim()) return toast.add({ title: 'Введите описание', color: 'error' })
  if (selectedTags.value.length === 0) return toast.add({ title: 'Выберите хотя бы один тег', color: 'error' })

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('title', title.value.trim())
    fd.append('description', description.value.trim())
    for (const t of selectedTags.value) fd.append('tags', t)
    if (imageFile.value) fd.append('image', imageFile.value)

    const res = await $fetch<{ id: string }>('/api/recipes', { method: 'POST', body: fd })
    toast.add({ title: 'Рецепт создан', color: 'success' })
    await router.push(`/recipes/${res.id}`)
  } catch (e: any) {
    toast.add({ title: 'Ошибка', description: e?.data?.statusMessage || e?.message, color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-default">
    <header class="border-b border-default">
      <div class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
        <UButton to="/" icon="i-lucide-arrow-left" variant="ghost" color="neutral" />
        <h1 class="text-xl font-semibold">Новый рецепт</h1>
      </div>
    </header>

    <main class="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <UFormField label="Название" required>
        <UInput v-model="title" placeholder="Например, овсяная каша" class="w-full" />
      </UFormField>

      <UFormField label="Фото">
        <input
            type="file"
            accept="image/*"
            @change="onFileChange"
            class="block w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-white hover:file:bg-primary/90 cursor-pointer"
        />
        <div v-if="previewUrl" class="mt-3">
          <img :src="previewUrl" class="max-h-60 rounded-lg border border-default" />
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
        <UTextarea v-model="description" :rows="8" placeholder="Опишите процесс приготовления..." class="w-full" />
      </UFormField>

      <div class="flex gap-2">
        <UButton :loading="submitting" icon="i-lucide-check" @click="submit">Добавить</UButton>
        <UButton to="/" variant="soft" color="neutral">Отмена</UButton>
      </div>
    </main>
  </div>
</template>