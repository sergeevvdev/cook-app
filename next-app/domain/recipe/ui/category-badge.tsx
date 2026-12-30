import { Badge } from '@mantine/core'
import type { RecipeCategory } from '../types'
import { CategoryIcon } from './category-icon'
import styles from './category-badge.module.css'

export function CategoryBadge({ category }: { category: RecipeCategory }) {
  return (
    <Badge
      variant="light"
      classNames={{ root: styles.badge, section: styles.section }}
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
