'use client'

import { ActionIcon, Badge, Drawer, NavLink } from '@mantine/core'
import { BookOpen, PanelLeft, Plus, Snowflake } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { ingredientNameKey, LOVE_INGREDIENT_KEY } from '@/domain/ingredient/rules'
import type { RecipeSummary } from '@/domain/recipe/types'
import { CategoryIcon } from '@/domain/recipe/ui'
import { useVisibleViewport } from '@/shared/ui/use-visible-viewport'
import { IngredientSearch } from '@/widgets/ingredient-search'
import { LoveSurprise } from '@/widgets/love-surprise'
import { RecipeEditor, type RecipeEditorCatalogs } from '@/widgets/recipe-editor'
import { IngredientSurpriseContext, availableIngredientNames } from '../_lib/ingredient-surprise'
import styles from './cookbook.module.css'

function writeCookie(name: string, value: string | number, maxAge: number) {
  document.cookie = `${name}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax`
}

function Garland() {
  return (
    <div className={styles['holiday-garland']} aria-hidden>
      {Array.from({ length: 9 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  )
}

export function Cookbook({
  recipes,
  catalogs,
  initialHoliday,
  initialAvailableAfter,
  children
}: {
  recipes: RecipeSummary[]
  catalogs: RecipeEditorCatalogs
  initialHoliday: boolean
  initialAvailableAfter: number
  children: ReactNode
}) {
  const [sidebar, setSidebar] = useState(true)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [saving, setSaving] = useState(false)
  const [holiday, setHoliday] = useState(initialHoliday)
  const [surprise, setSurprise] = useState(false)
  const [availableAfter, setAvailableAfter] = useState(initialAvailableAfter)
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()
  const ingredient = pathname === '/' ? (search.get('ingredient') ?? '') : ''
  const viewport = useVisibleViewport()
  const loveAvailable = Date.now() >= availableAfter
  const suggestions = availableIngredientNames(catalogs.ingredientNames, loveAvailable)
  const counts = new Map<number, number>()
  for (const recipe of recipes) {
    if (recipe.category) counts.set(recipe.category.id, (counts.get(recipe.category.id) ?? 0) + 1)
  }

  function toggleMenu() {
    if (window.matchMedia('(min-width: 64rem)').matches) setSidebar(!sidebar)
    else setMobileSidebar(!mobileSidebar)
  }

  function selectSurpriseIngredient(name: string) {
    if (ingredientNameKey(name) === LOVE_INGREDIENT_KEY && loveAvailable) setSurprise(true)
  }

  function completeSurprise() {
    const date = new Date()
    const day = date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth() + 2)
    const lastDay = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
    ).getUTCDate()
    date.setUTCDate(Math.min(day, lastDay))
    setAvailableAfter(date.getTime())
    writeCookie('cook-love-available-after', date.getTime(), 63 * 24 * 60 * 60)
    setSurprise(false)
  }

  function selectIngredient(name: string) {
    selectSurpriseIngredient(name)
    const query = new URLSearchParams(pathname === '/' ? search.toString() : '')
    if (name) query.set('ingredient', name)
    else query.delete('ingredient')
    const suffix = query.toString()
    router.push(suffix ? `/?${suffix}` : '/')
  }

  function navigation(compact = false) {
    const active = pathname === '/' && !ingredient
    const selectedCategory = search.get('category')
    return (
      <nav aria-label="Категории рецептов">
        <NavLink
          component={Link}
          href="/"
          active={active && !selectedCategory}
          aria-label="Все рецепты"
          label={compact ? undefined : 'Все рецепты'}
          leftSection={<BookOpen size={20} aria-hidden />}
          rightSection={compact ? undefined : <Badge variant="light">{recipes.length}</Badge>}
          onClick={() => setMobileSidebar(false)}
        />
        {catalogs.categories
          .filter(({ id }) => counts.has(id))
          .map((category) => (
            <NavLink
              component={Link}
              href={`/?category=${category.id}`}
              key={category.id}
              active={active && selectedCategory === String(category.id)}
              aria-label={category.name}
              label={compact ? undefined : category.name}
              leftSection={
                category.emoji ? (
                  <span aria-hidden>{category.emoji}</span>
                ) : (
                  <CategoryIcon icon={category.icon} />
                )
              }
              rightSection={
                compact ? undefined : <Badge variant="light">{counts.get(category.id)}</Badge>
              }
              onClick={() => setMobileSidebar(false)}
            />
          ))}
      </nav>
    )
  }

  return (
    <IngredientSurpriseContext.Provider
      value={{ available: loveAvailable, onIngredientSelected: selectSurpriseIngredient }}
    >
      <div className={styles['cookbook']} data-holiday-mode={holiday ? 'on' : undefined}>
        <aside className={styles['cookbook-sidebar']} data-collapsed={!sidebar || undefined}>
          {holiday && <Garland />}
          {navigation(!sidebar)}
        </aside>
        <div className={styles['cookbook-main']}>
          <header className={styles['cookbook-header']}>
            <ActionIcon
              size={42}
              variant="subtle"
              color="gray"
              aria-label="Переключить боковое меню"
              onClick={toggleMenu}
            >
              <PanelLeft size={21} aria-hidden />
            </ActionIcon>
            <IngredientSearch
              key={pathname}
              ingredient={ingredient}
              names={suggestions}
              onSelect={selectIngredient}
            />
            <ActionIcon
              size={42}
              variant={holiday ? 'light' : 'subtle'}
              color={holiday ? 'teal' : 'gray'}
              className={styles['holiday-toggle']}
              aria-pressed={holiday}
              aria-label="Новогодний режим"
              onClick={() => {
                setHoliday(!holiday)
                writeCookie('cook-holiday-mode', String(!holiday), 365 * 24 * 60 * 60)
              }}
            >
              <Snowflake size={20} aria-hidden />
            </ActionIcon>
          </header>
          {holiday && (
            <div className={styles['main-garland']}>
              <Garland />
            </div>
          )}
          {children}
        </div>
      </div>
      <ActionIcon
        className={styles['new-recipe-trigger']}
        size={54}
        radius="xl"
        aria-label="Новый рецепт"
        onClick={() => setDrawer(true)}
      >
        <Plus size={27} aria-hidden />
      </ActionIcon>
      <Drawer
        title="Категории"
        opened={mobileSidebar}
        onClose={() => setMobileSidebar(false)}
        size="min(20rem, 90vw)"
        closeButtonProps={{ 'aria-label': 'Закрыть меню' }}
      >
        {holiday && <Garland />}
        {navigation()}
      </Drawer>
      <Drawer
        opened={drawer}
        onClose={() => {
          if (!saving) setDrawer(false)
        }}
        title="Новый рецепт"
        position="bottom"
        size="min(46rem, 100%)"
        closeOnClickOutside={false}
        closeButtonProps={{ 'aria-label': 'Закрыть форму', disabled: saving }}
        classNames={{
          inner: styles['recipe-drawer-inner'],
          content: styles['recipe-drawer'],
          header: styles['recipe-drawer-header'],
          body: styles['recipe-drawer-body']
        }}
        styles={{ inner: viewport }}
        removeScrollProps={{ removeScrollBar: false }}
      >
        <RecipeEditor
          catalogs={{ ...catalogs, ingredientNames: suggestions }}
          onIngredientSelected={selectSurpriseIngredient}
          onCancel={() => setDrawer(false)}
          onSaving={setSaving}
          onSaved={() => {
            setDrawer(false)
            router.refresh()
          }}
        />
      </Drawer>
      {surprise && (
        <LoveSurprise onClose={() => setSurprise(false)} onComplete={completeSurprise} />
      )}
    </IngredientSurpriseContext.Provider>
  )
}
