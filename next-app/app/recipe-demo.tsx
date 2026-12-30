'use client'

import { Anchor, Button, Drawer, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { ArrowLeft, BookOpen, Plus } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CategoryIcon, RecipeForm, type DemoRecipe } from './recipe-form'

function useVisibleViewport() {
  const [dimensions, setDimensions] = useState<{ top: number; height: number }>()
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    // Safari can resize only the visual viewport when the on-screen keyboard opens.
    function update() {
      if (!viewport) return
      setDimensions(
        viewport.scale === 1 ? { top: viewport.offsetTop, height: viewport.height } : undefined
      )
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return dimensions
}

function RecipeSummary({ recipe }: { recipe: DemoRecipe }) {
  return (
    <Paper withBorder p="lg" shadow="xs">
      <Stack gap="xs">
        <Title order={2} size="h3">
          {recipe.title}
        </Title>
        {recipe.category && (
          <Text size="sm" c="dimmed">
            {recipe.categoryEmoji ?? <CategoryIcon icon={recipe.categoryIcon} />} {recipe.category}
          </Text>
        )}
        <Text className="recipe-summary-description">{recipe.description}</Text>
        {recipe.ingredients.length > 0 && (
          <ul className="recipe-summary-ingredients">
            {recipe.ingredients.map(({ id, name, amount, unit }) => (
              <li key={id}>{[name, amount, unit].filter(Boolean).join(' · ')}</li>
            ))}
          </ul>
        )}
      </Stack>
    </Paper>
  )
}

export function RecipeDemo({ standalone = false }: { standalone?: boolean }) {
  const [opened, setOpened] = useState(false)
  const [recipe, setRecipe] = useState<DemoRecipe>()
  const viewport = useVisibleViewport()

  if (standalone && !recipe) {
    return (
      <main className="standalone" style={viewport}>
        <header className="standalone-header">
          <div className="form-width">
            <Group gap="sm">
              <Anchor component={Link} href="/" aria-label="На главную" className="back-link">
                <ArrowLeft size={20} aria-hidden />
              </Anchor>
              <Title order={1} size="h3">
                Новый рецепт
              </Title>
            </Group>
          </div>
        </header>
        <RecipeForm onSave={setRecipe} />
      </main>
    )
  }

  return (
    <main className="demo-page">
      <div className="demo-content">
        <Group align="center" gap="sm" className="demo-title">
          <BookOpen size={24} aria-hidden />
          <Title order={1} size="h2">
            Книга рецептов
          </Title>
        </Group>
        <Group gap="sm">
          <Button
            leftSection={<Plus size={19} aria-hidden />}
            onClick={() => (standalone ? setRecipe(undefined) : setOpened(true))}
          >
            Новый рецепт
          </Button>
          <Anchor component={Link} href={standalone ? '/' : '/recipes/new'} size="sm">
            {standalone ? 'На главную' : 'Открыть отдельной страницей'}
          </Anchor>
        </Group>
        <Text size="sm" c="dimmed">
          Тестовые данные. Рецепт хранится до обновления страницы.
        </Text>
        {recipe && (
          <div role="status">
            <RecipeSummary recipe={recipe} />
          </div>
        )}
      </div>
      <Drawer
        opened={opened}
        onClose={() => setOpened(false)}
        title="Новый рецепт"
        position="bottom"
        size="min(46rem, 100%)"
        closeOnClickOutside={false}
        closeButtonProps={{ 'aria-label': 'Закрыть форму' }}
        classNames={{
          inner: 'recipe-drawer-inner',
          content: 'recipe-drawer',
          header: 'recipe-drawer-header',
          body: 'recipe-drawer-body'
        }}
        styles={{ inner: viewport }}
        removeScrollProps={{ removeScrollBar: false }}
      >
        <RecipeForm
          onCancel={() => setOpened(false)}
          onSave={(value) => {
            setRecipe(value)
            setOpened(false)
          }}
        />
      </Drawer>
    </main>
  )
}
