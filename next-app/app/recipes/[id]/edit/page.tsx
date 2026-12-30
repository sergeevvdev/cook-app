import { notFound } from 'next/navigation'
import { RecipeEditorPage } from '@/app/_components/recipe-editor-page'
import { getRecipeEditorCatalogs } from '@/app/_lib/recipe-editor-catalogs'
import { getRecipe } from '@/server/recipes'

export default async function EditRecipe({ params }: { params: Promise<{ id: string }> }) {
  const recipe = getRecipe((await params).id)
  if (!recipe) notFound()
  return <RecipeEditorPage key={recipe.id} recipe={recipe} catalogs={getRecipeEditorCatalogs()} />
}
