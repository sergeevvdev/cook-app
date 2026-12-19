<script setup lang="ts">
async function onRecipeCreated(id: string) {
  await refreshNuxtData(RECIPES_KEY)
  await navigateTo(`/recipes/${id}`)
}
</script>

<template>
  <RecipeNewForm standalone @success="onRecipeCreated" @cancel="navigateTo('/')" />
</template>
