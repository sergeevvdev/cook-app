'use client'

import { Anchor, Group, Title } from '@mantine/core'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { RecipeForm } from './recipe-form'
import type { RecipeDetails } from './recipe-types'
import { useVisibleViewport } from './use-visible-viewport'

export function RecipeFormPage({ recipe }: { recipe?: RecipeDetails }) {
  const router = useRouter()
  const viewport = useVisibleViewport()
  const back = recipe ? `/recipes/${encodeURIComponent(recipe.id)}` : '/'

  return (
    <main className="standalone" style={viewport}>
      <header className="standalone-header">
        <div className="form-width">
          <Group gap="sm">
            <Anchor
              component={Link}
              href={back}
              aria-label={recipe ? 'К рецепту' : 'На главную'}
              className="back-link"
            >
              <ArrowLeft size={20} aria-hidden />
            </Anchor>
            <Title order={1} size="h3">
              {recipe ? 'Редактирование' : 'Новый рецепт'}
            </Title>
          </Group>
        </div>
      </header>
      <RecipeForm
        recipe={recipe}
        onSave={(id) => {
          router.push(recipe ? `/recipes/${encodeURIComponent(id)}` : '/')
          router.refresh()
        }}
      />
    </main>
  )
}
