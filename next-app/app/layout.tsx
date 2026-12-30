import '@mantine/core/styles.css'
import './styles.css'
import { createTheme, MantineProvider } from '@mantine/core'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-mantine-color-scheme="light">
      <body>
        <MantineProvider theme={theme} forceColorScheme="light">
          {children}
        </MantineProvider>
      </body>
    </html>
  )
}
