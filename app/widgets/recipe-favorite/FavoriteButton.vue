<script setup lang="ts">
const props = defineProps<{ recipeId: string; favorite: boolean }>()
const emit = defineEmits<{ changed: [favorite: boolean] }>()
const selected = ref(props.favorite)
const pending = ref(false)
const burst = ref(0)
const toast = useToast()

watch(
  () => props.favorite,
  (favorite) => {
    selected.value = favorite
  }
)

async function toggleFavorite() {
  if (pending.value) return
  const previous = selected.value
  selected.value = !previous
  if (selected.value) burst.value++
  pending.value = true
  try {
    const result = await $fetch<{ favorite: boolean }>(
      `/api/recipes/${encodeURIComponent(props.recipeId)}/favorite`,
      { method: 'PUT', body: { favorite: selected.value } }
    )
    selected.value = result.favorite
    emit('changed', result.favorite)
  } catch {
    selected.value = previous
    toast.add({ title: 'Не удалось изменить избранное', color: 'error' })
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UButton
    type="button"
    color="neutral"
    variant="solid"
    size="sm"
    square
    class="favorite-button"
    :aria-label="selected ? 'Убрать из избранного' : 'Добавить в избранное'"
    :aria-pressed="selected"
    :aria-disabled="pending"
    @click="toggleFavorite"
  >
    <span class="heart-wrap" :class="{ selected }">
      <svg
        :key="burst"
        class="heart"
        :class="{ pop: selected && burst }"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
        />
      </svg>
      <span v-if="selected && burst" :key="'burst-' + burst" class="ring" aria-hidden="true" />
    </span>
  </UButton>
</template>

<style scoped>
.heart-wrap {
  position: relative;
  display: grid;
  place-items: center;
  width: 1.125rem;
  height: 1.125rem;
}

.heart {
  width: 100%;
  fill: transparent;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  transition:
    fill 150ms ease,
    color 150ms ease;
}

.selected {
  color: #e55073;
}
.selected .heart {
  fill: currentColor;
}
.pop {
  animation: heart-pop 380ms ease-out;
}

.ring {
  position: absolute;
  inset: -0.15rem;
  border: 1px solid currentColor;
  border-radius: 50%;
  pointer-events: none;
  animation: heart-ring 400ms ease-out both;
}

@keyframes heart-pop {
  30% {
    transform: scale(1.33);
  }
  65% {
    transform: scale(0.9);
  }
}

@keyframes heart-ring {
  from {
    transform: scale(0.55);
    opacity: 0.75;
  }
  to {
    transform: scale(1.65);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pop,
  .ring {
    animation: none;
  }
  .ring {
    display: none;
  }
  .heart {
    transition: none;
  }
}
</style>
