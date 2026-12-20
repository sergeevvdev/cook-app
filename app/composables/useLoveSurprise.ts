export function useLoveSurprise() {
  const open = useState('love-surprise-open', () => false)

  function ingredientOption(name: string) {
    return {
      label: name,
      onSelect:
        ingredientNameKey(name) === LOVE_INGREDIENT_KEY
          ? () => {
              open.value = true
            }
          : undefined
    }
  }

  return { open, ingredientOption }
}
