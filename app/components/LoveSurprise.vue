<script setup lang="ts">
const { open } = useLoveSurprise()
const heart = useTemplateRef<HTMLCanvasElement>('heart')
const cover = useTemplateRef<HTMLCanvasElement>('cover')

const size = 320
const phase = ref<'scratch' | 'revealed' | 'burst'>('scratch')
let brush: CanvasRenderingContext2D | null = null
let initialArea = 0
let pointer: number | undefined
let previous: { x: number; y: number } | undefined
let frame: number | undefined
let timer: ReturnType<typeof setTimeout> | undefined

const colors = ['#ea3a64', '#ff8ba0', '#ffbd66', '#f3dd8d', '#ad82ee', '#f66f93']
const confetti = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * 2 * Math.PI
  const distance = 17 + (index % 5) * 4
  return {
    '--confetti-color': colors[index % colors.length],
    '--burst-x': `${Math.cos(angle) * distance}vmin`,
    '--burst-y': `${Math.sin(angle) * distance}vmin`,
    '--fall-y': `${48 + (index % 8) * 4}vmin`,
    '--spin': `${180 + index * 35}deg`,
    '--duration': `${980 + (index % 7) * 90}ms`
  }
})

function getHeartPath() {
  const path = new Path2D()
  path.moveTo(160, 291)
  path.bezierCurveTo(137, 275, 18, 193, 18, 108)
  path.bezierCurveTo(18, 40, 99, 9, 160, 66)
  path.bezierCurveTo(221, 9, 302, 40, 302, 108)
  path.bezierCurveTo(302, 193, 183, 275, 160, 291)
  path.closePath()
  return path
}

function measureCover(context: CanvasRenderingContext2D) {
  const { data } = context.getImageData(0, 0, size, size)
  let area = 0
  for (let index = 3; index < data.length; index += 4) area += data[index] ?? 0
  return area
}

watch(
  [heart, cover],
  ([base, top]) => {
    if (!base || !top || phase.value !== 'scratch') return
    const background = base.getContext('2d')
    brush = top.getContext('2d', { willReadFrequently: true })
    if (!background || !brush) return

    const path = getHeartPath()
    const red = background.createLinearGradient(55, 42, 235, 276)
    red.addColorStop(0, '#d92755')
    red.addColorStop(1, '#980e38')
    background.fillStyle = red
    background.fill(path)

    const silver = brush.createLinearGradient(28, 40, 288, 280)
    silver.addColorStop(0, '#f7b5c7')
    silver.addColorStop(0.46, '#ce789b')
    silver.addColorStop(0.64, '#ffcfdb')
    silver.addColorStop(1, '#a94f78')
    brush.clearRect(0, 0, size, size)
    brush.fillStyle = silver
    brush.fill(path)
    initialArea = measureCover(brush)
    brush.globalCompositeOperation = 'destination-out'
    brush.lineWidth = 46
    brush.lineCap = 'round'
    brush.lineJoin = 'round'
  },
  { flush: 'post' }
)

function erase(event: PointerEvent) {
  if (!brush || !cover.value || phase.value !== 'scratch') return
  const bounds = cover.value.getBoundingClientRect()
  const point = {
    x: ((event.clientX - bounds.left) * size) / bounds.width,
    y: ((event.clientY - bounds.top) * size) / bounds.height
  }
  brush.beginPath()
  if (previous) {
    brush.moveTo(previous.x, previous.y)
    brush.lineTo(point.x, point.y)
    brush.stroke()
  } else {
    brush.arc(point.x, point.y, brush.lineWidth / 2, 0, Math.PI * 2)
    brush.fill()
  }
  previous = point

  if (frame === undefined) {
    frame = requestAnimationFrame(() => {
      frame = undefined
      if (brush && initialArea && measureCover(brush) / initialArea < 0.4) reveal()
    })
  }
}

function startScratch(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0 || phase.value !== 'scratch') return
  pointer = event.pointerId
  ;(event.currentTarget as HTMLCanvasElement).setPointerCapture(pointer)
  erase(event)
}

function endScratch() {
  pointer = undefined
  previous = undefined
}

function reveal() {
  if (phase.value !== 'scratch') return
  endScratch()
  phase.value = 'revealed'
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = setTimeout(
    () => {
      if (reducedMotion) {
        open.value = false
        return
      }
      phase.value = 'burst'
      timer = setTimeout(() => {
        open.value = false
      }, 1550)
    },
    reducedMotion ? 2500 : 700
  )
}

function reset() {
  if (timer !== undefined) clearTimeout(timer)
  if (frame !== undefined) cancelAnimationFrame(frame)
  timer = undefined
  frame = undefined
  brush = null
  initialArea = 0
  endScratch()
  phase.value = 'scratch'
}

watch(open, reset)
onUnmounted(reset)
</script>

<template>
  <UModal v-model:open="open" title="Пасхалка" :ui="{ content: 'max-w-md overflow-visible' }">
    <template #content>
      <div v-if="open" class="relative p-4 text-center sm:p-6">
        <UButton
          type="button"
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          aria-label="Закрыть пасхалку"
          class="absolute top-2 right-2 z-10"
          @click="open = false"
        />

        <p class="text-muted text-sm">Потри сердце, чтобы открыть послание</p>

        <div class="love-heart" :class="{ 'love-heart--revealed': phase === 'revealed' }">
          <template v-if="phase !== 'burst'">
            <canvas ref="heart" :width="size" :height="size" aria-hidden="true" />
            <p class="love-message" role="status" :aria-hidden="phase === 'scratch'">
              Меня разрывает от твоей любви ❤️
            </p>
            <canvas
              v-if="phase === 'scratch'"
              ref="cover"
              :width="size"
              :height="size"
              aria-hidden="true"
              class="cursor-crosshair touch-none select-none"
              @pointerdown.prevent="startScratch"
              @pointermove="pointer === $event.pointerId && erase($event)"
              @pointerup="endScratch"
              @pointercancel="endScratch"
              @lostpointercapture="endScratch"
            />
          </template>
          <span
            v-for="(piece, index) in phase === 'burst' ? confetti : []"
            :key="index"
            class="love-confetti"
            :style="piece"
            aria-hidden="true"
          />
        </div>

        <UButton
          v-if="phase === 'scratch'"
          type="button"
          color="neutral"
          variant="link"
          size="sm"
          @click="reveal"
        >
          Открыть послание без стирания
        </UButton>
        <div v-else class="h-7" />
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.love-heart {
  position: relative;
  width: min(100%, 20rem);
  aspect-ratio: 1;
  margin-inline: auto;
}

.love-heart canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.love-message {
  position: absolute;
  top: 40%;
  left: 20%;
  width: 60%;
  color: white;
  font-size: clamp(1rem, 5vw, 1.6rem);
  font-weight: 750;
  line-height: 1.15;
  pointer-events: none;
}

.love-confetti {
  position: absolute;
  top: 47%;
  left: 50%;
  width: 0.52rem;
  height: 0.78rem;
  border-radius: 0.15rem;
  background: var(--confetti-color);
  pointer-events: none;
  animation: love-confetti var(--duration) ease-out both;
}

.love-confetti:nth-child(3n) {
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 50%;
}

.love-heart--revealed {
  animation: love-heart-beat 700ms ease-in-out;
}

@keyframes love-heart-beat {
  0%,
  35%,
  100% {
    transform: scale(1);
  }
  65% {
    transform: scale(1.07);
  }
}

@keyframes love-confetti {
  0% {
    transform: scale(0.4);
    opacity: 1;
  }
  32% {
    transform: translate(var(--burst-x), var(--burst-y)) rotate(90deg);
    opacity: 1;
  }
  100% {
    transform: translate(var(--burst-x), var(--fall-y)) rotate(var(--spin));
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .love-confetti,
  .love-heart--revealed {
    animation: none;
  }
}
</style>
