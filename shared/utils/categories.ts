export const CATEGORIES = [
  { value: 'breakfast', label: 'Завтрак' },
  { value: 'lunch', label: 'Обед' },
  { value: 'dinner', label: 'Ужин' }
] as const

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((t) => [t.value, t.label])
)
