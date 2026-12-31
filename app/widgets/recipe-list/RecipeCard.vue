<script setup lang="ts">
import type { RecipeSummary } from '#shared/domain/recipe/types'

defineProps<{ recipe: RecipeSummary }>()
</script>

<template>
  <div class="recipe-card group relative">
    <NuxtLink :to="`/recipes/${encodeURIComponent(recipe.id)}`" class="block h-full">
      <div
        class="border-default bg-elevated flex h-full flex-col overflow-hidden rounded-xl border transition hover:shadow-lg"
      >
        <div
          class="bg-muted flex aspect-video shrink-0 items-center justify-center overflow-hidden"
        >
          <img
            v-if="recipe.imagePath"
            :src="recipe.imagePath"
            :alt="recipe.title"
            class="h-full w-full object-cover"
          />
          <UIcon v-else name="i-lucide-image" class="text-muted h-12 w-12" />
        </div>
        <div class="p-4">
          <h3 class="mb-2 line-clamp-2 min-h-14 text-lg font-semibold">{{ recipe.title }}</h3>
          <div class="flex min-h-5 flex-wrap items-start gap-1">
            <UBadge
              v-if="recipe.category"
              :icon="recipe.category.icon ?? undefined"
              variant="soft"
              size="sm"
            >
              {{ [recipe.category.emoji, recipe.category.name].filter(Boolean).join(' ') }}
            </UBadge>
          </div>
        </div>
      </div>
    </NuxtLink>

    <div class="absolute top-2 left-2 z-2"><slot name="favorite" /></div>

    <UButton
      :to="`/recipes/${encodeURIComponent(recipe.id)}/edit`"
      :aria-label="`Редактировать «${recipe.title}»`"
      icon="i-lucide-pencil"
      size="sm"
      color="neutral"
      variant="solid"
      class="absolute top-2 right-2 z-2"
    />
  </div>
</template>

<style scoped>
[data-holiday-mode='on'] .recipe-card::before {
  position: absolute;
  z-index: 1;
  top: -0.625rem;
  right: 0.5rem;
  left: 0.5rem;
  height: 1.375rem;
  background: url('/holiday/snow-edge.webp') center / 100% 4.75rem no-repeat;
  filter: drop-shadow(0 1px 1px #3f59665c);
  pointer-events: none;
  content: '';
}
</style>
