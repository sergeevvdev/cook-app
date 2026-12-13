export const TAGS = [
  { value: 'breakfast', label: 'Завтрак' },
  { value: 'lunch', label: 'Обед' },
  { value: 'dinner', label: 'Ужин' },
] as const

export const TAG_LABELS: Record<string, string> = Object.fromEntries(
  TAGS.map((t) => [t.value, t.label]),
)