'use client'

import {
  ActionIcon,
  Autocomplete,
  Button,
  Checkbox,
  FileInput,
  Group,
  NativeSelect,
  Popover,
  Stack,
  Text,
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
  GripVertical,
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
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import type { Editor } from '@tiptap/react'
import {
  CATEGORY_ICONS,
  DEFAULT_CATEGORY_ICON,
  categoryNameKey
} from '../../shared/utils/categories'
import { MAX_RECIPE_INGREDIENTS, ingredientNameKey } from '../../shared/utils/ingredients'
import type { RecipeIngredient } from '../../shared/types/ingredients'
import { RecipeImage } from './recipe-image'
import { RecipeDescriptionEditor } from './recipe-description-editor'
import { recipeRequest, type RecipeDetails } from './recipe-types'
import { useCookbook } from './cookbook-context'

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
const commonAmounts = [
  '¼',
  '½',
  '¾',
  ...Array.from({ length: 10 }, (_, index) => String(index + 1))
]
const customAmountValue = 'custom'

type IngredientRow = RecipeIngredient & { id: number; customAmount: boolean }
export function CategoryIcon({ icon }: { icon?: string | null }) {
  const Icon = (icon && icons[icon]) || Folder
  return <Icon size={20} aria-hidden />
}

function newIngredient(id: number, ingredient?: RecipeIngredient): IngredientRow {
  return {
    id,
    name: ingredient?.name ?? '',
    unit: ingredient?.unit ?? '',
    amount: ingredient?.amount ?? '',
    customAmount: Boolean(ingredient?.amount && !commonAmounts.includes(ingredient.amount))
  }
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
  recipe,
  onSave,
  onCancel,
  disabled,
  onSaving
}: {
  recipe?: RecipeDetails
  onSave: (id: string) => void
  onCancel?: () => void
  disabled?: boolean
  onSaving?: (saving: boolean) => void
}) {
  const { categories, ingredientNames, units, selectSurpriseIngredient } = useCookbook()
  const [title, setTitle] = useState(recipe?.title ?? '')
  const [description, setDescription] = useState(recipe?.description ?? '')
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [removeImage, setRemoveImage] = useState(false)
  const [category, setCategory] = useState(recipe?.category?.name ?? '')
  const [categoryIcon, setCategoryIcon] = useState<string>()
  const [iconsOpened, setIconsOpened] = useState(false)
  const [rows, setRows] = useState(() =>
    recipe?.ingredients.length
      ? recipe.ingredients.map((ingredient, index) => newIngredient(index, ingredient))
      : [newIngredient(0)]
  )
  const [portal, setPortal] = useState<HTMLDivElement | null>(null)
  const [saving, setSaving] = useState(false)
  const pending = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const nextRowId = useRef(rows.length)
  const focusRowId = useRef<number | null>(null)
  const ingredientInputs = useRef(new Map<number, HTMLInputElement>())
  const ingredientList = useRef<HTMLFieldSetElement>(null)
  const drag = useRef<{ id: number; target: number; startY: number } | null>(null)
  const [dragTarget, setDragTarget] = useState<number>()
  const visiblePhoto = photoUrl || (!removeImage && recipe?.imagePath)
  const categoryNames = categories.map(({ name }) => name)

  const categoryKey = categoryNameKey(category)
  const existingCategory = categories.find(({ name }) => categoryNameKey(name) === categoryKey)
  const selectedIcon = categoryIcon ?? existingCategory?.icon ?? DEFAULT_CATEGORY_ICON
  const categoryEmoji = categoryIcon === undefined ? existingCategory?.emoji : undefined
  const portalProps = portal ? { target: portal } : undefined
  const comboboxProps = { portalProps, withinPortal: Boolean(portal), zIndex: 5 }
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const titleInput = useRef<HTMLInputElement>(null)
  const descriptionEditor = useRef<Editor | null>(null)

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

  function moveRow(id: number, target: number) {
    if (id === target) return
    setRows((current) => {
      const row = current.find((item) => item.id === id)
      const targetIndex = current.findIndex((item) => item.id === target)
      if (!row || targetIndex < 0) return current
      const next = current.filter((item) => item.id !== id)
      next.splice(targetIndex, 0, row)
      return next
    })
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, id: number) {
    if (event.button !== 0 || !event.isPrimary) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id, target: id, startY: event.clientY }
  }

  function updateDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current
    if (!active || Math.abs(event.clientY - active.startY) < 6) return
    const row = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest('[data-ingredient-row]')
    if (row && ingredientList.current?.contains(row)) {
      active.target = Number(row.getAttribute('data-ingredient-row'))
      setDragTarget(active.target)
    }
  }

  function endDrag(commit = false) {
    const active = drag.current
    drag.current = null
    setDragTarget(undefined)
    if (commit && active) moveRow(active.id, active.target)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || disabled) return
    const validation = {
      title: title.trim() ? undefined : 'Введите название',
      description: description.trim() ? undefined : 'Введите описание'
    }
    setErrors(validation)
    if (validation.title || validation.description) {
      if (validation.title) titleInput.current?.focus()
      else descriptionEditor.current?.commands.focus()
      return
    }

    pending.current = true
    setSaving(true)
    onSaving?.(true)
    setSubmitError('')
    try {
      const form = new FormData()
      form.set('title', title.trim())
      form.set('description', description.trim())
      form.set('category', category)
      form.set(
        'ingredients',
        JSON.stringify(rows.map(({ name, amount, unit }) => ({ name, amount, unit })))
      )
      if (categoryIcon !== undefined) form.set('categoryIcon', categoryIcon)
      if (photo) form.set('image', photo)
      if (removeImage) form.set('removeImage', 'true')
      const data = await recipeRequest(
        recipe ? `/api/recipes/${encodeURIComponent(recipe.id)}` : '/api/recipes',
        {
          method: recipe ? 'PUT' : 'POST',
          body: form
        }
      )
      onSave(recipe?.id ?? data.id)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Не удалось сохранить рецепт')
    } finally {
      pending.current = false
      setSaving(false)
      onSaving?.(false)
    }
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
              onChange={(file) => {
                setPhoto(file)
                if (file) setRemoveImage(false)
              }}
              leftSection={<ImagePlus size={19} aria-hidden />}
              clearButtonProps={{ 'aria-label': 'Убрать фотографию' }}
              clearable
              size="md"
            />
          </div>
          {visiblePhoto && (
            <RecipeImage
              className="photo-preview"
              src={visiblePhoto}
              alt="Предпросмотр фотографии рецепта"
            />
          )}
          {recipe?.imagePath && !photo && (
            <Checkbox
              label="Удалить текущее фото"
              checked={removeImage}
              onChange={(event) => setRemoveImage(event.currentTarget.checked)}
            />
          )}

          <fieldset className="ingredients" ref={ingredientList}>
            <legend>Ингредиенты</legend>
            <Stack gap="xs">
              {rows.map((row, index) => (
                <div
                  className="ingredient-row"
                  key={row.id}
                  data-ingredient-row={row.id}
                  data-drag-target={dragTarget === row.id || undefined}
                >
                  <ActionIcon
                    className="ingredient-grip"
                    variant="subtle"
                    color="gray"
                    size={42}
                    disabled={rows.length === 1}
                    aria-label={`Переместить ингредиент ${index + 1} (стрелки вверх и вниз)`}
                    onPointerDown={(event) => startDrag(event, row.id)}
                    onPointerMove={updateDrag}
                    onPointerUp={() => endDrag(true)}
                    onPointerCancel={() => endDrag()}
                    onLostPointerCapture={() => endDrag()}
                    onKeyDown={(event) => {
                      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
                      event.preventDefault()
                      const target = rows[index + (event.key === 'ArrowUp' ? -1 : 1)]
                      if (target) moveRow(row.id, target.id)
                    }}
                  >
                    <GripVertical size={19} aria-hidden />
                  </ActionIcon>
                  <Autocomplete
                    ref={(input) => {
                      if (input) ingredientInputs.current.set(row.id, input)
                      else ingredientInputs.current.delete(row.id)
                    }}
                    className="ingredient-name"
                    aria-label={`Название ингредиента ${index + 1}`}
                    placeholder="Ингредиент"
                    data={ingredientNames}
                    onOptionSubmit={selectSurpriseIngredient}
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
                    data={[{ value: '', label: 'Единица' }, ...units]}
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

          <RecipeDescriptionEditor
            value={description}
            editorRef={descriptionEditor}
            portal={portal}
            error={errors.description}
            onChange={(value) => {
              setDescription(value)
              if (errors.description) setErrors({ ...errors, description: undefined })
            }}
          />
          {submitError && (
            <Text c="red" role="alert">
              {submitError}
            </Text>
          )}
        </Stack>
      </div>
      <footer className="form-footer">
        <Group className="form-width" gap="sm">
          <Button
            type="submit"
            loading={saving}
            disabled={disabled}
            leftSection={<Check size={18} aria-hidden />}
            size="md"
          >
            {recipe ? 'Сохранить' : 'Добавить'}
          </Button>
          {onCancel ? (
            <Button variant="default" size="md" onClick={onCancel} disabled={saving}>
              Отмена
            </Button>
          ) : (
            <Button
              component={Link}
              href={recipe ? `/recipes/${encodeURIComponent(recipe.id)}` : '/'}
              variant="default"
              size="md"
            >
              Отмена
            </Button>
          )}
        </Group>
      </footer>
      <div ref={setPortal} />
    </form>
  )
}
