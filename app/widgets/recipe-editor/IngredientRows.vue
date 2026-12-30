<script setup lang="ts">
import type { RecipeIngredient } from '#shared/domain/ingredient/types'
import { ingredientNameKey, MAX_RECIPE_INGREDIENTS } from '#shared/domain/ingredient/rules'
import IngredientNativeSelect from './IngredientNativeSelect.vue'

const props = defineProps<{ names: string[]; units: string[] }>()
const emit = defineEmits<{ ingredientSelected: [name: string] }>()
const model = defineModel<RecipeIngredient[]>({ required: true })
const commonAmounts = [
  '¼',
  '½',
  '¾',
  ...Array.from({ length: 10 }, (_, index) => String(index + 1))
]
const customValue = 'custom'
const blank = () => ({ name: '', amount: '', unit: '' })
const editor = useTemplateRef('editor')
let nextId = 0

function makeRow(value = blank()) {
  return {
    ...value,
    id: nextId++,
    customAmount: !!value.amount && !commonAmounts.includes(value.amount),
    open: false
  }
}

const rows = ref((model.value.length ? model.value : [blank()]).map(makeRow))
watch(
  rows,
  (value) => {
    model.value = value.map(({ name, amount, unit }) => ({ name: name ?? '', amount, unit }))
  },
  { deep: true, flush: 'sync' }
)

function suggestions(name: string) {
  const query = ingredientNameKey(name)
  if (query.length < 3) return []
  return props.names
    .filter((name) => ingredientNameKey(name).includes(query))
    .slice(0, 12)
    .map((label) => ({ label, onSelect: () => emit('ingredientSelected', label) }))
}

async function addRow() {
  if (rows.value.length >= MAX_RECIPE_INGREDIENTS) return
  const row = makeRow()
  rows.value.push(row)
  await nextTick()
  editor.value?.querySelector<HTMLInputElement>(`[data-ingredient-row="${row.id}"] input`)?.focus()
}

function removeRow(index: number) {
  if (rows.value.length === 1) rows.value = [makeRow()]
  else rows.value.splice(index, 1)
}

function moveRow(from: number, to: number) {
  if (from === to || from < 0 || to < 0 || to >= rows.value.length) return
  const reordered = [...rows.value]
  const [row] = reordered.splice(from, 1)
  if (!row) return
  reordered.splice(to, 0, row)
  rows.value = reordered
}

const drag = ref<{ id: number; target: number }>()
let startY = 0

function startDrag(event: PointerEvent, id: number) {
  if (event.button !== 0 || rows.value.length < 2) return
  startY = event.clientY
  drag.value = { id, target: id }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function updateDrag(event: PointerEvent) {
  if (!drag.value || Math.abs(event.clientY - startY) < 6) return
  const row = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest('[data-ingredient-row]')
  if (row && editor.value?.contains(row))
    drag.value.target = Number(row.getAttribute('data-ingredient-row'))
}

function endDrag() {
  if (!drag.value) return
  const { id, target } = drag.value
  drag.value = undefined
  moveRow(
    rows.value.findIndex((row) => row.id === id),
    rows.value.findIndex((row) => row.id === target)
  )
}

function setAmount(row: ReturnType<typeof makeRow>, value: string) {
  row.customAmount = value === customValue
  row.amount = row.customAmount ? '' : value
}
</script>

<template>
  <fieldset ref="editor" class="min-w-0 space-y-2">
    <legend class="mb-2 text-sm font-medium">Ингредиенты</legend>
    <div
      v-for="(row, index) in rows"
      :key="row.id"
      :data-ingredient-row="row.id"
      class="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2 rounded-md sm:grid-cols-[auto_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      :class="{ 'bg-elevated': drag?.target === row.id && drag.id !== row.id }"
    >
      <UButton
        type="button"
        icon="i-lucide-grip-vertical"
        color="neutral"
        variant="ghost"
        class="row-span-2 cursor-grab touch-none sm:row-span-1"
        :aria-label="`Переместить ингредиент ${index + 1} (стрелки вверх и вниз)`"
        :disabled="rows.length === 1"
        @pointerdown="startDrag($event, row.id)"
        @pointermove="updateDrag"
        @pointerup="endDrag"
        @lostpointercapture="drag = undefined"
        @keydown.up.prevent="moveRow(index, index - 1)"
        @keydown.down.prevent="moveRow(index, index + 1)"
      />
      <UInputMenu
        v-model="row.name"
        :open="row.open && suggestions(row.name ?? '').length > 0"
        :items="suggestions(row.name ?? '')"
        value-key="label"
        mode="autocomplete"
        ignore-filter
        :reset-search-term-on-blur="false"
        :aria-label="`Название ингредиента ${index + 1}`"
        placeholder="Ингредиент"
        maxlength="120"
        class="col-span-2 min-w-0 sm:col-span-1"
        @update:open="row.open = $event"
      />
      <div class="col-start-2 row-start-2 min-w-0 space-y-1 sm:col-start-3 sm:row-start-1">
        <IngredientNativeSelect
          :aria-label="`Количество ингредиента ${index + 1}`"
          :model-value="row.customAmount ? customValue : row.amount"
          @update:model-value="setAmount(row, $event)"
        >
          <option value="">Количество</option>
          <option v-for="amount in commonAmounts" :key="amount">{{ amount }}</option>
          <option :value="customValue">Другое…</option>
        </IngredientNativeSelect>
        <UInput
          v-if="row.customAmount"
          v-model="row.amount"
          :aria-label="`Своё количество ингредиента ${index + 1}`"
          placeholder="Например, 1,5"
          inputmode="decimal"
          maxlength="40"
          class="w-full"
        />
      </div>
      <div class="col-start-3 row-start-2 min-w-0 sm:col-start-4 sm:row-start-1">
        <IngredientNativeSelect
          v-model="row.unit"
          :aria-label="`Единица измерения ингредиента ${index + 1}`"
        >
          <option value="">Ед. изм.</option>
          <option v-for="unit in units" :key="unit">{{ unit }}</option>
        </IngredientNativeSelect>
      </div>
      <UButton
        type="button"
        icon="i-lucide-trash-2"
        color="error"
        variant="ghost"
        class="col-start-4 row-start-1 sm:col-start-5"
        :aria-label="`Удалить ингредиент ${index + 1}`"
        @click="removeRow(index)"
      />
    </div>
    <UButton
      type="button"
      icon="i-lucide-plus"
      variant="soft"
      :disabled="rows.length >= MAX_RECIPE_INGREDIENTS"
      @click="addRow"
    >
      Добавить ингредиент
    </UButton>
  </fieldset>
</template>
