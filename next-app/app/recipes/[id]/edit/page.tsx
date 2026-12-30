import { notFound } from 'next/navigation'
import { getRecipe } from '../../../../server/recipes'
import { RecipeFormPage } from '../../../recipe-form-page'

export default async function EditRecipe({ params }: { params: Promise<{ id: string }> }) {
  const recipe = getRecipe((await params).id)
  if (!recipe) notFound()
  return <RecipeFormPage key={recipe.id} recipe={recipe} />
}
