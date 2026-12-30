<script setup lang="ts">
defineOptions({ inheritAttrs: false })

const value = defineModel<string>({ required: true })
</script>

<template>
  <div class="relative min-w-0">
    <select
      v-bind="$attrs"
      v-model="value"
      class="bg-default text-default ring-accented focus:ring-primary w-full appearance-none rounded-md py-1.5 pr-8 pl-2 text-base ring ring-inset focus:ring-2 focus:outline-none forced-colors:appearance-auto"
    >
      <slot />
    </select>
    <UIcon
      name="i-lucide-chevron-down"
      aria-hidden="true"
      class="text-muted pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 forced-colors:hidden"
    />
  </div>
</template>
