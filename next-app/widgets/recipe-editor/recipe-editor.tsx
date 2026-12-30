'use client'

import { Button, Checkbox, FileInput, Group, Stack, Text, TextInput } from '@mantine/core'
import { Check, ImagePlus } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Editor } from '@tiptap/react'
import { RecipeImage } from '@/domain/recipe/ui'
import layout from '@/shared/ui/layout.module.css'
import { CategoryPicker } from './category-picker'
import { RecipeDescriptionEditor } from './description-editor'
import { IngredientRows, initialIngredientRows } from './ingredient-rows'
import { saveRecipe } from './save-recipe'
import type { RecipeEditorProps } from './types'
import styles from './recipe-editor.module.css'

export function RecipeEditor({
  recipe,
  catalogs,
  onSaved,
  onCancel,
  onSaving,
  onIngredientSelected
}: RecipeEditorProps) {
  const [title, setTitle] = useState(recipe?.title ?? '')
  const [description, setDescription] = useState(recipe?.description ?? '')
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [removeImage, setRemoveImage] = useState(false)
  const [category, setCategory] = useState(recipe?.category?.name ?? '')
  const [categoryIcon, setCategoryIcon] = useState<string>()
  const [rows, setRows] = useState(() => initialIngredientRows(recipe?.ingredients ?? []))
  const [portal, setPortal] = useState<HTMLDivElement | null>(null)
  const [saving, setSaving] = useState(false)
  const pending = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const visiblePhoto = photoUrl || (!removeImage && recipe?.imagePath)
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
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
      const id = await saveRecipe(
        {
          title,
          description,
          category,
          categoryIcon,
          photo,
          removeImage,
          ingredients: rows.map(({ name, amount, unit }) => ({ name, amount, unit }))
        },
        recipe?.id
      )
      onSaved(id)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Не удалось сохранить рецепт')
    } finally {
      pending.current = false
      setSaving(false)
      onSaving?.(false)
    }
  }

  return (
    <form className={styles['recipe-form']} onSubmit={submit} noValidate>
      <div className={styles['form-scroll']}>
        <Stack className={styles['form-fields'] + ' ' + layout.width} gap="lg">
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
          <div className={styles['recipe-details']}>
            <CategoryPicker
              category={category}
              categoryIcon={categoryIcon}
              categories={catalogs.categories}
              portal={portal}
              onChange={(name, icon) => {
                setCategory(name)
                setCategoryIcon(icon)
              }}
            />
            <FileInput
              className={styles['photo-input']}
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
              className={styles['photo-preview']}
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

          <IngredientRows
            rows={rows}
            setRows={setRows}
            names={catalogs.ingredientNames}
            units={catalogs.units}
            portal={portal}
            onIngredientSelected={onIngredientSelected}
          />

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
      <footer className={styles['form-footer']}>
        <Group className={layout.width} gap="sm">
          <Button
            type="submit"
            loading={saving}
            leftSection={<Check size={18} aria-hidden />}
            size="md"
          >
            {recipe ? 'Сохранить' : 'Добавить'}
          </Button>
          <Button variant="default" size="md" onClick={onCancel} disabled={saving}>
            Отмена
          </Button>
        </Group>
      </footer>
      <div ref={setPortal} />
    </form>
  )
}
