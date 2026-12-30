'use client'

import { Autocomplete, type OptionsFilter } from '@mantine/core'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ingredientNameKey } from '@/domain/ingredient/rules'
import styles from './ingredient-search.module.css'

const filterSearch: OptionsFilter = ({ options, search }) => {
  const query = ingredientNameKey(search)
  return query.length < 2
    ? []
    : options
        .filter((item) => 'label' in item && ingredientNameKey(item.label).includes(query))
        .slice(0, 20)
}

export function IngredientSearch({
  ingredient,
  names,
  onSelect
}: {
  ingredient: string
  names: string[]
  onSelect: (name: string) => void
}) {
  const [term, setTerm] = useState(ingredient)
  useEffect(() => setTerm(ingredient), [ingredient])

  return (
    <Autocomplete
      className={styles.search}
      aria-label="Поиск по ингредиенту"
      placeholder="Найти по ингредиенту"
      size="md"
      leftSection={<Search size={18} aria-hidden />}
      clearable
      clearButtonProps={{ 'aria-label': 'Очистить поиск' }}
      value={term}
      onChange={(value) => {
        setTerm(value)
        if (!value && ingredient) onSelect('')
      }}
      onOptionSubmit={onSelect}
      onBlur={() => setTerm(ingredient)}
      data={names}
      filter={filterSearch}
      maxDropdownHeight={240}
    />
  )
}
