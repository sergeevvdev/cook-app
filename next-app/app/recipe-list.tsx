'use client'

import { ActionIcon, Badge, Card, Text, Title } from '@mantine/core'
import { ChefHat, Image, Pencil } from 'lucide-react'
import Link from 'next/link'
import { CategoryIcon } from './recipe-form'
import { RecipeImage } from './recipe-image'
import type { RecipeCardData, RecipeCategory } from './recipe-types'

export function CategoryBadge({ category }: { category: RecipeCategory }) {
  return (
    <Badge
      variant="light"
      leftSection={
        category.emoji ? (
          <span aria-hidden>{category.emoji}</span>
        ) : category.icon ? (
          <CategoryIcon icon={category.icon} />
        ) : undefined
      }
    >
      {category.name}
    </Badge>
  )
}

export function RecipeList({
  recipes,
  category,
  ingredient
}: {
  recipes: RecipeCardData[]
  category?: string
  ingredient?: string
}) {
  if (!recipes.length) {
    return (
      <main className="recipe-empty">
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
    <main className="recipe-grid" aria-label="Рецепты">
      {recipes.map((recipe) => {
        const href = `/recipes/${encodeURIComponent(recipe.id)}`
        return (
          <article className="recipe-card" key={recipe.id}>
            <Card component={Link} href={href} withBorder padding={0}>
              <div className="recipe-card-photo">
                {recipe.imagePath ? (
                  <RecipeImage src={recipe.imagePath} alt="" />
                ) : (
                  <Image size={44} aria-hidden />
                )}
              </div>
              <div className="recipe-card-label">
                <Title order={2} size="h4" lineClamp={2}>
                  {recipe.title}
                </Title>
                {recipe.category && <CategoryBadge category={recipe.category} />}
              </div>
            </Card>
            <ActionIcon
              component={Link}
              href={`${href}/edit`}
              className="recipe-card-edit"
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
