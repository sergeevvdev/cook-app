import { notFound } from 'next/navigation'
import Markdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'
import { getRecipe } from '../../../server/recipes'
import { RecipeArticle } from '../../recipe-article'

const recipeMarkdown = { ...defaultSchema, tagNames: [...(defaultSchema.tagNames ?? []), 'u'] }

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const recipe = getRecipe((await params).id)
  if (!recipe) notFound()
  return (
    <RecipeArticle recipe={recipe}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, recipeMarkdown]]}
      >
        {recipe.description}
      </Markdown>
    </RecipeArticle>
  )
}
