import { listRecipes } from '../../services/recipes/recipes'

export default defineEventHandler((event) => {
  const { category, ingredient } = getQuery(event)
  return listRecipes(
    typeof category === 'string' ? category : undefined,
    typeof ingredient === 'string' ? ingredient : undefined
  )
})
