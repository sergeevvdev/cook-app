import Link from 'next/link'
import layout from '@/shared/ui/layout.module.css'

export default function NotFound() {
  return (
    <main className={layout.empty}>
      <p>Рецепт не найден</p>
      <Link href="/">На главную</Link>
    </main>
  )
}
