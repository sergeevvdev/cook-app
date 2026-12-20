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

  function ingredientOptions(names: string[], query: string, limit: number) {
    return names
      .filter((name) => {
        const key = ingredientNameKey(name)
        return key.includes(query) && (key !== LOVE_INGREDIENT_KEY || isAvailable())
      })
      .slice(0, limit)
      .map((label) => ({
        label,
        onSelect:
          ingredientNameKey(label) === LOVE_INGREDIENT_KEY
            ? () => {
                if (isAvailable()) open.value = true
              }
            : undefined
      }))
  }

  return { open, complete, ingredientOptions }
}
