export function normalizeCategoryName(name: string) {
  return name.trim().replace(/\s+/g, ' ')
}

export function categoryNameKey(name: string) {
  return normalizeCategoryName(name).normalize('NFC').toLocaleLowerCase('ru')
}
