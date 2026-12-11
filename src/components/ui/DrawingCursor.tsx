import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface CursorPoint {
  x: number
  y: number
  time: number
}

const STROKE_COLOR = '#0047FF'
const TRAIL_LIFETIME_MS = 600
const MIN_LINE_WIDTH = 0.5
const MAX_LINE_WIDTH = 3.5
const MAX_ALPHA = 0.85
const MIN_POINT_DISTANCE_SQ = 4

export function DrawingCursor() {
  const reducedMotion = useReducedMotion()
  const [isTouchOnly, setIsTouchOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(hover: none)').matches
  })
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mediaQuery = window.matchMedia('(hover: none)')
    const handleChange = (event: MediaQueryListEvent) => {
      setIsTouchOnly(event.matches)
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  const isDisabled = reducedMotion || isTouchOnly

  useEffect(() => {
    if (isDisabled) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let points: CursorPoint[] = []
    let rafId: number | null = null

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas()

    const drawSegment = (
      x0: number,
      y0: number,
      cx: number,
      cy: number,
      x1: number,
      y1: number,
      progress: number,
      quadratic: boolean,
    ) => {
      const clamped = Math.max(0, Math.min(1, progress))
      if (clamped <= 0) return

      ctx.beginPath()
      ctx.moveTo(x0, y0)
      if (quadratic) {
        ctx.quadraticCurveTo(cx, cy, x1, y1)
      } else {
        ctx.lineTo(x1, y1)
      }
      ctx.strokeStyle = STROKE_COLOR
      ctx.globalAlpha = MAX_ALPHA * clamped
      ctx.lineWidth =
        MIN_LINE_WIDTH + (MAX_LINE_WIDTH - MIN_LINE_WIDTH) * clamped
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    }

    const renderFrame = () => {
      const now = performance.now()
      points = points.filter((pt) => now - pt.time < TRAIL_LIFETIME_MS)

      ctx.clearRect(0, 0, width, height)

      if (points.length === 0) {
        rafId = null
        return
      }

      if (points.length >= 2) {
        // First half-segment from tail point to first midpoint
        const firstMidX = (points[0].x + points[1].x) * 0.5
        const firstMidY = (points[0].y + points[1].y) * 0.5
        const firstProgress = 1 - (now - points[0].time) / TRAIL_LIFETIME_MS
        drawSegment(
          points[0].x,
          points[0].y,
          points[0].x,
          points[0].y,
          firstMidX,
          firstMidY,
          firstProgress,
          false,
        )

        // Smooth quadratic Bézier curves through midpoints of consecutive coordinates
        for (let i = 1; i < points.length - 1; i++) {
          const prev = points[i - 1]
          const curr = points[i]
          const next = points[i + 1]

          const startX = (prev.x + curr.x) * 0.5
          const startY = (prev.y + curr.y) * 0.5
          const endX = (curr.x + next.x) * 0.5
          const endY = (curr.y + next.y) * 0.5
          const progress = 1 - (now - curr.time) / TRAIL_LIFETIME_MS

          drawSegment(startX, startY, curr.x, curr.y, endX, endY, progress, true)
        }

        // Final half-segment reaching the latest cursor tip
        const secondLast = points[points.length - 2]
        const tip = points[points.length - 1]
        const lastMidX = (secondLast.x + tip.x) * 0.5
        const lastMidY = (secondLast.y + tip.y) * 0.5
        const tipProgress = 1 - (now - tip.time) / TRAIL_LIFETIME_MS

        drawSegment(
          lastMidX,
          lastMidY,
          tip.x,
          tip.y,
          tip.x,
          tip.y,
          tipProgress,
          false,
        )
      }

      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const now = performance.now()
      const last = points[points.length - 1]
      if (last) {
        const dx = event.clientX - last.x
        const dy = event.clientY - last.y
        if (dx * dx + dy * dy < MIN_POINT_DISTANCE_SQ) {
          return
        }
      }

      points.push({
        x: event.clientX,
        y: event.clientY,
        time: now,
      })
      startLoop()
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('resize', resizeCanvas)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', resizeCanvas)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      ctx.clearRect(0, 0, width, height)
    }
  }, [isDisabled])

  if (isDisabled) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
}
