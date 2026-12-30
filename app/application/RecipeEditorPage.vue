<script setup lang="ts">
import type { RecipeDetails } from '#shared/domain/recipe/types'
import { RecipeEditor } from '~/widgets/recipe-editor'
import { useLoveSurprise } from './useLoveSurprise'
import { refreshRecipeData, useRecipeCatalogs } from './useRecipeCatalogs'

const props = defineProps<{ recipe?: RecipeDetails }>()
const { catalogs } = useRecipeCatalogs()
const { selectIngredient } = useLoveSurprise()
const back = computed(() =>
  props.recipe ? `/recipes/${encodeURIComponent(props.recipe.id)}` : '/'
)

async function onSaved() {
  await refreshRecipeData()
  await navigateTo(back.value)
}
</script>

<template>
  <RecipeEditor
    standalone
    :recipe="recipe"
    :catalogs="catalogs"
    @cancel="navigateTo(back)"
    @success="onSaved"
    @ingredient-selected="selectIngredient"
  />
</template>
