import { notFound } from 'next/navigation'
import { RecipeDetailsPage } from '@/app/_components/recipe-details-page'
import { getRecipe } from '@/server/recipes'
import { RecipeMarkdown } from '@/widgets/recipe-details/server'

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const recipe = getRecipe((await params).id)
  if (!recipe) notFound()
  return (
    <RecipeDetailsPage recipe={recipe}>
      <RecipeMarkdown description={recipe.description} />
    </RecipeDetailsPage>
  )
}
