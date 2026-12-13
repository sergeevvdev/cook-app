<script setup lang="ts">
interface Recipe {
  id: string
  title: string
  description: string
  imagePath: string | null
  tags: string[]
}

defineProps<{ recipe: Recipe }>()
</script>

<template>
  <div class="relative group">
    <NuxtLink :to="`/recipes/${recipe.id}`" class="block">
      <div class="rounded-xl overflow-hidden border border-default bg-elevated hover:shadow-lg transition">
        <div class="aspect-video bg-muted flex items-center justify-center overflow-hidden">
          <img
              v-if="recipe.imagePath"
              :src="recipe.imagePath"
              :alt="recipe.title"
              class="w-full h-full object-cover"
          />
          <UIcon v-else name="i-lucide-image" class="w-12 h-12 text-muted" />
        </div>
        <div class="p-4">
          <h3 class="font-semibold text-lg line-clamp-2 mb-2">{{ recipe.title }}</h3>
          <div class="flex flex-wrap gap-1">
            <UBadge
                v-for="tag in recipe.tags"
                :key="tag"
                variant="soft"
                size="sm"
            >
              {{ TAG_LABELS[tag] || tag }}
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