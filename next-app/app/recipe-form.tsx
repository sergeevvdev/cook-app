'use client'

import {
  ActionIcon,
  Autocomplete,
  Button,
  FileInput,
  Group,
  NativeSelect,
  Popover,
  Stack,
  Textarea,
  TextInput,
  type OptionsFilter
} from '@mantine/core'
import {
  Apple,
  Beef,
  CakeSlice,
  Carrot,
  ChefHat,
  Check,
  Coffee,
  CookingPot,
  Croissant,
  EggFried,
  Fish,
  Folder,
  ImagePlus,
  Milk,
  Pizza,
  Plus,
  Salad,
  Sandwich,
  Soup,
  Trash2,
  type LucideIcon
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  CATEGORY_ICONS,
  DEFAULT_CATEGORY_ICON,
  categoryNameKey
} from '../../shared/utils/categories'
import {
  INGREDIENT_UNITS,
  MAX_RECIPE_INGREDIENTS,
  ingredientNameKey
} from '../../shared/utils/ingredients'
import type { RecipeIngredient } from '../../shared/types/ingredients'
import { categories, ingredientNames } from './recipe-fixtures'

const icons: Record<string, LucideIcon> = {
  'i-lucide-folder': Folder,
  'i-lucide-chef-hat': ChefHat,
  'i-lucide-cooking-pot': CookingPot,
  'i-lucide-soup': Soup,
  'i-lucide-salad': Salad,
  'i-lucide-sandwich': Sandwich,
  'i-lucide-pizza': Pizza,
  'i-lucide-egg-fried': EggFried,
  'i-lucide-fish': Fish,
  'i-lucide-beef': Beef,
  'i-lucide-carrot': Carrot,
  'i-lucide-apple': Apple,
  'i-lucide-cake-slice': CakeSlice,
  'i-lucide-croissant': Croissant,
  'i-lucide-milk': Milk,
  'i-lucide-coffee': Coffee
}
const categoryNames = categories.map(({ name }) => name)
const commonAmounts = [
  '¼',
  '½',
  '¾',
  ...Array.from({ length: 10 }, (_, index) => String(index + 1))
]
const customAmountValue = 'custom'

type IngredientRow = RecipeIngredient & { id: number; customAmount: boolean }
export type DemoRecipe = {
  title: string
  description: string
  category: string
  categoryIcon?: string
  categoryEmoji?: string
  ingredients: IngredientRow[]
}

export function CategoryIcon({ icon }: { icon?: string }) {
  const Icon = (icon && icons[icon]) || Folder
  return <Icon size={20} aria-hidden />
}

function newIngredient(id: number): IngredientRow {
  return { id, name: '', amount: '', unit: '', customAmount: false }
}

const filterIngredients: OptionsFilter = ({ options, search }) => {
  const query = ingredientNameKey(search)
  return query.length < 3
    ? []
    : options
        .filter((item) => 'label' in item && ingredientNameKey(item.label).includes(query))
        .slice(0, 12)
}

const filterCategories: OptionsFilter = ({ options, search }) => {
  const query = categoryNameKey(search)
  return options
    .filter((item) => 'label' in item && categoryNameKey(item.label).includes(query))
    .slice(0, 20)
}

export function RecipeForm({
  onSave,
  onCancel
}: {
  onSave: (recipe: DemoRecipe) => void
  onCancel?: () => void
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [category, setCategory] = useState('')
  const [categoryIcon, setCategoryIcon] = useState<string>()
  const [iconsOpened, setIconsOpened] = useState(false)
  const [rows, setRows] = useState([newIngredient(0)])
  const [portal, setPortal] = useState<HTMLDivElement | null>(null)
  const nextRowId = useRef(1)
  const focusRowId = useRef<number | null>(null)
  const ingredientInputs = useRef(new Map<number, HTMLInputElement>())

  const categoryKey = categoryNameKey(category)
  const existingCategory = categories.find(({ name }) => categoryNameKey(name) === categoryKey)
  const selectedIcon = categoryIcon ?? existingCategory?.icon ?? DEFAULT_CATEGORY_ICON
  const categoryEmoji = categoryIcon === undefined ? existingCategory?.emoji : undefined
  const portalProps = portal ? { target: portal } : undefined
  const comboboxProps = { portalProps, withinPortal: Boolean(portal), zIndex: 5 }
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const titleInput = useRef<HTMLInputElement>(null)
  const descriptionInput = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!photo) {
      setPhotoUrl('')
      return
    }

    const url = URL.createObjectURL(photo)
    setPhotoUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  useEffect(() => {
    if (focusRowId.current === null) return
    ingredientInputs.current.get(focusRowId.current)?.focus()
    focusRowId.current = null
  }, [rows])

  function updateRow(id: number, patch: Partial<RecipeIngredient & { customAmount: boolean }>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function addRow() {
    const row = newIngredient(nextRowId.current++)
    focusRowId.current = row.id
    setRows((current) => (current.length < MAX_RECIPE_INGREDIENTS ? [...current, row] : current))
  }

  function removeRow(id: number) {
    setRows((current) =>
      current.length > 1 ? current.filter((row) => row.id !== id) : [newIngredient(id)]
    )
  }

  function updateCategory(value: string) {
    if (categoryNameKey(value) !== categoryKey) {
      setCategoryIcon(undefined)
      setIconsOpened(false)
    }
    setCategory(value)
  }

  function chooseIcon(icon: string) {
    setCategoryIcon(icon)
    setIconsOpened(false)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = {
      title: title.trim() ? undefined : 'Введите название',
      description: description.trim() ? undefined : 'Введите описание'
    }
    setErrors(validation)
    if (validation.title || validation.description) {
      const field = validation.title ? titleInput.current : descriptionInput.current
      field?.focus()
      return
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      categoryIcon: selectedIcon || DEFAULT_CATEGORY_ICON,
      categoryEmoji,
      ingredients: rows.filter(({ name }) => name.trim())
    })
  }

  return (
    <form className="recipe-form" onSubmit={submit} noValidate>
      <div className="form-scroll">
        <Stack className="form-fields form-width" gap="lg">
          <TextInput
            ref={titleInput}
            label="Название"
            placeholder="Например, овсяная каша"
            required
            size="md"
            value={title}
            error={errors.title}
            onChange={(event) => {
              setTitle(event.currentTarget.value)
              if (errors.title) setErrors({ ...errors, title: undefined })
            }}
          />
          <div className="recipe-details">
            <Autocomplete
              className="category-input"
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
                  className="category-trigger"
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
              <Popover.Dropdown className="icon-popover">
                <div className="icon-grid" role="group" aria-label="Иконки категории">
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
            <FileInput
              className="photo-input"
              label="Фото"
              placeholder="Выбрать фотографию"
              accept="image/*"
              value={photo}
              onChange={setPhoto}
              leftSection={<ImagePlus size={19} aria-hidden />}
              clearButtonProps={{ 'aria-label': 'Убрать фотографию' }}
              clearable
              size="md"
            />
          </div>
          {photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- Local file preview uses a blob URL.
            <img className="photo-preview" src={photoUrl} alt="Предпросмотр фотографии рецепта" />
          )}

          <fieldset className="ingredients">
            <legend>Ингредиенты</legend>
            <Stack gap="xs">
              {rows.map((row, index) => (
                <div className="ingredient-row" key={row.id}>
                  <Autocomplete
                    ref={(input) => {
                      if (input) ingredientInputs.current.set(row.id, input)
                      else ingredientInputs.current.delete(row.id)
                    }}
                    className="ingredient-name"
                    aria-label={`Название ингредиента ${index + 1}`}
                    placeholder="Ингредиент"
                    data={ingredientNames}
                    filter={filterIngredients}
                    comboboxProps={comboboxProps}
                    value={row.name}
                    onChange={(name) => updateRow(row.id, { name })}
                    maxLength={120}
                    maxDropdownHeight={180}
                    size="md"
                  />
                  <div className="ingredient-amount">
                    <NativeSelect
                      aria-label={`Количество ингредиента ${index + 1}`}
                      value={row.customAmount ? customAmountValue : row.amount}
                      onChange={(event) => {
                        const value = event.currentTarget.value
                        const customAmount = value === customAmountValue
                        updateRow(row.id, { customAmount, amount: customAmount ? '' : value })
                      }}
                      data={[
                        { value: '', label: 'Количество' },
                        ...commonAmounts,
                        { value: customAmountValue, label: 'Другое…' }
                      ]}
                      size="md"
                    />
                    {row.customAmount && (
                      <TextInput
                        mt="xs"
                        aria-label={`Своё количество ингредиента ${index + 1}`}
                        value={row.amount}
                        onChange={(event) =>
                          updateRow(row.id, { amount: event.currentTarget.value })
                        }
                        size="md"
                      />
                    )}
                  </div>
                  <NativeSelect
                    className="ingredient-unit"
                    aria-label={`Единица ингредиента ${index + 1}`}
                    value={row.unit}
                    onChange={(event) => updateRow(row.id, { unit: event.currentTarget.value })}
                    data={[{ value: '', label: 'Единица' }, ...INGREDIENT_UNITS]}
                    size="md"
                  />
                  <ActionIcon
                    className="ingredient-delete"
                    variant="subtle"
                    color="gray"
                    size={42}
                    aria-label={`Удалить ингредиент ${index + 1}`}
                    onClick={() => removeRow(row.id)}
                  >
                    <Trash2 size={19} aria-hidden />
                  </ActionIcon>
                </div>
              ))}
            </Stack>
            <Button
              mt="sm"
              variant="light"
              leftSection={<Plus size={18} aria-hidden />}
              disabled={rows.length >= MAX_RECIPE_INGREDIENTS}
              onClick={addRow}
            >
              Добавить ингредиент
            </Button>
          </fieldset>

          <Textarea
            ref={descriptionInput}
            label="Описание"
            placeholder="Опишите процесс приготовления..."
            minRows={4}
            required
            size="md"
            value={description}
            error={errors.description}
            onChange={(event) => {
              setDescription(event.currentTarget.value)
              if (errors.description) setErrors({ ...errors, description: undefined })
            }}
          />
        </Stack>
      </div>
      <footer className="form-footer">
        <Group className="form-width" gap="sm">
          <Button type="submit" leftSection={<Check size={18} aria-hidden />} size="md">
            Добавить
          </Button>
          {onCancel ? (
            <Button variant="default" size="md" onClick={onCancel}>
              Отмена
            </Button>
          ) : (
            <Button component={Link} href="/" variant="default" size="md">
              Отмена
            </Button>
          )}
        </Group>
      </footer>
      <div ref={setPortal} />
    </form>
  )
}
