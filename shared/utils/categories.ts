export function normalizeCategoryName(name: string) {
  return name.trim().replace(/\s+/g, ' ')
}

export function categoryNameKey(name: string) {
  return normalizeCategoryName(name).normalize('NFC').toLocaleLowerCase('ru')
}

export const DEFAULT_CATEGORY_ICON = 'i-lucide-folder'

export const CATEGORY_ICONS = [
  { icon: 'i-lucide-chef-hat', label: 'Поварской колпак' },
  { icon: 'i-lucide-cooking-pot', label: 'Кастрюля' },
  { icon: 'i-lucide-soup', label: 'Суп' },
  { icon: 'i-lucide-salad', label: 'Салат' },
  { icon: 'i-lucide-sandwich', label: 'Сэндвич' },
  { icon: 'i-lucide-pizza', label: 'Пицца' },
  { icon: 'i-lucide-egg-fried', label: 'Яичница' },
  { icon: 'i-lucide-fish', label: 'Рыба' },
  { icon: 'i-lucide-beef', label: 'Мясо' },
  { icon: 'i-lucide-carrot', label: 'Морковь' },
  { icon: 'i-lucide-apple', label: 'Яблоко' },
  { icon: 'i-lucide-cake-slice', label: 'Торт' },
  { icon: 'i-lucide-croissant', label: 'Круассан' },
  { icon: 'i-lucide-milk', label: 'Молоко' },
  { icon: 'i-lucide-coffee', label: 'Кофе' }
] as const
