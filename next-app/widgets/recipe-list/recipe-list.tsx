'use client'

import { ActionIcon, Card, Text, Title } from '@mantine/core'
import { ChefHat, Image, Pencil } from 'lucide-react'
import Link from 'next/link'
import { CategoryBadge, RecipeImage } from '@/domain/recipe/ui'
import styles from './recipe-list.module.css'
import layout from '@/shared/ui/layout.module.css'
import type { RecipeSummary } from '@/domain/recipe/types'

export function RecipeList({
  recipes,
  category,
  ingredient
}: {
  recipes: RecipeSummary[]
  category?: string
  ingredient?: string
}) {
  if (!recipes.length) {
    return (
      <main className={layout.empty}>
        <ChefHat size={54} aria-hidden />
        <Text size="lg">
          {ingredient
            ? `Нет рецептов с ингредиентом «${ingredient}»`
            : category
              ? 'Пока нет рецептов в этой категории'
              : 'Пока нет рецептов'}
        </Text>
      </main>
    )
  }

  return (
    <main className={styles['recipe-grid']} aria-label="Рецепты">
      {recipes.map((recipe) => {
        const href = `/recipes/${encodeURIComponent(recipe.id)}`
        return (
          <article className={styles['recipe-card']} key={recipe.id}>
            <Card component={Link} href={href} withBorder padding={0}>
              <div className={styles['recipe-card-photo']}>
                {recipe.imagePath ? (
                  <RecipeImage src={recipe.imagePath} alt="" />
                ) : (
                  <Image size={44} aria-hidden />
                )}
              </div>
              <div className={styles['recipe-card-label']}>
                <Title order={2} size="h4" lineClamp={2}>
                  {recipe.title}
                </Title>
                {recipe.category && <CategoryBadge category={recipe.category} />}
              </div>
            </Card>
            <ActionIcon
              component={Link}
              href={`${href}/edit`}
              className={styles['recipe-card-edit']}
              variant="default"
              size={38}
              aria-label={`Редактировать «${recipe.title}»`}
            >
              <Pencil size={18} aria-hidden />
            </ActionIcon>
          </article>
        )
      })}
    </main>
  )
}
