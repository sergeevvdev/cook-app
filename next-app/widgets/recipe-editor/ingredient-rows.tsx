import {
  ActionIcon,
  Autocomplete,
  Button,
  NativeSelect,
  Stack,
  TextInput,
  type OptionsFilter
} from '@mantine/core'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type PointerEvent,
  type SetStateAction
} from 'react'
import { ingredientNameKey, MAX_RECIPE_INGREDIENTS } from '@/domain/ingredient/rules'
import type { RecipeIngredient } from '@/domain/ingredient/types'
import type { IngredientRow } from './types'
import styles from './recipe-editor.module.css'

const commonAmounts = [
  '¼',
  '½',
  '¾',
  ...Array.from({ length: 10 }, (_, index) => String(index + 1))
]
const customAmountValue = 'custom'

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

export function initialIngredientRows(ingredients: RecipeIngredient[]) {
  return ingredients.length
    ? ingredients.map((ingredient, index) => newIngredient(index, ingredient))
    : [newIngredient(0)]
}

export function IngredientRows({
  rows,
  setRows,
  names,
  units,
  portal,
  onIngredientSelected
}: {
  rows: IngredientRow[]
  setRows: Dispatch<SetStateAction<IngredientRow[]>>
  names: string[]
  units: string[]
  portal: HTMLDivElement | null
  onIngredientSelected?: (ingredient: string) => void
}) {
  const nextRowId = useRef(rows.length)
  const focusRowId = useRef<number | null>(null)
  const ingredientInputs = useRef(new Map<number, HTMLInputElement>())
  const ingredientList = useRef<HTMLFieldSetElement>(null)
  const drag = useRef<{ id: number; target: number; startY: number } | null>(null)
  const [dragTarget, setDragTarget] = useState<number>()
  const comboboxProps = {
    portalProps: portal ? { target: portal } : undefined,
    withinPortal: Boolean(portal),
    zIndex: 5
  }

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

  return (
    <fieldset className={styles['ingredients']} ref={ingredientList}>
      <legend>Ингредиенты</legend>
      <Stack gap="xs">
        {rows.map((row, index) => (
          <div
            className={styles['ingredient-row']}
            key={row.id}
            data-ingredient-row={row.id}
            data-drag-target={dragTarget === row.id || undefined}
          >
            <ActionIcon
              className={styles['ingredient-grip']}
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
              className={styles['ingredient-name']}
              aria-label={`Название ингредиента ${index + 1}`}
              placeholder="Ингредиент"
              data={names}
              onOptionSubmit={onIngredientSelected}
              filter={filterIngredients}
              comboboxProps={comboboxProps}
              value={row.name}
              onChange={(name) => updateRow(row.id, { name })}
              maxLength={120}
              maxDropdownHeight={180}
              size="md"
            />
            <div>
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
                  onChange={(event) => updateRow(row.id, { amount: event.currentTarget.value })}
                  size="md"
                />
              )}
            </div>
            <NativeSelect
              aria-label={`Единица ингредиента ${index + 1}`}
              value={row.unit}
              onChange={(event) => updateRow(row.id, { unit: event.currentTarget.value })}
              data={[{ value: '', label: 'Единица' }, ...units]}
              size="md"
            />
            <ActionIcon
              className={styles['ingredient-delete']}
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
  )
}
