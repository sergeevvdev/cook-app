<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const toast = useToast()

const { data: recipe, error } = await useFetch(() => `/api/recipes/${route.params.id}`)

const showDelete = ref(false)
const deleting = ref(false)

async function deleteRecipe() {
  deleting.value = true
  try {
    await $fetch(`/api/recipes/${route.params.id}`, { method: 'DELETE' })
    toast.add({ title: 'Рецепт удалён', color: 'success' })
    await router.push('/')
  } catch (e: any) {
    toast.add({ title: 'Ошибка', description: e?.data?.statusMessage, color: 'error' })
  } finally {
    deleting.value = false
    showDelete.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-default">
    <header class="sticky top-0 z-20 bg-default/90 backdrop-blur border-b border-default">
      <div class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-2">
        <UButton to="/" icon="i-lucide-arrow-left" variant="ghost" color="neutral" />
        <h1 class="text-lg font-semibold flex-1 line-clamp-1">{{ recipe?.title }}</h1>
        <UButton
            :to="`/recipes/${route.params.id}/edit`"
            icon="i-lucide-pencil"
            color="neutral"
            variant="soft"
            class="hidden sm:inline-flex"
        >
          Редактировать
        </UButton>
        <UButton
            :to="`/recipes/${route.params.id}/edit`"
            icon="i-lucide-pencil"
            color="neutral"
            variant="soft"
            class="sm:hidden"
        />
        <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="soft"
            class="hidden sm:inline-flex"
            @click="showDelete = true"
        >
          Удалить
        </UButton>
        <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="soft"
            class="sm:hidden"
            @click="showDelete = true"
        />
      </div>
    </header>

    <main v-if="recipe" class="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div v-if="recipe.imagePath" class="rounded-xl overflow-hidden">
        <img :src="recipe.imagePath" :alt="recipe.title" class="w-full max-h-[480px] object-cover" />
      </div>

      <div class="flex flex-wrap gap-2">
        <UBadge v-for="tag in recipe.tags" :key="tag" size="lg" variant="soft">
          {{ TAG_LABELS[tag] || tag }}
        </UBadge>
      </div>

      <p class="whitespace-pre-line text-base leading-relaxed">{{ recipe.description }}</p>
    </main>

    <main v-else-if="error" class="max-w-3xl mx-auto px-4 py-16 text-center text-muted">
      <UIcon name="i-lucide-circle-alert" class="w-16 h-16 mx-auto mb-4" />
      <p class="text-lg">Рецепт не найден</p>
      <UButton to="/" class="mt-4">На главную</UButton>
    </main>

    <UModal v-model:open="showDelete">
      <template #content>
        <div class="p-6 space-y-4">
          <h2 class="text-lg font-semibold">Удалить рецепт?</h2>
          <p class="text-muted">Это действие нельзя отменить.</p>
          <div class="flex justify-end gap-2">
            <UButton variant="soft" color="neutral" @click="showDelete = false">Отмена</UButton>
            <UButton color="error" :loading="deleting" @click="deleteRecipe">Удалить</UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>