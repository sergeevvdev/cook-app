'use client'

import { Anchor, Group, Title } from '@mantine/core'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { RecipeDetails } from '@/domain/recipe/types'
import { useVisibleViewport } from '@/shared/ui/use-visible-viewport'
import layout from '@/shared/ui/layout.module.css'
import { RecipeEditor, type RecipeEditorCatalogs } from '@/widgets/recipe-editor'
import { availableIngredientNames, useIngredientSurprise } from '../_lib/ingredient-surprise'
import styles from './recipe-editor-page.module.css'

export function RecipeEditorPage({
  recipe,
  catalogs
}: {
  recipe?: RecipeDetails
  catalogs: RecipeEditorCatalogs
}) {
  const { available, onIngredientSelected } = useIngredientSurprise()
  const router = useRouter()
  const viewport = useVisibleViewport()
  const back = recipe ? `/recipes/${encodeURIComponent(recipe.id)}` : '/'

  return (
    <main className={styles['standalone']} style={viewport}>
      <header className={styles['standalone-header']}>
        <div className={layout.width}>
          <Group gap="sm">
            <Anchor
              component={Link}
              href={back}
              aria-label={recipe ? 'К рецепту' : 'На главную'}
              className={styles['back-link']}
            >
              <ArrowLeft size={20} aria-hidden />
            </Anchor>
            <Title order={1} size="h3">
              {recipe ? 'Редактирование' : 'Новый рецепт'}
            </Title>
          </Group>
        </div>
      </header>
      <RecipeEditor
        recipe={recipe}
        catalogs={{
          ...catalogs,
          ingredientNames: availableIngredientNames(catalogs.ingredientNames, available)
        }}
        onIngredientSelected={onIngredientSelected}
        onCancel={() => router.push(back)}
        onSaved={(id) => {
          router.push(recipe ? `/recipes/${encodeURIComponent(id)}` : '/')
          router.refresh()
        }}
      />
    </main>
  )
}
