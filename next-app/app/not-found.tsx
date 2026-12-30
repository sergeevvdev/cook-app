import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="recipe-empty">
      <p>Рецепт не найден</p>
      <Link href="/">На главную</Link>
    </main>
  )
}
