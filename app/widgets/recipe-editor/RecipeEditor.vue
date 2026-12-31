<script setup lang="ts">
import type { RecipeIngredient } from '#shared/domain/ingredient/types'
import type { RecipeDetails } from '#shared/domain/recipe/types'
import {
  MAX_RECIPE_PHOTO_SIZE,
  RECIPE_PHOTO_ACCEPT,
  RECIPE_PHOTO_SIZE_ERROR
} from '#shared/domain/recipe/photo'
import CategoryPicker from './CategoryPicker.vue'
import IngredientRows from './IngredientRows.vue'
import { saveRecipe } from './saveRecipe'
import type { RecipeEditorCatalogs } from './types'

const DescriptionEditor = defineAsyncComponent(() => import('./DescriptionEditor.vue'))

const props = defineProps<{
  catalogs: RecipeEditorCatalogs
  recipe?: RecipeDetails
  standalone?: boolean
}>()
const emit = defineEmits<{
  cancel: []
  success: [id: string]
  saving: [value: boolean]
  ingredientSelected: [name: string]
}>()
const toast = useToast()

const ingredients = ref<RecipeIngredient[]>(props.recipe?.ingredients ?? [])
const title = ref(props.recipe?.title ?? '')
const description = ref(props.recipe?.description ?? '')
const category = ref(props.recipe?.category?.name ?? '')
const categoryIcon = ref<string>()
const imageFile = ref<File | null>(null)
const removeImage = ref(false)
const previewUrl = ref<string | null>(null)
const submitting = ref(false)
const visiblePhoto = computed(
  () => previewUrl.value || (!removeImage.value && props.recipe?.imagePath)
)

watch(imageFile, (file, _previous, onCleanup) => {
  previewUrl.value = file ? URL.createObjectURL(file) : null
  const url = previewUrl.value
  if (url) onCleanup(() => URL.revokeObjectURL(url))
})
function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (file && file.size > MAX_RECIPE_PHOTO_SIZE) {
    toast.add({ title: RECIPE_PHOTO_SIZE_ERROR, color: 'error' })
    input.value = ''
    imageFile.value = null
    return
  }
  imageFile.value = file
  if (imageFile.value) removeImage.value = false
}

async function submit() {
  if (submitting.value) return
  if (!title.value.trim()) return toast.add({ title: 'Введите название', color: 'error' })
  if (!description.value.trim()) return toast.add({ title: 'Введите описание', color: 'error' })

  if (ingredients.value.some(({ name, amount, unit }) => !name.trim() && (amount || unit))) {
    return toast.add({ title: 'Введите название ингредиента', color: 'error' })
  }

  submitting.value = true
  emit('saving', true)
  try {
    const id = await saveRecipe(
      {
        ingredients: ingredients.value,
        title: title.value,
        description: description.value,
        category: category.value,
        categoryIcon: categoryIcon.value,
        photo: imageFile.value,
        removeImage: removeImage.value
      },
      props.recipe?.id
    )
    toast.add({ title: props.recipe ? 'Сохранено' : 'Рецепт создан', color: 'success' })
    emit('success', id)
  } catch (error) {
    const data = error instanceof Error && 'data' in error ? error.data : undefined
    const statusMessage =
      data && typeof data === 'object' && 'statusMessage' in data ? data.statusMessage : undefined
    toast.add({
      title: 'Ошибка',
      description:
        typeof statusMessage === 'string' ? statusMessage : 'Не удалось сохранить рецепт',
      color: 'error'
    })
  } finally {
    submitting.value = false
    emit('saving', false)
  }
}
</script>

<template>
  <form
    class="bg-default flex flex-col"
    @submit.prevent="submit"
    :class="standalone ? 'min-h-screen' : 'min-h-0 flex-1 overflow-hidden'"
  >
    <header class="border-default shrink-0 border-b">
      <div class="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <UButton
          v-if="standalone"
          type="button"
          @click="emit('cancel')"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          :aria-label="recipe ? 'К рецепту' : 'На главную'"
        />
        <h1 class="text-xl font-semibold">{{ recipe ? 'Редактирование' : 'Новый рецепт' }}</h1>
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
            :accept="RECIPE_PHOTO_ACCEPT"
            @change="onFileChange"
            class="text-muted file:bg-primary hover:file:bg-primary/90 block w-full cursor-pointer text-sm file:mr-4 file:rounded-md file:border-0 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
          />
          <div v-if="visiblePhoto" class="mt-3">
            <img
              :src="visiblePhoto"
              alt="Предпросмотр фотографии рецепта"
              class="border-default max-h-60 rounded-lg border"
            />
          </div>
          <UCheckbox
            v-if="recipe?.imagePath && !imageFile"
            v-model="removeImage"
            class="mt-3"
            label="Удалить текущее фото"
          />
        </UFormField>

        <CategoryPicker
          v-model="category"
          v-model:icon="categoryIcon"
          :categories="catalogs.categories"
        />

        <IngredientRows
          v-model="ingredients"
          :names="catalogs.ingredientNames"
          :units="catalogs.units"
          @ingredient-selected="emit('ingredientSelected', $event)"
        />

        <UFormField label="Описание" required>
          <DescriptionEditor v-model="description" />
        </UFormField>
      </main>
    </div>

    <footer
      class="border-default bg-default shrink-0 border-t pb-[env(safe-area-inset-bottom)]"
      :class="{ 'sticky bottom-0 z-10': standalone }"
    >
      <div class="mx-auto flex max-w-3xl gap-2 px-4 py-3">
        <UButton type="submit" :loading="submitting" icon="i-lucide-check">
          {{ recipe ? 'Сохранить' : 'Добавить' }}
        </UButton>
        <UButton
          type="button"
          variant="soft"
          color="neutral"
          :disabled="submitting"
          @click="emit('cancel')"
        >
          Отмена
        </UButton>
      </div>
    </footer>
  </form>
</template>
