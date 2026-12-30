import {
  Apple,
  Beef,
  CakeSlice,
  Carrot,
  ChefHat,
  Coffee,
  CookingPot,
  Croissant,
  EggFried,
  Fish,
  Folder,
  Milk,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  type LucideIcon
} from 'lucide-react'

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
export function CategoryIcon({ icon }: { icon?: string | null }) {
  const Icon = (icon && icons[icon]) || Folder
  return <Icon size={20} aria-hidden />
}
