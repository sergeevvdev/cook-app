import { ingredientNameKey, LOVE_INGREDIENT_KEY } from '#shared/domain/ingredient/rules'

const cookieLifetime = 63 * 24 * 60 * 60

function twoMonthsFromNow() {
  const date = new Date()
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + 2)
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, lastDay))
  return date.getTime()
}

export function useLoveSurprise() {
  const open = useState('love-surprise-open', () => false)
  const availableAfter = useCookie<number | null>('cook-love-available-after', {
    default: () => null,
    maxAge: cookieLifetime,
    sameSite: 'lax'
  })

  function isAvailable() {
    return !availableAfter.value || Date.now() >= availableAfter.value
  }

  function complete() {
    availableAfter.value = twoMonthsFromNow()
  }

  function availableNames(names: string[]) {
    return isAvailable()
      ? names
      : names.filter((name) => ingredientNameKey(name) !== LOVE_INGREDIENT_KEY)
  }

  function selectIngredient(name: string) {
    if (ingredientNameKey(name) === LOVE_INGREDIENT_KEY && isAvailable()) open.value = true
  }

  return { open, complete, availableNames, selectIngredient }
}
