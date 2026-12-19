<script setup lang="ts">
interface Recipe {
  id: string
  title: string
  description: string
  imagePath: string | null
  category: { id: number; name: string; emoji: string | null; icon: string | null } | null
}

defineProps<{ recipe: Recipe }>()
</script>

<template>
  <div class="group relative">
    <NuxtLink :to="`/recipes/${recipe.id}`" class="block">
      <div
        class="border-default bg-elevated overflow-hidden rounded-xl border transition hover:shadow-lg"
      >
        <div class="bg-muted flex aspect-video items-center justify-center overflow-hidden">
          <img
            v-if="recipe.imagePath"
            :src="recipe.imagePath"
            :alt="recipe.title"
            class="h-full w-full object-cover"
          />
          <UIcon v-else name="i-lucide-image" class="text-muted h-12 w-12" />
        </div>
        <div class="p-4">
          <h3 class="mb-2 line-clamp-2 text-lg font-semibold">{{ recipe.title }}</h3>
          <div class="flex flex-wrap gap-1">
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

    <UButton
      :to="`/recipes/${recipe.id}/edit`"
      icon="i-lucide-pencil"
      size="sm"
      color="neutral"
      variant="solid"
      class="absolute top-2 right-2"
    />
  </div>
</template>
