'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import type { RecipeDetails as RecipeDetailsData } from '@/domain/recipe/types'
import { RecipeDetails } from '@/widgets/recipe-details'

export function RecipeDetailsPage({
  recipe,
  children
}: {
  recipe: RecipeDetailsData
  children: ReactNode
}) {
  const router = useRouter()

  return (
    <RecipeDetails
      recipe={recipe}
      onDeleted={() => {
        router.push('/')
        router.refresh()
      }}
    >
      {children}
    </RecipeDetails>
  )
}
