import { useEffect, useRef } from 'react'
import type { AudienceSide } from '../../hooks/useAudience'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export interface HalftoneHandsCanvasProps {
  hoveredRole: AudienceSide | null
  onHoverRole: (role: AudienceSide | null) => void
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
const SAMPLE_STEP = 4.4

/**
 * Draws a sculpted, 3D-lit tapered anatomical segment (finger phalanx, thumb, or forearm)
 * on the offscreen shading canvas where white = bright highlight and black = deep shadow.
 */
function paintSculptedLimb(
  ctx: CanvasRenderingContext2D,
  points: ReadonlyArray<{ x: number; y: number; r: number }>,
  shadowBias: number = 0.9,
  highlightTone: number = 220,
  shadowTone: number = 24,
  softBlurPx: number = 0,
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
  if (softBlurPx > 0) {
    ctx.filter = `blur(${softBlurPx}px)`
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
  const mid = Math.round(highlightTone * 0.52 + shadowTone * 0.48)
  const sh = Math.round(shadowTone)

  grad.addColorStop(0, `rgb(${hi}, ${hi}, ${hi})`)
  grad.addColorStop(0.26, `rgb(${Math.round(hi * 0.9)}, ${Math.round(hi * 0.9)}, ${Math.round(hi * 0.9)})`)
  grad.addColorStop(0.65, `rgb(${mid}, ${mid}, ${mid})`)
  grad.addColorStop(1, `rgb(${sh}, ${sh}, ${sh})`)

  ctx.globalAlpha = shadowBias
  ctx.fillStyle = grad
  ctx.fill()

  ctx.clip()
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]
    const kGrad = ctx.createRadialGradient(
      p.x,
      p.y - p.r * 0.4,
      1,
      p.x,
      p.y - p.r * 0.15,
      p.r * 1.45,
    )
    kGrad.addColorStop(0, 'rgba(248, 248, 248, 0.34)')
    kGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.fillStyle = kGrad
    ctx.fillRect(p.x - p.r * 1.7, p.y - p.r * 1.8, p.r * 3.4, p.r * 3.4)
  }
  ctx.restore()
}

/**
 * Paints the Left Hand (Brands) reaching gracefully downward-right from the left edge,
 * with cohesive dorsal-to-finger lighting and natural curled trailing fingers.
 */
function buildLeftHandDots(): HalftoneDot[] {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return []

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  // 1. Little finger (softly tucked behind palm)
  paintSculptedLimb(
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
  )

  // 2. Ring finger (curled softly downward)
  paintSculptedLimb(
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
  )

  // 3. Middle finger (reaching close beneath index finger)
  paintSculptedLimb(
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
  )

  // 4. Thumb (tucked subtly under palm edge — natural relaxed curve)
  paintSculptedLimb(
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
  )

  // 5. Continuous Forearm -> Dorsal Hand -> Index Finger spine (eliminates any knuckle seam!)
  paintSculptedLimb(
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
    26,
  )

  // Sculpted palm hollow & dorsal metacarpal shading blended softly
  ctx.save()
  ctx.filter = 'blur(8px)'
  const palmShadow = ctx.createRadialGradient(334, 142, 6, 334, 142, 68)
  palmShadow.addColorStop(0, 'rgba(18, 18, 18, 0.55)')
  palmShadow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(334, 142, 74, 34, -0.05, 0, Math.PI * 2)
  ctx.fill()

  for (let t = 0; t < 3; t++) {
    const yOff = 100 + t * 11
    const tGrad = ctx.createLinearGradient(272, yOff, 378, yOff + 4)
    tGrad.addColorStop(0, 'rgba(248, 248, 248, 0)')
    tGrad.addColorStop(0.5, 'rgba(248, 248, 248, 0.35)')
    tGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.strokeStyle = tGrad
    ctx.lineWidth = 4.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(272, yOff + 4)
    ctx.quadraticCurveTo(324, yOff - 2, 378, yOff + 4)
    ctx.stroke()
  }
  ctx.restore()

  // Gentle edge fade right at the far left margin so the arm dissolves smoothly off-canvas
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(0, 0, OFFSCREEN_W, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.05, 'rgba(0, 0, 0, 0.45)')
  wristMask.addColorStop(0.18, 'rgba(0, 0, 0, 0.95)')
  wristMask.addColorStop(0.25, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return sampleOffscreenHalftone(ctx, OFFSCREEN_W, OFFSCREEN_H)
}

/**
 * Paints the Right Hand (Clubs) entering from the right edge with an arched Creation-of-Adam
 * wrist and poised extended index finger.
 */
function buildRightHandDots(): HalftoneDot[] {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return []

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  // 1. Little finger (curled softly lower right)
  paintSculptedLimb(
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
  )

  // 2. Ring finger
  paintSculptedLimb(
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
  )

  // 3. Middle finger
  paintSculptedLimb(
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
  )

  // 4. Thumb resting softly beneath palm
  paintSculptedLimb(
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
  )

  // 5. Continuous Forearm -> Resting Wrist -> Receptive Index Finger spine
  paintSculptedLimb(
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
    26,
  )

  // Soft wrist/palm shadow volume
  ctx.save()
  ctx.filter = 'blur(8px)'
  const palmShadow = ctx.createRadialGradient(284, 144, 6, 284, 144, 64)
  palmShadow.addColorStop(0, 'rgba(18, 18, 18, 0.52)')
  palmShadow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(284, 144, 70, 32, 0.06, 0, Math.PI * 2)
  ctx.fill()

  for (let t = 0; t < 3; t++) {
    const yOff = 102 + t * 11
    const tGrad = ctx.createLinearGradient(344, yOff, 240, yOff + 4)
    tGrad.addColorStop(0, 'rgba(248, 248, 248, 0)')
    tGrad.addColorStop(0.5, 'rgba(248, 248, 248, 0.34)')
    tGrad.addColorStop(1, 'rgba(248, 248, 248, 0)')
    ctx.strokeStyle = tGrad
    ctx.lineWidth = 4.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(344, yOff + 4)
    ctx.quadraticCurveTo(292, yOff - 2, 240, yOff + 4)
    ctx.stroke()
  }
  ctx.restore()

  // Gentle edge fade right at the far right margin
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(OFFSCREEN_W, 0, 0, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.05, 'rgba(0, 0, 0, 0.45)')
  wristMask.addColorStop(0.18, 'rgba(0, 0, 0, 0.95)')
  wristMask.addColorStop(0.25, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return sampleOffscreenHalftone(ctx, OFFSCREEN_W, OFFSCREEN_H)
}

function sampleOffscreenHalftone(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): HalftoneDot[] {
  const { data } = ctx.getImageData(0, 0, width, height)
  const dots: HalftoneDot[] = []
  const rowStep = SAMPLE_STEP * 0.88
  const maxDotR = SAMPLE_STEP * 0.49

  let rowIndex = 0
  for (let y = SAMPLE_STEP * 0.5; y < height - 1; y += rowStep) {
    const xOffset = (rowIndex % 2) * (SAMPLE_STEP * 0.5)
    for (let x = SAMPLE_STEP * 0.5 + xOffset; x < width - 1; x += SAMPLE_STEP) {
      const px = Math.round(x)
      const py = Math.round(y)
      const idx = (py * width + px) * 4
      const alpha = data[idx + 3] / 255
      if (alpha < 0.04) continue

      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255
      const darkness = (1 - lum * 0.84) * alpha
      const radius = Math.pow(darkness, 0.86) * maxDotR

      if (radius >= 0.36) {
        dots.push({
          x,
          y,
          baseRadius: radius,
          phase: x * 0.02 + y * 0.014,
        })
      }
    }
    rowIndex++
  }

  return dots
}

export function HalftoneHandsCanvas({
  hoveredRole,
  onHoverRole,
  onSelectRole,
}: HalftoneHandsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef<AudienceSide | null>(hoveredRole)
  const reduced = useReducedMotion()

  useEffect(() => {
    hoveredRef.current = hoveredRole
  }, [hoveredRole])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const leftDots = buildLeftHandDots()
    const rightDots = buildRightHandDots()

    let animId = 0
    let leftHoverVal = 0
    let rightHoverVal = 0
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect()
      const cssW = Math.max(320, rect.width)
      const cssH = Math.max(190, rect.height)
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
      // Scale hands so forearms anchor cleanly at outer viewport edges and fingertips reach near center
      const handScale = isCompact
        ? (cssW * 0.49) / OFFSCREEN_W
        : Math.min((cssW * 0.495) / OFFSCREEN_W, (cssH * 0.96) / OFFSCREEN_H)

      // Keep halftone dot size visually legible on small mobile viewports too
      const dotRadiusScaleCompensation = isCompact ? 1.32 : 1.0

      const leftDrift = Math.sin(t * 0.85)
      const rightDrift = Math.sin(t * 0.85 + 1.45)

      const pullDist = isCompact ? 8 : 22
      const driftDist = isCompact ? 4 : 10

      // Left Hand (Brands): enters flush from left edge, tilted diagonally downward-right toward center
      const leftBaseX = (cssW * 0.478) - OFFSCREEN_W * handScale
      const leftBaseY = cssH * 0.43 - OFFSCREEN_H * handScale * 0.5
      const leftDx = leftDrift * driftDist + leftHoverVal * pullDist
      const leftDy = leftDrift * (driftDist * 0.34) + leftHoverVal * (pullDist * 0.28)
      const leftRot = 0.18 + (reduced ? 0 : Math.sin(t * 0.62) * 0.022) - leftHoverVal * 0.015

      // Right Hand (Clubs): enters flush from right edge, tilted diagonally upward-left toward center
      const rightBaseX = cssW * 0.522
      const rightBaseY = cssH * 0.57 - OFFSCREEN_H * handScale * 0.5
      const rightDx = -rightDrift * driftDist - rightHoverVal * pullDist
      const rightDy = -rightDrift * (driftDist * 0.32) - rightHoverVal * (pullDist * 0.26)
      const rightRot = -0.18 + (reduced ? 0 : Math.sin(t * 0.62 + 1.15) * 0.022) + rightHoverVal * 0.015

      const leftAlpha = currentHover === 'club' ? 0.62 : 0.92 + leftHoverVal * 0.08
      const rightAlpha = currentHover === 'brand' ? 0.62 : 0.92 + rightHoverVal * 0.08

      // Render Left Hand Halftone Dots
      ctx.save()
      ctx.translate(
        leftBaseX + OFFSCREEN_W * handScale * 0.5 + leftDx,
        leftBaseY + OFFSCREEN_H * handScale * 0.5 + leftDy,
      )
      ctx.rotate(leftRot)
      ctx.scale(handScale, handScale)
      ctx.translate(-OFFSCREEN_W * 0.5, -OFFSCREEN_H * 0.5)
      ctx.fillStyle = `rgba(16, 20, 38, ${leftAlpha.toFixed(3)})`
      ctx.beginPath()

      const leftBoost = (1 + leftHoverVal * 0.16) * dotRadiusScaleCompensation
      for (let i = 0; i < leftDots.length; i++) {
        const dot = leftDots[i]
        const wave = reduced ? 1 : 0.94 + 0.13 * Math.sin(t * 2.15 - dot.phase)
        const r = dot.baseRadius * wave * leftBoost
        ctx.moveTo(dot.x + r, dot.y)
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()

      // Render Right Hand Halftone Dots
      ctx.save()
      ctx.translate(
        rightBaseX + OFFSCREEN_W * handScale * 0.5 + rightDx,
        rightBaseY + OFFSCREEN_H * handScale * 0.5 + rightDy,
      )
      ctx.rotate(rightRot)
      ctx.scale(handScale, handScale)
      ctx.translate(-OFFSCREEN_W * 0.5, -OFFSCREEN_H * 0.5)
      ctx.fillStyle = `rgba(16, 20, 38, ${rightAlpha.toFixed(3)})`
      ctx.beginPath()

      const rightBoost = (1 + rightHoverVal * 0.16) * dotRadiusScaleCompensation
      for (let i = 0; i < rightDots.length; i++) {
        const dot = rightDots[i]
        const wave = reduced ? 1 : 0.94 + 0.13 * Math.sin(t * 2.15 - dot.phase + 1.2)
        const r = dot.baseRadius * wave * rightBoost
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

  return (
    <div className="relative w-full overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-[220px] w-full sm:h-[300px] md:h-[340px] lg:h-[380px]"
      />

      <div className="absolute inset-0 grid grid-cols-2">
        <button
          type="button"
          onClick={() => onSelectRole('brand')}
          onMouseEnter={() => onHoverRole('brand')}
          onMouseLeave={() => onHoverRole(null)}
          onFocus={() => onHoverRole('brand')}
          onBlur={() => onHoverRole(null)}
          aria-label="Brands — Explore tied-up college clubs"
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
        />
        <button
          type="button"
          onClick={() => onSelectRole('club')}
          onMouseEnter={() => onHoverRole('club')}
          onMouseLeave={() => onHoverRole(null)}
          onFocus={() => onHoverRole('club')}
          onBlur={() => onHoverRole(null)}
          aria-label="Clubs — Discover sponsor brands"
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
        />
      </div>
    </div>
  )
}
