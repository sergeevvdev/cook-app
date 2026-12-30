import Markdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'

const recipeMarkdown = { ...defaultSchema, tagNames: [...(defaultSchema.tagNames ?? []), 'u'] }

export function RecipeMarkdown({ description }: { description: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, recipeMarkdown]]}
    >
      {description}
    </Markdown>
  )
}
