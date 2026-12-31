<script setup lang="ts">
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'
import type { RecipeDetails } from '#shared/domain/recipe/types'

const props = defineProps<{ recipe: RecipeDetails }>()
const emit = defineEmits<{ deleted: [] }>()
const toast = useToast()
const showDelete = ref(false)
const deleting = ref(false)

async function deleteRecipe() {
  if (deleting.value) return
  deleting.value = true
  try {
    await $fetch(`/api/recipes/${encodeURIComponent(props.recipe.id)}`, { method: 'DELETE' })
    toast.add({ title: 'Рецепт удалён', color: 'success' })
    emit('deleted')
  } catch {
    toast.add({ title: 'Не удалось удалить рецепт', color: 'error' })
  } finally {
    deleting.value = false
    showDelete.value = false
  }
}

const renderedDescription = computed(() =>
  sanitizeHtml(marked.parse(props.recipe.description, { async: false }), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'u', 'del'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title'],
      code: ['class']
    }
  })
)
</script>

<template>
  <div class="bg-default min-h-screen">
    <header class="bg-default/90 border-default sticky top-0 z-20 border-b backdrop-blur">
      <div class="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3">
        <UButton
          to="/"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          aria-label="На главную"
        />
        <h1 class="line-clamp-1 flex-1 text-lg font-semibold">{{ recipe.title }}</h1>
        <slot name="favorite" />
        <UButton
          :to="`/recipes/${encodeURIComponent(recipe.id)}/edit`"
          aria-label="Редактировать"
          icon="i-lucide-pencil"
          color="neutral"
          variant="soft"
          class="hidden sm:inline-flex"
        >
          Редактировать
        </UButton>
        <UButton
          :to="`/recipes/${encodeURIComponent(recipe.id)}/edit`"
          aria-label="Редактировать"
          icon="i-lucide-pencil"
          color="neutral"
          variant="soft"
          class="sm:hidden"
        />
        <UButton
          aria-label="Удалить"
          icon="i-lucide-trash-2"
          color="error"
          variant="soft"
          class="hidden sm:inline-flex"
          @click="showDelete = true"
        >
          Удалить
        </UButton>
        <UButton
          aria-label="Удалить"
          icon="i-lucide-trash-2"
          color="error"
          variant="soft"
          class="sm:hidden"
          @click="showDelete = true"
        />
      </div>
    </header>

    <main class="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <div v-if="recipe.imagePath" class="overflow-hidden rounded-xl">
        <img
          :src="recipe.imagePath"
          :alt="recipe.title"
          class="max-h-[480px] w-full object-cover"
        />
      </div>

      <div class="flex flex-wrap gap-2">
        <UBadge
          v-if="recipe.category"
          :icon="recipe.category.icon ?? undefined"
          size="lg"
          variant="soft"
        >
          {{ [recipe.category.emoji, recipe.category.name].filter(Boolean).join(' ') }}
        </UBadge>
      </div>

      <section v-if="recipe.ingredients.length" class="space-y-2">
        <h2 class="text-lg font-semibold">Ингредиенты</h2>
        <ul class="space-y-1">
          <li v-for="(ingredient, index) in recipe.ingredients" :key="index" class="flex gap-2">
            <span aria-hidden="true">—</span>
            <span
              >{{ ingredient.name
              }}<template v-if="ingredient.amount || ingredient.unit"
                >, {{ [ingredient.amount, ingredient.unit].filter(Boolean).join(' ') }}</template
              ></span
            >
          </li>
        </ul>
      </section>

      <div class="prose dark:prose-invert max-w-none" v-html="renderedDescription" />
    </main>

    <UModal v-model:open="showDelete" title="Удалить рецепт?" :dismissible="!deleting">
      <template #content>
        <div class="space-y-4 p-6">
          <h2 class="text-lg font-semibold">Удалить рецепт?</h2>
          <p class="text-muted">Это действие нельзя отменить.</p>
          <div class="flex justify-end gap-2">
            <UButton variant="soft" color="neutral" :disabled="deleting" @click="showDelete = false"
              >Отмена</UButton
            >
            <UButton color="error" :loading="deleting" @click="deleteRecipe">Удалить</UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
