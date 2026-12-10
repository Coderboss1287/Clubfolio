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

const OFFSCREEN_W = 640
const OFFSCREEN_H = 340
const DOT_SPACING = 5
const MAX_DOT_RADIUS = 2.3
const MAX_TILT_RAD = (1.5 * Math.PI) / 180

/**
 * Helper to paint a contoured Path2D anatomical region with directional 3D studio shading
 * and a delicate soft-alpha edge contour so halftone sampling renders crisp stippled edges.
 */
function paintShadedPath(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  gradPoints: [number, number, number, number],
  stops: ReadonlyArray<[number, string]>,
  options?: {
    blurPx?: number
    edgeAlpha?: number
    edgeWidth?: number
  },
) {
  const { blurPx = 1.4, edgeAlpha = 0.48, edgeWidth = 2.1 } = options ?? {}

  ctx.save()
  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`
  }
  const grad = ctx.createLinearGradient(...gradPoints)
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color)
  }
  ctx.fillStyle = grad
  ctx.fill(path)
  ctx.restore()

  if (edgeAlpha > 0) {
    ctx.save()
    ctx.strokeStyle = `rgba(20, 20, 20, ${edgeAlpha})`
    ctx.lineWidth = edgeWidth
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(path)
    ctx.restore()
  }
}

/**
 * Samples the offscreen shaded hand into a staggered monochrome halftone dot matrix
 * (radius 0..2.3px on desktop, step-adapted at compact widths to keep crisp dot separation).
 */
function sampleHalftoneGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dotStep = DOT_SPACING,
): HalftoneDot[] {
  const { data } = ctx.getImageData(0, 0, width, height)
  const dots: HalftoneDot[] = []
  const rowStep = dotStep * 0.88
  const radiusScale = dotStep / DOT_SPACING

  let rowIndex = 0
  for (let y = dotStep * 0.5; y < height - 1; y += rowStep) {
    const xOffset = (rowIndex % 2) * (dotStep * 0.5)
    for (let x = dotStep * 0.5 + xOffset; x < width - 1; x += dotStep) {
      const px = Math.round(x)
      const py = Math.round(y)
      const idx = (py * width + px) * 4
      const alpha = data[idx + 3] / 255
      if (alpha < 0.05) continue

      const lum =
        (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255
      const darkness = (1 - lum * 0.85) * alpha
      const radius =
        Math.min(MAX_DOT_RADIUS, Math.pow(darkness, 0.88) * MAX_DOT_RADIUS) *
        radiusScale

      if (radius >= 0.34 * radiusScale) {
        dots.push({
          x,
          y,
          baseRadius: radius,
          phase: x * 0.019 + y * 0.014,
        })
      }
    }
    rowIndex++
  }

  return dots
}

/**
 * Paints Left Hand ("Brands"): classical outstretched reaching hand with
 * soft organic cuff drapery fading from the left edge, sculpted wrist/palm, relaxed thumb,
 * gracefully proportioned index & middle fingers, and curled ring & pinky fingers.
 */
function createLeftBrandsCanvas(): HTMLCanvasElement | null {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  // 1. Curled Pinky (receded shadow behind ring finger)
  const pinkyPath = new Path2D(
    'M 326 164 C 352 173, 372 185, 389 200 C 402 211, 412 222, 403 229 C 394 234, 379 223, 365 211 C 349 197, 331 188, 309 182 Z',
  )
  paintShadedPath(
    ctx,
    pinkyPath,
    [345, 174, 396, 224],
    [
      [0, 'rgb(154,154,154)'],
      [0.55, 'rgb(84,84,84)'],
      [1, 'rgb(34,34,34)'],
    ],
    { edgeAlpha: 0.38, edgeWidth: 1.7 },
  )

  // 2. Curled Ring Finger (tucked softly below middle)
  const ringPath = new Path2D(
    'M 352 146 C 384 154, 414 167, 437 182 C 452 192, 461 203, 451 211 C 441 217, 424 206, 405 194 C 383 180, 360 171, 334 166 Z',
  )
  paintShadedPath(
    ctx,
    ringPath,
    [382, 152, 434, 206],
    [
      [0, 'rgb(180,180,180)'],
      [0.5, 'rgb(104,104,104)'],
      [1, 'rgb(38,38,38)'],
    ],
    { edgeAlpha: 0.42, edgeWidth: 1.8 },
  )

  // 3. Gently Extended Middle Finger (natural proximal-to-distal taper below index)
  const middlePath = new Path2D(
    'M 374 124 C 416 125, 456 129, 492 135 C 517 139, 536 143, 543 150 C 547 156, 541 162, 526 160 C 497 156, 464 150, 424 148 C 398 147, 378 146, 360 146 Z',
  )
  paintShadedPath(
    ctx,
    middlePath,
    [445, 123, 445, 160],
    [
      [0, 'rgb(214,214,214)'],
      [0.42, 'rgb(164,164,164)'],
      [0.75, 'rgb(88,88,88)'],
      [1, 'rgb(36,36,36)'],
    ],
    { edgeAlpha: 0.45, edgeWidth: 1.9 },
  )

  // 4. Primary Anatomical Forearm, Wrist, Dorsal Hand & Extended Index Finger
  const armHandIndexPath = new Path2D(
    'M -12 108 ' +
      'C 42 107, 98 111, 146 117 ' +
      'C 178 121, 202 123, 228 119 ' + // wrist dip
      'C 254 114, 276 101, 308 95 ' + // dorsal metacarpal arch
      'C 338 90, 364 94, 390 99 ' + // index MCP knuckle
      'C 430 105, 474 108, 516 111 ' + // proximal -> middle phalanx
      'C 545 113, 567 117, 574 124 ' + // distal phalanx + tip
      'C 576 130, 567 135, 549 135 ' + // fingertip pad
      'C 509 134, 464 131, 416 131 ' + // index underside
      'C 388 131, 374 139, 358 154 ' + // web into palm heel
      'C 340 172, 314 183, 282 183 ' + // palm hypothenar curve
      'C 248 183, 224 176, 194 175 ' + // wrist underside
      'C 138 174, 68 180, -12 184 Z',
  )
  paintShadedPath(
    ctx,
    armHandIndexPath,
    [290, 92, 290, 188],
    [
      [0, 'rgb(228,228,228)'],
      [0.3, 'rgb(198,198,198)'],
      [0.65, 'rgb(118,118,118)'],
      [1, 'rgb(34,34,34)'],
    ],
    { blurPx: 1.6, edgeAlpha: 0.5, edgeWidth: 2.1 },
  )

  // Soft 3D anatomical shading inside forearm, organic cuff folds, palm hollow & knuckles
  ctx.save()
  ctx.clip(armHandIndexPath)
  ctx.filter = 'blur(7px)'

  // Palm & lower wrist hollow shadow
  const palmShadow = ctx.createRadialGradient(304, 164, 8, 304, 164, 72)
  palmShadow.addColorStop(0, 'rgba(24, 24, 24, 0.52)')
  palmShadow.addColorStop(1, 'rgba(24, 24, 24, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(304, 162, 78, 34, -0.05, 0, Math.PI * 2)
  ctx.fill()

  // Ulnar wrist bone highlight (circular fill so no box edge can appear)
  const wristHighlight = ctx.createRadialGradient(216, 128, 3, 216, 128, 32)
  wristHighlight.addColorStop(0, 'rgba(248, 248, 248, 0.55)')
  wristHighlight.addColorStop(1, 'rgba(248, 248, 248, 0)')
  ctx.fillStyle = wristHighlight
  ctx.beginPath()
  ctx.arc(216, 128, 34, 0, Math.PI * 2)
  ctx.fill()

  // Dorsal tendon ridges radiating toward MCP knuckles
  for (let i = 0; i < 3; i++) {
    const y0 = 114 + i * 11
    ctx.strokeStyle = 'rgba(246, 246, 246, 0.34)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(246, y0 + 5)
    ctx.quadraticCurveTo(306, y0 - 2, 366, y0 + 6)
    ctx.stroke()
  }

  // Organic curved sleeve cuff fold shading (blurred soft strokes — zero rect seams)
  ctx.filter = 'blur(5px)'
  ctx.strokeStyle = 'rgba(18, 18, 18, 0.28)'
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(86, 108)
  ctx.quadraticCurveTo(79, 146, 93, 182)
  ctx.moveTo(114, 110)
  ctx.quadraticCurveTo(106, 146, 118, 180)
  ctx.stroke()
  ctx.restore()

  // Delicate cuff-fold & knuckle/nail crease accents (dotted through sampling)
  ctx.save()
  ctx.strokeStyle = 'rgba(28, 28, 28, 0.36)'
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(89, 113)
  ctx.quadraticCurveTo(83, 146, 95, 177)
  ctx.moveTo(116, 115)
  ctx.quadraticCurveTo(108, 146, 119, 176)
  // PIP & DIP joint creases + subtle index nail contour
  ctx.moveTo(444, 109)
  ctx.quadraticCurveTo(446, 114, 443, 120)
  ctx.moveTo(506, 112)
  ctx.quadraticCurveTo(508, 117, 505, 122)
  ctx.moveTo(553, 117)
  ctx.quadraticCurveTo(564, 117, 569, 122)
  ctx.stroke()
  ctx.restore()

  // 5. Relaxed Anatomical Thumb (layered smoothly into thenar palm base)
  const thumbPath = new Path2D(
    'M 254 155 ' +
      'C 282 155, 310 160, 338 169 ' +
      'C 366 179, 395 186, 417 188 ' +
      'C 429 189, 433 197, 424 203 ' +
      'C 406 211, 376 211, 344 203 ' +
      'C 312 195, 280 189, 244 183 Z',
  )
  paintShadedPath(
    ctx,
    thumbPath,
    [330, 156, 330, 210],
    [
      [0, 'rgb(222,222,222)'],
      [0.36, 'rgb(180,180,180)'],
      [0.74, 'rgb(100,100,100)'],
      [1, 'rgb(40,40,40)'],
    ],
    { blurPx: 1.8, edgeAlpha: 0.42, edgeWidth: 1.8 },
  )

  // Smooth lithograph wrist dissolve into background at left edge
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(0, 0, OFFSCREEN_W, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.06, 'rgba(0, 0, 0, 0.34)')
  wristMask.addColorStop(0.14, 'rgba(0, 0, 0, 0.68)')
  wristMask.addColorStop(0.24, 'rgba(0, 0, 0, 0.94)')
  wristMask.addColorStop(0.34, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return off
}

/**
 * Paints Right Hand ("Clubs"): classical Creation-of-Adam receptive pose with
 * arched wrist entering from right, relaxed downward-draped fingers, and extended index finger.
 */
function createRightClubsCanvas(): HTMLCanvasElement | null {
  const off = document.createElement('canvas')
  off.width = OFFSCREEN_W
  off.height = OFFSCREEN_H
  const ctx = off.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)

  // 1. Pinky (curled naturally behind ring finger)
  const pinkyPath = new Path2D(
    'M 294 170 C 266 184, 240 202, 222 220 C 210 232, 198 238, 191 231 C 185 224, 196 208, 214 192 C 234 175, 258 164, 286 158 Z',
  )
  paintShadedPath(
    ctx,
    pinkyPath,
    [250, 166, 202, 228],
    [
      [0, 'rgb(156,156,156)'],
      [0.55, 'rgb(84,84,84)'],
      [1, 'rgb(34,34,34)'],
    ],
    { edgeAlpha: 0.38, edgeWidth: 1.7 },
  )

  // 2. Ring Finger (relaxed proximal/distal bend)
  const ringPath = new Path2D(
    'M 272 152 C 238 164, 202 182, 174 202 C 156 215, 142 224, 134 216 C 127 208, 140 192, 162 175 C 190 154, 226 142, 260 136 Z',
  )
  paintShadedPath(
    ctx,
    ringPath,
    [214, 144, 152, 214],
    [
      [0, 'rgb(182,182,182)'],
      [0.5, 'rgb(104,104,104)'],
      [1, 'rgb(38,38,38)'],
    ],
    { edgeAlpha: 0.42, edgeWidth: 1.8 },
  )

  // 3. Middle Finger (staggered gentle arch beneath index)
  const middlePath = new Path2D(
    'M 254 132 C 210 138, 166 150, 128 166 C 102 177, 80 186, 72 178 C 65 171, 78 158, 102 146 C 142 127, 192 118, 246 116 Z',
  )
  paintShadedPath(
    ctx,
    middlePath,
    [156, 118, 172, 178],
    [
      [0, 'rgb(218,218,218)'],
      [0.44, 'rgb(164,164,164)'],
      [0.78, 'rgb(88,88,88)'],
      [1, 'rgb(36,36,36)'],
    ],
    { edgeAlpha: 0.45, edgeWidth: 1.9 },
  )

  // 4. Primary Forearm, Slender Arched Wrist, Dorsal Hand & Extended Index Finger
  const armHandIndexPath = new Path2D(
    'M 652 126 ' +
      'C 570 124, 488 124, 412 128 ' +
      'C 374 130, 348 118, 316 108 ' + // classic relaxed Creation-of-Adam wrist curve
      'C 282 98, 250 100, 218 106 ' + // dorsal metacarpals -> index MCP
      'C 172 112, 124 114, 78 120 ' + // index proximal -> middle phalanx
      'C 50 123, 28 128, 22 135 ' + // receptive slightly drooped fingertip
      'C 20 142, 32 146, 52 145 ' +
      'C 96 142, 146 138, 198 137 ' + // index underside
      'C 232 136, 254 144, 274 160 ' + // palm hollow transition
      'C 296 176, 324 184, 358 182 ' + // palm heel -> wrist base
      'C 394 180, 424 176, 464 178 ' +
      'C 526 180, 588 186, 652 192 Z',
  )
  paintShadedPath(
    ctx,
    armHandIndexPath,
    [330, 98, 330, 192],
    [
      [0, 'rgb(230,230,230)'],
      [0.3, 'rgb(200,200,200)'],
      [0.65, 'rgb(116,116,116)'],
      [1, 'rgb(34,34,34)'],
    ],
    { blurPx: 1.6, edgeAlpha: 0.5, edgeWidth: 2.1 },
  )

  // Sculpted dorsal tendon ridges, wrist bone & palm shadow
  ctx.save()
  ctx.clip(armHandIndexPath)
  ctx.filter = 'blur(7px)'

  const palmShadow = ctx.createRadialGradient(324, 166, 8, 324, 166, 72)
  palmShadow.addColorStop(0, 'rgba(24, 24, 24, 0.52)')
  palmShadow.addColorStop(1, 'rgba(24, 24, 24, 0)')
  ctx.fillStyle = palmShadow
  ctx.beginPath()
  ctx.ellipse(324, 164, 76, 34, 0.06, 0, Math.PI * 2)
  ctx.fill()

  const wristHighlight = ctx.createRadialGradient(362, 122, 3, 362, 122, 34)
  wristHighlight.addColorStop(0, 'rgba(248, 248, 248, 0.55)')
  wristHighlight.addColorStop(1, 'rgba(248, 248, 248, 0)')
  ctx.fillStyle = wristHighlight
  ctx.beginPath()
  ctx.arc(362, 122, 36, 0, Math.PI * 2)
  ctx.fill()

  for (let i = 0; i < 3; i++) {
    const y0 = 114 + i * 10
    ctx.strokeStyle = 'rgba(246, 246, 246, 0.34)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(352, y0 + 5)
    ctx.quadraticCurveTo(300, y0 - 2, 244, y0 + 6)
    ctx.stroke()
  }
  ctx.restore()

  // Delicate joint creases & index nail contour
  ctx.save()
  ctx.strokeStyle = 'rgba(28, 28, 28, 0.38)'
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(154, 114)
  ctx.quadraticCurveTo(152, 120, 155, 126)
  ctx.moveTo(94, 119)
  ctx.quadraticCurveTo(92, 124, 95, 130)
  ctx.moveTo(42, 128)
  ctx.quadraticCurveTo(30, 129, 25, 134)
  ctx.stroke()
  ctx.restore()

  // 5. Relaxed Thumb positioned naturally beneath palm
  const thumbPath = new Path2D(
    'M 346 154 ' +
      'C 316 156, 286 164, 256 172 ' +
      'C 230 179, 206 184, 186 182 ' +
      'C 175 181, 172 173, 181 167 ' +
      'C 198 156, 228 148, 260 144 ' +
      'C 292 140, 322 142, 348 146 Z',
  )
  paintShadedPath(
    ctx,
    thumbPath,
    [260, 144, 260, 184],
    [
      [0, 'rgb(220,220,220)'],
      [0.38, 'rgb(176,176,176)'],
      [0.75, 'rgb(96,96,96)'],
      [1, 'rgb(38,38,38)'],
    ],
    { blurPx: 1.7, edgeAlpha: 0.42, edgeWidth: 1.8 },
  )

  // Soft wrist dissolve into background at right edge
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  const wristMask = ctx.createLinearGradient(OFFSCREEN_W, 0, 0, 0)
  wristMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  wristMask.addColorStop(0.06, 'rgba(0, 0, 0, 0.34)')
  wristMask.addColorStop(0.14, 'rgba(0, 0, 0, 0.68)')
  wristMask.addColorStop(0.24, 'rgba(0, 0, 0, 0.94)')
  wristMask.addColorStop(0.34, 'rgba(0, 0, 0, 1)')
  wristMask.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = wristMask
  ctx.fillRect(0, 0, OFFSCREEN_W, OFFSCREEN_H)
  ctx.restore()

  return off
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

    const leftOffscreen = createLeftBrandsCanvas()
    const rightOffscreen = createRightClubsCanvas()
    const leftCtx = leftOffscreen?.getContext('2d') ?? null
    const rightCtx = rightOffscreen?.getContext('2d') ?? null

    let currentStep = 0
    let leftDots: HalftoneDot[] = []
    let rightDots: HalftoneDot[] = []

    const ensureSampledDots = (handScale: number) => {
      const targetStep = handScale < 0.45 ? 10 : handScale < 0.78 ? 7 : DOT_SPACING
      if (targetStep === currentStep) return
      currentStep = targetStep
      leftDots = leftCtx
        ? sampleHalftoneGrid(leftCtx, OFFSCREEN_W, OFFSCREEN_H, targetStep)
        : []
      rightDots = rightCtx
        ? sampleHalftoneGrid(rightCtx, OFFSCREEN_W, OFFSCREEN_H, targetStep)
        : []
    }

    let animId = 0
    let leftHoverVal = 0
    let rightHoverVal = 0
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect()
      const cssW = Math.max(320, rect.width)
      const cssH = Math.max(220, rect.height)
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
        ? (cssW * 0.495) / OFFSCREEN_W
        : Math.min((cssW * 0.495) / OFFSCREEN_W, (cssH * 0.92) / OFFSCREEN_H)

      ensureSampledDots(handScale)

      const dotCompensation = isCompact ? 0.72 : currentStep > DOT_SPACING ? 0.84 : 1.0

      // Autonomous continuous drift: ±14px X, ±8px Y, ±1.5deg tilt (out of phase)
      const driftX = isCompact ? 6 : 14
      const driftY = isCompact ? 4 : 8
      const pullX = isCompact ? 10 : 22

      const leftPhase = Math.sin(t * 0.88)
      const rightPhase = Math.sin(t * 0.88 + 1.4)

      // Left hand enters from upper-left angled downward-right (~26 deg)
      const leftAngle = (26 * Math.PI) / 180
      const leftBaseX = cssW * 0.484 - OFFSCREEN_W * handScale * 0.88
      const leftBaseY = cssH * 0.375 - OFFSCREEN_H * handScale * 0.43
      const leftDx = leftPhase * driftX + leftHoverVal * pullX
      const leftDy =
        Math.sin(t * 0.72 + 0.3) * driftY + leftHoverVal * (pullX * 0.32)
      const leftRot =
        leftAngle +
        (reduced ? 0 : Math.sin(t * 0.64) * MAX_TILT_RAD) -
        leftHoverVal * 0.015

      // Right hand enters from mid-right angled upward-left (~20 deg -> positive canvas rotation for -x vector)
      const rightAngle = (20 * Math.PI) / 180
      const rightBaseX = cssW * 0.516 - OFFSCREEN_W * handScale * 0.08
      const rightBaseY = cssH * 0.585 - OFFSCREEN_H * handScale * 0.54
      const rightDx = -rightPhase * driftX - rightHoverVal * pullX
      const rightDy =
        Math.sin(t * 0.72 + 1.8) * driftY - rightHoverVal * (pullX * 0.3)
      const rightRot =
        rightAngle +
        (reduced ? 0 : Math.sin(t * 0.64 + 1.2) * MAX_TILT_RAD) +
        rightHoverVal * 0.015

      const leftAlpha = currentHover === 'club' ? 0.6 : 0.91 + leftHoverVal * 0.09
      const rightAlpha = currentHover === 'brand' ? 0.6 : 0.91 + rightHoverVal * 0.09

      // Draw Left Hand ("Brands")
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

      // Draw Right Hand ("Clubs")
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
          <span className="cf-mono-label whitespace-nowrap text-[10px] tracking-[0.14em] text-[#4A4E62] sm:text-[11px] sm:tracking-[0.18em]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Editorial Centerpiece */}
      <main className="flex flex-1 flex-col justify-center py-3 sm:py-6">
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
          className="relative mx-auto mt-3 w-full max-w-[1440px] sm:mt-5"
        >
          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[240px] w-full sm:h-[330px] md:h-[380px] lg:h-[420px]"
            />

            {/* Direct interactive hit zones over Left (Brands) & Right (Clubs) hands */}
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
