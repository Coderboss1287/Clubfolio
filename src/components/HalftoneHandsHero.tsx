import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { Logo } from './ui/Logo'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide) => void
}

interface HalftoneDot {
  x: number
  y: number
  baseRadius: number
  phase: number
}

const OFFSCREEN_W = 620
const OFFSCREEN_H = 300
const DOT_SPACING = 5
const MAX_DOT_RADIUS = 2.3
const MAX_TILT_RAD = (1.5 * Math.PI) / 180

/**
 * Paints a soft, 3D-shaded anatomical segment (phalanx, thumb, or forearm) onto
 * an offscreen buffer where bright values represent lit ridges and dark values represent shadow.
 */
function paintAnatomicalLimb(
  ctx: CanvasRenderingContext2D,
  points: ReadonlyArray<{ x: number; y: number; r: number }>,
  opacity: number = 0.94,
  highlightTone: number = 222,
  shadowTone: number = 20,
  blurPx: number = 1.5,
) {
  if (points.length < 2) return

  const topEdge: Array<{ x: number; y: number }> = []
  const botEdge: Array<{ x: number; y: number }> = []

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(points.length - 1, i + 1)]
    const dx = next.x - prev.x
    const dy = next.y - prev.y
    const len = Math.hypot(dx, dy) || 1
    const nx = dy / len
    const ny = -dx / len

    topEdge.push({
      x: points[i].x + nx * points[i].r,
      y: points[i].y + ny * points[i].r,
    })
    botEdge.push({
      x: points[i].x - nx * points[i].r,
      y: points[i].y - ny * points[i].r,
    })
  }

  ctx.save()
  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`
  }

  ctx.beginPath()
  ctx.moveTo(topEdge[0].x, topEdge[0].y)

  for (let i = 1; i < topEdge.length; i++) {
    const prev = topEdge[i - 1]
    const curr = topEdge[i]
    const mx = (prev.x + curr.x) * 0.5
    const my = (prev.y + curr.y) * 0.5
    ctx.quadraticCurveTo(prev.x, prev.y, mx, my)
  }

  const lastTop = topEdge[topEdge.length - 1]
  const lastBot = botEdge[botEdge.length - 1]
  const tipPt = points[points.length - 1]
  ctx.lineTo(lastTop.x, lastTop.y)

  const endAngle = Math.atan2(lastBot.y - tipPt.y, lastBot.x - tipPt.x)
  const startAngle = Math.atan2(lastTop.y - tipPt.y, lastTop.x - tipPt.x)
  ctx.arc(tipPt.x, tipPt.y, tipPt.r, startAngle, endAngle, false)

  for (let i = botEdge.length - 2; i >= 0; i--) {
    const next = botEdge[i + 1]
    const curr = botEdge[i]
    const mx = (next.x + curr.x) * 0.5
    const my = (next.y + curr.y) * 0.5
    ctx.quadraticCurveTo(next.x, next.y, mx, my)
  }
  ctx.lineTo(botEdge[0].x, botEdge[0].y)

  const basePt = points[0]
  const baseStart = Math.atan2(botEdge[0].y - basePt.y, botEdge[0].x - basePt.x)
  const baseEnd = Math.atan2(topEdge[0].y - basePt.y, topEdge[0].x - basePt.x)
  ctx.arc(basePt.x, basePt.y, basePt.r, baseStart, baseEnd, false)
  ctx.closePath()

  const midIdx = Math.floor(points.length * 0.5)
  const grad = ctx.createLinearGradient(
    topEdge[midIdx].x,
    topEdge[midIdx].y - 5,
    botEdge[midIdx].x,
    botEdge[midIdx].y + 5,
  )
  const hi = Math.round(highlightTone)
  const mid = Math.round(highlightTone * 0.5 + shadowTone * 0.5)
  const sh = Math.round(shadowTone)

  grad.addColorStop(0, `rgb(${hi}, ${hi}, ${hi})`)
  grad.addColorStop(0.28, `rgb(${Math.round(hi * 0.9)}, ${Math.round(hi * 0.9)}, ${Math.round(hi * 0.9)})`)
  grad.addColorStop(0.66, `rgb(${mid}, ${mid}, ${mid})`)
  grad.addColorStop(1, `rgb(${sh}, ${sh}, ${sh})`)

  ctx.globalAlpha = opacity
  ctx.fillStyle = grad
  ctx.fill()

  ctx.clip()
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]
    const knuckleGrad = ctx.createRadialGradient(
      p.x,
      p.y - p.r * 0.38,
      1,
      p.x,
      p.y - p.r * 0.12,
      p.r * 1.45,
    )
    knuckleGrad.addColorStop(0, 'rgba(248, 248, 248, 0.36)')
    knuckleGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.fillStyle = knuckleGrad
    ctx.fillRect(p.x - p.r * 1.7, p.y - p.r * 1.8, p.r * 3.4, p.r * 3.4)
  }
  ctx.restore()
}

function sampleHalftoneGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): HalftoneDot[] {
  const { data } = ctx.getImageData(0, 0, width, height)
  const dots: HalftoneDot[] = []
  const rowStep = DOT_SPACING * 0.88

  let rowIndex = 0
  for (let y = DOT_SPACING * 0.5; y < height - 1; y += rowStep) {
    const xOffset = (rowIndex % 2) * (DOT_SPACING * 0.5)
    for (let x = DOT_SPACING * 0.5 + xOffset; x < width - 1; x += DOT_SPACING) {
      const px = Math.round(x)
      const py = Math.round(y)
      const idx = (py * width + px) * 4
      const alpha = data[idx + 3] / 255
      if (alpha < 0.04) continue

      const lum =
        (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255
      const darkness = (1 - lum * 0.84) * alpha
      const radius = Math.min(
        MAX_DOT_RADIUS,
        Math.pow(darkness, 0.86) * MAX_DOT_RADIUS,
      )

      if (radius >= 0.36) {
        dots.push({
          x,
          y,
          baseRadius: radius,
          phase: x * 0.02 + y * 0.015,
        })
      }
    }
    rowIndex++
  }

  return dots
}

function generateLeftBrandsHand(): HalftoneDot[] {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return []

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  // Little, ring, and middle fingers layered behind dorsal hand
  paintAnatomicalLimb(
    ctx,
    [
      { x: 356, y: 150, r: 10 },
      { x: 392, y: 162, r: 8.5 },
      { x: 422, y: 174, r: 7.5 },
      { x: 444, y: 185, r: 6.2 },
    ],
    0.92,
    136,
    24,
    1.5,
  )
  paintAnatomicalLimb(
    ctx,
    [
      { x: 370, y: 136, r: 11 },
      { x: 416, y: 146, r: 9.2 },
      { x: 454, y: 158, r: 8 },
      { x: 482, y: 169, r: 6.8 },
    ],
    0.95,
    162,
    22,
    1.5,
  )
  paintAnatomicalLimb(
    ctx,
    [
      { x: 382, y: 120, r: 12 },
      { x: 442, y: 124, r: 10 },
      { x: 496, y: 131, r: 8.5 },
      { x: 540, y: 139, r: 7.2 },
    ],
    0.98,
    194,
    24,
    1.5,
  )

  // Relaxed lower thumb
  paintAnatomicalLimb(
    ctx,
    [
      { x: 300, y: 146, r: 15.5 },
      { x: 344, y: 158, r: 12.5 },
      { x: 388, y: 167, r: 10 },
      { x: 426, y: 170, r: 8 },
    ],
    0.96,
    208,
    20,
    1.5,
  )

  // Continuous forearm -> palm -> extended reaching index finger
  paintAnatomicalLimb(
    ctx,
    [
      { x: -16, y: 118, r: 44 },
      { x: 90, y: 124, r: 38 },
      { x: 190, y: 126, r: 31 },
      { x: 268, y: 124, r: 28 },
      { x: 330, y: 118, r: 31 },
      { x: 382, y: 110, r: 24 },
      { x: 428, y: 106, r: 14.5 },
      { x: 490, y: 105, r: 11.2 },
      { x: 548, y: 106, r: 9.4 },
      { x: 594, y: 110, r: 7.8 },
    ],
    1,
    218,
    24,
    2,
  )

  // Radial palm shadow + soft blurred dorsal metacarpal highlights
  ctx.save()
  ctx.filter = 'blur(8px)'
  const palmShadow = ctx.createRadialGradient(334, 142, 6, 334, 142, 68)
  palmShadow.addColorStop(0, 'rgba(18, 18, 18, 0.56)')
  palmShadow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(334, 142, 74, 34, -0.05, 0, Math.PI * 2)
  ctx.fill()

  for (let t = 0; t < 3; t++) {
    const yOff = 100 + t * 11
    const tendonGrad = ctx.createLinearGradient(272, yOff, 378, yOff + 4)
    tendonGrad.addColorStop(0, 'rgba(248, 248, 248, 0)')
    tendonGrad.addColorStop(0.5, 'rgba(248, 248, 248, 0.35)')
    tendonGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.strokeStyle = tendonGrad
    ctx.lineWidth = 4.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(272, yOff + 4)
    ctx.quadraticCurveTo(324, yOff - 2, 378, yOff + 4)
    ctx.stroke()
  }
  ctx.restore()

  // Wrist fade into left margin
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(0, 0, OFFSCREEN_W, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.06, 'rgba(0, 0, 0, 0.45)')
  wristMask.addColorStop(0.2, 'rgba(0, 0, 0, 0.95)')
  wristMask.addColorStop(0.28, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return sampleHalftoneGrid(ctx, OFFSCREEN_W, OFFSCREEN_H)
}

function generateRightClubsHand(): HalftoneDot[] {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return []

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  paintAnatomicalLimb(
    ctx,
    [
      { x: 262, y: 154, r: 10 },
      { x: 226, y: 165, r: 8.4 },
      { x: 196, y: 176, r: 7.4 },
      { x: 174, y: 186, r: 6.2 },
    ],
    0.92,
    138,
    24,
    1.5,
  )
  paintAnatomicalLimb(
    ctx,
    [
      { x: 248, y: 140, r: 11 },
      { x: 204, y: 149, r: 9.2 },
      { x: 164, y: 160, r: 8 },
      { x: 134, y: 170, r: 6.8 },
    ],
    0.95,
    166,
    22,
    1.5,
  )
  paintAnatomicalLimb(
    ctx,
    [
      { x: 236, y: 124, r: 12 },
      { x: 180, y: 130, r: 10 },
      { x: 130, y: 138, r: 8.5 },
      { x: 92, y: 146, r: 7.2 },
    ],
    0.98,
    196,
    24,
    1.5,
  )
  paintAnatomicalLimb(
    ctx,
    [
      { x: 318, y: 148, r: 15 },
      { x: 274, y: 158, r: 12 },
      { x: 232, y: 165, r: 9.8 },
      { x: 198, y: 168, r: 7.8 },
    ],
    0.96,
    208,
    20,
    1.5,
  )

  // Continuous forearm -> resting wrist -> extended reaching index finger
  paintAnatomicalLimb(
    ctx,
    [
      { x: 636, y: 134, r: 44 },
      { x: 530, y: 134, r: 38 },
      { x: 430, y: 132, r: 31 },
      { x: 356, y: 124, r: 28 },
      { x: 292, y: 114, r: 30 },
      { x: 238, y: 112, r: 23.5 },
      { x: 188, y: 110, r: 14 },
      { x: 126, y: 110, r: 11 },
      { x: 68, y: 113, r: 9.2 },
      { x: 24, y: 118, r: 7.6 },
    ],
    1,
    220,
    24,
    2,
  )

  ctx.save()
  ctx.filter = 'blur(8px)'
  const palmShadow = ctx.createRadialGradient(284, 144, 6, 284, 144, 64)
  palmShadow.addColorStop(0, 'rgba(18, 18, 18, 0.54)')
  palmShadow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(284, 144, 70, 32, 0.06, 0, Math.PI * 2)
  ctx.fill()

  for (let t = 0; t < 3; t++) {
    const yOff = 102 + t * 11
    const tendonGrad = ctx.createLinearGradient(344, yOff, 240, yOff + 4)
    tendonGrad.addColorStop(0, 'rgba(248, 248, 248, 0)')
    tendonGrad.addColorStop(0.5, 'rgba(248, 248, 248, 0.34)')
    tendonGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.strokeStyle = tendonGrad
    ctx.lineWidth = 4.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(344, yOff + 4)
    ctx.quadraticCurveTo(292, yOff - 2, 240, yOff + 4)
    ctx.stroke()
  }
  ctx.restore()

  // Wrist fade into right margin
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(OFFSCREEN_W, 0, 0, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.06, 'rgba(0, 0, 0, 0.45)')
  wristMask.addColorStop(0.2, 'rgba(0, 0, 0, 0.95)')
  wristMask.addColorStop(0.28, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return sampleHalftoneGrid(ctx, OFFSCREEN_W, OFFSCREEN_H)
}

export function HalftoneHandsHero({ onSelectRole }: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef<AudienceSide | null>(null)

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Choose your side on ClubFolio: connect brands with college clubs and student communities.',
    themeColor: '#FAF9F6',
  })

  useEffect(() => {
    hoveredRef.current = hoveredRole
  }, [hoveredRole])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const leftDots = generateLeftBrandsHand()
    const rightDots = generateRightClubsHand()

    let animId = 0
    let leftHoverVal = 0
    let rightHoverVal = 0
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect()
      const cssW = Math.max(320, rect.width)
      const cssH = Math.max(200, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)

      const currentHover = hoveredRef.current
      const targetLeft = currentHover === 'brand' ? 1 : 0
      const targetRight = currentHover === 'club' ? 1 : 0
      leftHoverVal += (targetLeft - leftHoverVal) * 0.12
      rightHoverVal += (targetRight - rightHoverVal) * 0.12

      const t = reduced ? 0 : (now - startTime) * 0.001
      const isCompact = cssW < 640

      const handScale = isCompact
        ? (cssW * 0.48) / OFFSCREEN_W
        : Math.min((cssW * 0.49) / OFFSCREEN_W, (cssH * 0.94) / OFFSCREEN_H)

      const dotCompensation = isCompact ? 1.3 : 1.0

      // Autonomous reaching drift: ±14px horizontal, ±8px vertical, ±1.5deg tilt (out of phase)
      const driftX = isCompact ? 6 : 14
      const driftY = isCompact ? 4 : 8
      const pullX = isCompact ? 10 : 22

      const leftPhase = Math.sin(t * 0.9)
      const rightPhase = Math.sin(t * 0.9 + 1.35)

      const leftBaseX = cssW * 0.478 - OFFSCREEN_W * handScale
      const leftBaseY = cssH * 0.44 - OFFSCREEN_H * handScale * 0.5
      const leftDx = leftPhase * driftX + leftHoverVal * pullX
      const leftDy = Math.sin(t * 0.72 + 0.4) * driftY + leftHoverVal * (pullX * 0.25)
      const leftRot =
        0.18 +
        (reduced ? 0 : Math.sin(t * 0.65) * MAX_TILT_RAD) -
        leftHoverVal * 0.014

      const rightBaseX = cssW * 0.522
      const rightBaseY = cssH * 0.56 - OFFSCREEN_H * handScale * 0.5
      const rightDx = -rightPhase * driftX - rightHoverVal * pullX
      const rightDy =
        Math.sin(t * 0.72 + 1.85) * driftY - rightHoverVal * (pullX * 0.25)
      const rightRot =
        -0.18 +
        (reduced ? 0 : Math.sin(t * 0.65 + 1.2) * MAX_TILT_RAD) +
        rightHoverVal * 0.014

      const leftAlpha = currentHover === 'club' ? 0.6 : 0.9 + leftHoverVal * 0.1
      const rightAlpha = currentHover === 'brand' ? 0.6 : 0.9 + rightHoverVal * 0.1

      // Draw Left Hand (Brands)
      ctx.save()
      ctx.translate(
        leftBaseX + OFFSCREEN_W * handScale * 0.5 + leftDx,
        leftBaseY + OFFSCREEN_H * handScale * 0.5 + leftDy,
      )
      ctx.rotate(leftRot)
      ctx.scale(handScale, handScale)
      ctx.translate(-OFFSCREEN_W * 0.5, -OFFSCREEN_H * 0.5)
      ctx.fillStyle = `rgba(17, 17, 17, ${leftAlpha.toFixed(3)})`
      ctx.beginPath()

      const leftBoost = (1 + leftHoverVal * 0.18) * dotCompensation
      for (let i = 0; i < leftDots.length; i++) {
        const dot = leftDots[i]
        const shimmer = reduced ? 1 : 0.92 + 0.15 * Math.sin(t * 2.2 - dot.phase)
        const r = dot.baseRadius * shimmer * leftBoost
        ctx.moveTo(dot.x + r, dot.y)
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()

      // Draw Right Hand (Clubs)
      ctx.save()
      ctx.translate(
        rightBaseX + OFFSCREEN_W * handScale * 0.5 + rightDx,
        rightBaseY + OFFSCREEN_H * handScale * 0.5 + rightDy,
      )
      ctx.rotate(rightRot)
      ctx.scale(handScale, handScale)
      ctx.translate(-OFFSCREEN_W * 0.5, -OFFSCREEN_H * 0.5)
      ctx.fillStyle = `rgba(17, 17, 17, ${rightAlpha.toFixed(3)})`
      ctx.beginPath()

      const rightBoost = (1 + rightHoverVal * 0.18) * dotCompensation
      for (let i = 0; i < rightDots.length; i++) {
        const dot = rightDots[i]
        const shimmer = reduced
          ? 1
          : 0.92 + 0.15 * Math.sin(t * 2.2 - dot.phase + 1.1)
        const r = dot.baseRadius * shimmer * rightBoost
        ctx.moveTo(dot.x + r, dot.y)
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()

      if (!reduced) {
        animId = window.requestAnimationFrame(renderFrame)
      }
    }

    animId = window.requestAnimationFrame(renderFrame)

    const onResize = () => {
      if (reduced) {
        window.requestAnimationFrame(renderFrame)
      }
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced])

  const isBrandHovered = hoveredRole === 'brand'
  const isClubHovered = hoveredRole === 'club'

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-[#FAF9F6] text-[#111111]">
      {/* Minimal Editorial Top Header */}
      <header className="px-5 py-5 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="light" size="sm" />
          <span className="cf-mono-label text-[11px] text-[#4A4E62]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Editorial Centerpiece */}
      <main className="flex flex-1 flex-col justify-center py-4 sm:py-8">
        {/* Center Hero Typography */}
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl px-5 text-center sm:px-8"
        >
          <p className="cf-mono-label text-[11px] text-[#4A4E62]">
            CAMPUS PARTNERSHIP NETWORK
          </p>

          <h1
            className="mt-2.5 font-serif font-normal uppercase tracking-[-0.025em] text-[#111111]"
            style={{
              fontSize: 'clamp(3.35rem, 8.8vw, 7.25rem)',
              lineHeight: 0.94,
            }}
          >
            CLUBFOLIO
          </h1>

          <p className="mt-3 font-serif text-2xl italic tracking-[-0.01em] text-[#111111] sm:text-3xl md:text-[34px]">
            Make the connection stronger.
          </p>
        </motion.div>

        {/* Halftone Dot-Matrix Canvas Stage */}
        <section
          aria-label="Choose Brands or Clubs"
          className="relative mx-auto mt-4 w-full max-w-[1440px] sm:mt-6"
        >
          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[220px] w-full sm:h-[300px] md:h-[340px] lg:h-[380px]"
            />

            {/* Direct interactive hit areas over Left (Brands) & Right (Clubs) hands */}
            <div className="absolute inset-0 grid grid-cols-2">
              <button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Explore as Brands"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
              />
              <button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Explore as Clubs"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
              />
            </div>
          </div>

          {/* Minimal Editorial Pill Controls beneath Left (Brands) & Right (Clubs) Hands */}
          <div className="mx-auto mt-3 grid max-w-4xl grid-cols-2 gap-4 px-5 sm:mt-4 sm:gap-10 sm:px-8">
            <div className="flex justify-center sm:justify-end sm:pr-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isBrandHovered
                    ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] shadow-[0_8px_24px_rgba(17,17,17,0.16)]'
                    : 'border-[rgba(17,17,17,0.22)] bg-[#FAF9F6] text-[#111111] hover:border-[#111111]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#F2B84B]"
                  aria-hidden="true"
                />
                <span>Brands</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isBrandHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <div className="flex justify-center sm:justify-start sm:pl-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isClubHovered
                    ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] shadow-[0_8px_24px_rgba(17,17,17,0.16)]'
                    : 'border-[rgba(17,17,17,0.22)] bg-[#FAF9F6] text-[#111111] hover:border-[#111111]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#E8553D]"
                  aria-hidden="true"
                />
                <span>Clubs</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isClubHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[rgba(17,17,17,0.08)] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#4A4E62] sm:flex-row">
          <p>Select Brands or Clubs to open the interactive showcase.</p>
          <p className="cf-mono-label text-[10px] text-[#4A4E62]">
            Where Brands Meet Campus
          </p>
        </div>
      </footer>
    </div>
  )
}
