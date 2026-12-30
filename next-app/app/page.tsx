import { listRecipes } from '@/server/recipes'
import { RecipeList } from '@/widgets/recipe-list'

type Search = Promise<{ category?: string | string[]; ingredient?: string | string[] }>

export default async function Home({ searchParams }: { searchParams: Search }) {
  const query = await searchParams
  const category = typeof query.category === 'string' ? query.category : undefined
  const ingredient = typeof query.ingredient === 'string' ? query.ingredient : undefined
  return (
    <RecipeList
      recipes={listRecipes(category, ingredient)}
      category={category}
      ingredient={ingredient}
    />
  )
}
