import { ActionIcon, Autocomplete, Button, Popover, type OptionsFilter } from '@mantine/core'
import { useState } from 'react'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON, categoryNameKey } from '@/domain/recipe/categories'
import type { RecipeCategory } from '@/domain/recipe/types'
import { CategoryIcon } from '@/domain/recipe/ui'
import styles from './recipe-editor.module.css'

const filterCategories: OptionsFilter = ({ options, search }) => {
  const query = categoryNameKey(search)
  return options
    .filter((item) => 'label' in item && categoryNameKey(item.label).includes(query))
    .slice(0, 20)
}

export function CategoryPicker({
  category,
  categoryIcon,
  categories,
  portal,
  onChange
}: {
  category: string
  categoryIcon?: string
  categories: RecipeCategory[]
  portal: HTMLDivElement | null
  onChange: (category: string, icon: string | undefined) => void
}) {
  const [iconsOpened, setIconsOpened] = useState(false)
  const categoryNames = categories.map(({ name }) => name)

  const categoryKey = categoryNameKey(category)
  const existingCategory = categories.find(({ name }) => categoryNameKey(name) === categoryKey)
  const selectedIcon = categoryIcon ?? existingCategory?.icon ?? DEFAULT_CATEGORY_ICON
  const categoryEmoji = categoryIcon === undefined ? existingCategory?.emoji : undefined
  const portalProps = portal ? { target: portal } : undefined
  const comboboxProps = { portalProps, withinPortal: Boolean(portal), zIndex: 5 }

  function updateCategory(value: string) {
    const changed = categoryNameKey(value) !== categoryKey
    if (changed) setIconsOpened(false)
    onChange(value, changed ? undefined : categoryIcon)
  }

  function chooseIcon(icon: string) {
    onChange(category, icon)
    setIconsOpened(false)
  }

  return (
    <>
      <Autocomplete
        label="Категория"
        placeholder="Найти или ввести категорию"
        description={
          categoryKey && !existingCategory
            ? 'Новая категория будет добавлена при сохранении'
            : undefined
        }
        inputWrapperOrder={['label', 'input', 'description', 'error']}
        value={category}
        onChange={updateCategory}
        data={categoryNames}
        filter={filterCategories}
        comboboxProps={comboboxProps}
        maxLength={80}
        maxDropdownHeight={180}
        size="md"
      />
      <Popover
        opened={iconsOpened}
        onChange={setIconsOpened}
        position="bottom-end"
        withinPortal={Boolean(portal)}
        portalProps={portalProps}
        zIndex={5}
        trapFocus
        returnFocus
      >
        <Popover.Target>
          <ActionIcon
            className={styles['category-trigger']}
            variant="default"
            size={42}
            disabled={!categoryKey}
            aria-label="Выбрать иконку категории"
            onClick={() => setIconsOpened(!iconsOpened)}
          >
            {categoryEmoji ? (
              <span aria-hidden>{categoryEmoji}</span>
            ) : (
              <CategoryIcon icon={selectedIcon} />
            )}
          </ActionIcon>
        </Popover.Target>
        <Popover.Dropdown className={styles['icon-popover']}>
          <div className={styles['icon-grid']} role="group" aria-label="Иконки категории">
            {CATEGORY_ICONS.map(({ icon, label }) => (
              <ActionIcon
                key={icon}
                variant={selectedIcon === icon ? 'light' : 'subtle'}
                color={selectedIcon === icon ? 'teal' : 'gray'}
                size={40}
                aria-label={label}
                aria-pressed={selectedIcon === icon}
                title={label}
                onClick={() => chooseIcon(icon)}
              >
                <CategoryIcon icon={icon} />
              </ActionIcon>
            ))}
          </div>
          <Button
            fullWidth
            mt="xs"
            variant="default"
            leftSection={<CategoryIcon />}
            onClick={() => chooseIcon('')}
          >
            По умолчанию
          </Button>
        </Popover.Dropdown>
      </Popover>
    </>
  )
}
