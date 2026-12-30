import '@mantine/core/styles.css'
import '@mantine/tiptap/styles.css'
import './styles.css'
import { ColorSchemeScript, createTheme, MantineProvider, mantineHtmlProps } from '@mantine/core'
import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { ingredientCatalog, listCategories, listRecipes } from '../server/recipes'
import { Cookbook } from './cookbook'

export const metadata: Metadata = { title: 'Книга рецептов' }

export const viewport: Viewport = {
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content'
}

const theme = createTheme({
  primaryColor: 'teal',
  defaultRadius: 'md',
  fontFamily: 'system-ui, sans-serif',
  headings: { fontFamily: 'system-ui, sans-serif' }
})

export default async function RootLayout({ children }: { children: ReactNode }) {
  const preferences = await cookies()
  const { names, units } = ingredientCatalog()

  return (
    <html lang="ru" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          <Cookbook
            recipes={listRecipes()}
            categories={listCategories()}
            ingredientNames={names}
            units={units}
            initialHoliday={preferences.get('cook-holiday-mode')?.value === 'true'}
            initialAvailableAfter={Number(preferences.get('cook-love-available-after')?.value) || 0}
          >
            {children}
          </Cookbook>
        </MantineProvider>
      </body>
    </html>
  )
}
