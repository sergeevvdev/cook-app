'use client'

import { Button, Modal, Text } from '@mantine/core'
import confetti from 'canvas-confetti'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import styles from './love-surprise.module.css'

const size = 320

function heartPath() {
  const path = new Path2D()
  path.moveTo(160, 291)
  path.bezierCurveTo(137, 275, 18, 193, 18, 108)
  path.bezierCurveTo(18, 40, 99, 9, 160, 66)
  path.bezierCurveTo(221, 9, 302, 40, 302, 108)
  path.bezierCurveTo(302, 193, 183, 275, 160, 291)
  path.closePath()
  return path
}

function coveredArea(context: CanvasRenderingContext2D) {
  const { data } = context.getImageData(0, 0, size, size)
  let area = 0
  for (let index = 3; index < data.length; index += 4) area += data[index]
  return area
}

export function LoveSurprise({
  onClose,
  onComplete
}: {
  onClose: () => void
  onComplete: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const [heart, setHeart] = useState<HTMLCanvasElement | null>(null)
  const [cover, setCover] = useState<HTMLCanvasElement | null>(null)
  const brush = useRef<CanvasRenderingContext2D | null>(null)
  const initialArea = useRef(0)
  const previous = useRef<{ x: number; y: number } | null>(null)
  const pointer = useRef<number | null>(null)
  const frame = useRef<number | undefined>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (!heart || !cover) return
    const base = heart.getContext('2d')
    const top = cover.getContext('2d', { willReadFrequently: true })
    if (!base || !top) return

    const path = heartPath()
    const red = base.createLinearGradient(55, 42, 235, 276)
    red.addColorStop(0, '#d92755')
    red.addColorStop(1, '#980e38')
    base.fillStyle = red
    base.fill(path)

    top.globalCompositeOperation = 'source-over'
    top.clearRect(0, 0, size, size)
    const silver = top.createLinearGradient(28, 40, 288, 280)
    silver.addColorStop(0, '#f7b5c7')
    silver.addColorStop(0.46, '#ce789b')
    silver.addColorStop(0.64, '#ffcfdb')
    silver.addColorStop(1, '#a94f78')
    top.fillStyle = silver
    top.fill(path)
    initialArea.current = coveredArea(top)
    top.globalCompositeOperation = 'destination-out'
    top.lineWidth = 46
    top.lineCap = 'round'
    top.lineJoin = 'round'
    brush.current = top
  }, [heart, cover])

  useEffect(
    () => () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
      if (timer.current !== undefined) clearTimeout(timer.current)
    },
    []
  )

  function endScratch() {
    pointer.current = null
    previous.current = null
  }

  function reveal() {
    if (revealed || timer.current !== undefined) return
    endScratch()
    setRevealed(true)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = setTimeout(
      () => {
        const bounds = heart?.getBoundingClientRect()
        onComplete()
        if (reducedMotion) return
        void confetti({
          particleCount: 180,
          spread: 155,
          angle: 90,
          startVelocity: 34,
          gravity: 1.05,
          ticks: 115,
          colors: ['#ea3a64', '#ff8ba0', '#ffbd66', '#f3dd8d', '#ad82ee', '#f66f93'],
          origin: bounds
            ? {
                x: (bounds.left + bounds.width / 2) / window.innerWidth,
                y: (bounds.top + bounds.height * 0.48) / window.innerHeight
              }
            : { x: 0.5, y: 0.5 },
          zIndex: 1200,
          disableForReducedMotion: true
        })
      },
      reducedMotion ? 2500 : 4000
    )
  }

  function erase(event: PointerEvent<HTMLCanvasElement>) {
    const top = brush.current
    if (!top || revealed || pointer.current !== event.pointerId) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const point = {
      x: ((event.clientX - bounds.left) * size) / bounds.width,
      y: ((event.clientY - bounds.top) * size) / bounds.height
    }
    top.beginPath()
    if (previous.current) {
      top.moveTo(previous.current.x, previous.current.y)
      top.lineTo(point.x, point.y)
      top.stroke()
    } else {
      top.arc(point.x, point.y, top.lineWidth / 2, 0, Math.PI * 2)
      top.fill()
    }
    previous.current = point

    if (frame.current === undefined) {
      frame.current = requestAnimationFrame(() => {
        frame.current = undefined
        if (initialArea.current && 1 - coveredArea(top) / initialArea.current >= 0.75) reveal()
      })
    }
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title="Пасхалка"
      centered
      zIndex={1100}
      closeButtonProps={{ 'aria-label': 'Закрыть пасхалку' }}
    >
      <div className={styles['love-surprise']}>
        <Text c="dimmed" size="sm" style={{ visibility: revealed ? 'hidden' : undefined }}>
          Потри сердце, чтобы открыть послание
        </Text>
        <div className={styles['love-heart']} data-revealed={revealed || undefined}>
          <canvas ref={setHeart} width={size} height={size} aria-hidden />
          <p className={styles['love-message']} role="status" aria-hidden={!revealed}>
            Меня разрывает от твоей любви ❤️
          </p>
          {!revealed && (
            <canvas
              ref={setCover}
              width={size}
              height={size}
              aria-hidden
              className={styles['love-cover']}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return
                pointer.current = event.pointerId
                event.currentTarget.setPointerCapture(event.pointerId)
                erase(event)
              }}
              onPointerMove={erase}
              onPointerUp={endScratch}
              onPointerCancel={endScratch}
              onLostPointerCapture={endScratch}
            />
          )}
        </div>
        {!revealed && (
          <Button variant="subtle" color="gray" size="sm" onClick={reveal}>
            Открыть послание без стирания
          </Button>
        )}
      </div>
    </Modal>
  )
}
