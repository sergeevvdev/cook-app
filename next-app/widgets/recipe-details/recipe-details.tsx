'use client'

import { ActionIcon, Button, Group, Modal, Text, Title } from '@mantine/core'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import type { RecipeDetails as RecipeDetailsData } from '@/domain/recipe/types'
import { CategoryBadge, RecipeImage } from '@/domain/recipe/ui'
import layout from '@/shared/ui/layout.module.css'
import { deleteRecipe } from './delete-recipe'
import styles from './recipe-details.module.css'

export function RecipeDetails({
  recipe,
  onDeleted,
  children
}: {
  recipe: RecipeDetailsData
  onDeleted: () => void
  children: ReactNode
}) {
  const [confirm, setConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [failure, setFailure] = useState('')

  async function remove() {
    setDeleting(true)
    setFailure('')
    try {
      await deleteRecipe(recipe.id)
      onDeleted()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Не удалось удалить рецепт')
      setDeleting(false)
    }
  }

  return (
    <main className={styles['recipe-article']}>
      <header className={styles['recipe-article-header']}>
        <div className={layout.width}>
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
            <Title className={styles['recipe-article-title']} order={1} size="h3" lineClamp={1}>
              {recipe.title}
            </Title>
            <Button
              component={Link}
              href={`/recipes/${encodeURIComponent(recipe.id)}/edit`}
              variant="default"
              className={styles['article-action']}
              leftSection={<Pencil size={18} aria-hidden />}
              aria-label="Редактировать"
            >
              <span>Редактировать</span>
            </Button>
            <Button
              variant="light"
              color="red"
              className={styles['article-action']}
              leftSection={<Trash2 size={18} aria-hidden />}
              aria-label="Удалить"
              onClick={() => setConfirm(true)}
            >
              <span>Удалить</span>
            </Button>
          </Group>
        </div>
      </header>
      <div className={layout.width + ' ' + styles['recipe-article-content']}>
        {recipe.imagePath && (
          <RecipeImage
            src={recipe.imagePath}
            alt={recipe.title}
            className={styles['recipe-article-photo']}
          />
        )}
        {recipe.category && <CategoryBadge category={recipe.category} />}
        {!!recipe.ingredients.length && (
          <section>
            <Title order={2} size="h4">
              Ингредиенты
            </Title>
            <ul className={styles['recipe-article-ingredients']}>
              {recipe.ingredients.map(({ name, amount, unit }, index) => (
                <li key={index}>
                  {name}
                  {amount || unit ? `, ${[amount, unit].filter(Boolean).join(' ')}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className={styles['recipe-markdown']}>{children}</div>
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
