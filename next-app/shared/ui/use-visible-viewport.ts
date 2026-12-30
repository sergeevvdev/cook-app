'use client'

import { useEffect, useState } from 'react'

export function useVisibleViewport() {
  const [dimensions, setDimensions] = useState<{ top: number; height: number }>()
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    // Safari can resize only the visual viewport when the on-screen keyboard opens.
    function update() {
      if (!viewport) return
      setDimensions(
        viewport.scale === 1 ? { top: viewport.offsetTop, height: viewport.height } : undefined
      )
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return dimensions
}
