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
  <div class="recipe-card group relative">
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

<style scoped>
[data-holiday-mode='on'] .recipe-card::before {
  position: absolute;
  z-index: 1;
  top: -0.25rem;
  right: 4.5rem;
  left: 0.9rem;
  height: 1rem;
  max-width: 9rem;
  background:
    radial-gradient(ellipse at 12% 63%, #f5fbff 0 55%, transparent 60%) left 5px / 20% 10px
      no-repeat,
    radial-gradient(ellipse at 46% 44%, #fff 0 62%, transparent 69%) 15% top / 48% 15px no-repeat,
    radial-gradient(ellipse at 49% 45%, #f2f9fe 0 58%, transparent 65%) 56% 3px / 50% 12px no-repeat,
    radial-gradient(ellipse at 47% 49%, #e5f2fb 0 54%, transparent 60%) right 5px / 19% 9px
      no-repeat;
  filter: drop-shadow(0 1px 1px #4e78985c);
  pointer-events: none;
  content: '';
}
</style>
