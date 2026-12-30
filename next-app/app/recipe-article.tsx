'use client'

import { ActionIcon, Button, Group, Modal, Text, Title } from '@mantine/core'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { RecipeImage } from './recipe-image'
import { CategoryBadge } from './recipe-list'
import { recipeRequest, type RecipeDetails } from './recipe-types'

export function RecipeArticle({
  recipe,
  children
}: {
  recipe: RecipeDetails
  children: ReactNode
}) {
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [failure, setFailure] = useState('')
  const url = `/api/recipes/${encodeURIComponent(recipe.id)}`

  async function remove() {
    setDeleting(true)
    setFailure('')
    try {
      await recipeRequest(url, { method: 'DELETE' })
      router.push('/')
      router.refresh()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Не удалось удалить рецепт')
      setDeleting(false)
    }
  }

  return (
    <main className="recipe-article">
      <header className="recipe-article-header">
        <div className="form-width">
          <Group wrap="nowrap" gap="xs">
            <ActionIcon
              component={Link}
              href="/"
              aria-label="На главную"
              variant="subtle"
              color="gray"
              size={42}
            >
              <ArrowLeft size={20} aria-hidden />
            </ActionIcon>
            <Title className="recipe-article-title" order={1} size="h3" lineClamp={1}>
              {recipe.title}
            </Title>
            <Button
              component={Link}
              href={`/recipes/${encodeURIComponent(recipe.id)}/edit`}
              variant="default"
              className="article-action"
              leftSection={<Pencil size={18} aria-hidden />}
              aria-label="Редактировать"
            >
              <span>Редактировать</span>
            </Button>
            <Button
              variant="light"
              color="red"
              className="article-action"
              leftSection={<Trash2 size={18} aria-hidden />}
              aria-label="Удалить"
              onClick={() => setConfirm(true)}
            >
              <span>Удалить</span>
            </Button>
          </Group>
        </div>
      </header>
      <div className="form-width recipe-article-content">
        {recipe.imagePath && (
          <RecipeImage src={recipe.imagePath} alt={recipe.title} className="recipe-article-photo" />
        )}
        {recipe.category && <CategoryBadge category={recipe.category} />}
        {!!recipe.ingredients.length && (
          <section>
            <Title order={2} size="h4">
              Ингредиенты
            </Title>
            <ul className="recipe-article-ingredients">
              {recipe.ingredients.map(({ name, amount, unit }, index) => (
                <li key={index}>
                  {name}
                  {amount || unit ? `, ${[amount, unit].filter(Boolean).join(' ')}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="recipe-markdown">{children}</div>
      </div>
      <Modal
        opened={confirm}
        onClose={() => {
          if (!deleting) setConfirm(false)
        }}
        title="Удалить рецепт?"
        closeButtonProps={{ 'aria-label': 'Закрыть', disabled: deleting }}
        centered
      >
        <Text>Это действие нельзя отменить.</Text>
        {failure && (
          <Text c="red" role="alert">
            {failure}
          </Text>
        )}
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)} disabled={deleting}>
            Отмена
          </Button>
          <Button color="red" loading={deleting} onClick={remove}>
            Удалить
          </Button>
        </Group>
      </Modal>
    </main>
  )
}
