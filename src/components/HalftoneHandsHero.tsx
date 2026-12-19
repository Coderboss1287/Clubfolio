import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

type ArmHitZone = 'left' | 'center' | 'right' | null

interface HalftoneDot {
  x: number
  y: number
  r: number
}

interface SampledLayer {
  dots: HalftoneDot[]
  lumaBuffer: Uint8Array
}

interface SampledImageCache {
  cssW: number
  cssH: number
  bleedPx: number
  sampleW: number
  centerX: number
  gapBridge: number
  inwardShiftMax: number
  bandTop: number
  bandBottom: number
  leftOpen: SampledLayer
  rightOpen: SampledLayer
  clasped: SampledLayer
}

const GRID_STEP = 2.6
const ROW_STEP = GRID_STEP * 0.88
const MAX_DOT_RADIUS = 1.12
const WHITE_CUTOFF = 236
const LUMA_CONTRAST = 1.12
const LUMA_BRIGHTNESS_OFFSET = -10
const CENTER_ZONE_HALF_WIDTH_PX = 110
const INWARD_CLASP_SHIFT_PX = 42
const MAX_FULL_SPREAD_WIDTH_PX = 1600
const PNG_ASPECT = 756 / 1344
const STAGE_HEIGHT_RATIO = 0.625
const DRAW_Y_OFFSET_RATIO = -0.172
const CLASPED_ALIGN_Y_OFFSET = -6 / 756

const CLASP_IN_DURATION_MS = 360
const UNCLASP_DURATION_MS = 360
const CLASP_HOLD_DURATION_MS = 220
const ARM_NAV_DELAY_MS = 580

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1)
  return 1 - Math.pow(1 - x, 3)
}

function computeHandsStageMetrics(cssW: number, viewportH: number) {
  const clampedW = Math.max(320, cssW)
  const heightBoundW =
    clampedW >= 768 && viewportH > 0
      ? Math.max(
          Math.min(clampedW, 1140),
          Math.round((viewportH - 355) / (PNG_ASPECT * STAGE_HEIGHT_RATIO)),
        )
      : clampedW
  const effectiveDrawW = Math.min(clampedW, MAX_FULL_SPREAD_WIDTH_PX, heightBoundW)
  const effectiveDrawH = effectiveDrawW * PNG_ASPECT
  const stageH = Math.max(132, Math.ceil(effectiveDrawH * STAGE_HEIGHT_RATIO))
  return { effectiveDrawW, effectiveDrawH, stageH }
}

/**
 * Exact solver for CSS `cubic-bezier(0.22, 1, 0.36, 1)`.
 */
function easeOutQuinticCurve(t: number): number {
  const x = clamp(t, 0, 1)
  const p1x = 0.22
  const p1y = 1.0
  const p2x = 0.36
  const p2y = 1.0

  const sampleX = (u: number) => {
    const inv = 1 - u
    return 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u
  }
  const sampleDX = (u: number) => {
    const inv = 1 - u
    return (
      3 * inv * inv * p1x +
      6 * inv * u * (p2x - p1x) +
      3 * u * u * (1 - p2x)
    )
  }
  const sampleY = (u: number) => {
    const inv = 1 - u
    return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u
  }

  let u = x
  for (let i = 0; i < 6; i += 1) {
    const err = sampleX(u) - x
    const slope = sampleDX(u)
    if (Math.abs(slope) < 1e-5) break
    u = clamp(u - err / slope, 0, 1)
  }
  return sampleY(u)
}

const PROFILE_SAMPLES = 96

function detectEdgeSpan(
  pixels: Uint8ClampedArray,
  sampleW: number,
  bandHeight: number,
  col: number,
): { top: number; bot: number } | null {
  let top = -1
  let bot = -1
  for (let row = 0; row < bandHeight; row += 1) {
    const idx = (row * sampleW + col) * 4
    const alpha = pixels[idx + 3]
    if (alpha < 16) continue
    const luma =
      0.299 * pixels[idx] +
      0.587 * pixels[idx + 1] +
      0.114 * pixels[idx + 2]
    if (luma <= WHITE_CUTOFF) {
      if (top === -1) top = row
      bot = row
    }
  }
  if (top === -1 || bot - top < 12) return null
  return { top, bot }
}

function fitLinearEdge(
  points: Array<{ d: number; y: number }>,
): { intercept: number; slope: number } {
  const n = points.length
  if (n === 0) return { intercept: 0, slope: 0 }
  if (n === 1) return { intercept: points[0].y, slope: 0 }
  let sumD = 0
  let sumY = 0
  let sumDD = 0
  let sumDY = 0
  for (let i = 0; i < n; i += 1) {
    const { d, y } = points[i]
    sumD += d
    sumY += y
    sumDD += d * d
    sumDY += d * y
  }
  const denom = n * sumDD - sumD * sumD
  if (Math.abs(denom) < 1e-6) {
    return { intercept: sumY / n, slope: 0 }
  }
  const slope = (n * sumDY - sumD * sumY) / denom
  const intercept = (sumY - slope * sumD) / n
  return { intercept, slope }
}

function sampleNormalizedColumnLuma(
  pixels: Uint8ClampedArray,
  sampleW: number,
  bandHeight: number,
  col: number,
  top: number,
  bot: number,
  outProfile: Float32Array,
) {
  const h = Math.max(1, bot - top)
  for (let i = 0; i < PROFILE_SAMPLES; i += 1) {
    const v = i / (PROFILE_SAMPLES - 1)
    const yf = clamp(top + v * h, 0, bandHeight - 1)
    const y0 = Math.floor(yf)
    const y1 = Math.min(bandHeight - 1, y0 + 1)
    const fy = yf - y0
    const idx0 = (y0 * sampleW + col) * 4
    const idx1 = (y1 * sampleW + col) * 4
    const l0 =
      0.299 * pixels[idx0] +
      0.587 * pixels[idx0 + 1] +
      0.114 * pixels[idx0 + 2]
    const l1 =
      0.299 * pixels[idx1] +
      0.587 * pixels[idx1 + 1] +
      0.114 * pixels[idx1 + 2]
    outProfile[i] = lerp(l0, l1, fy)
  }
}

function smoothProfile(src: Float32Array, radius: number): Float32Array {
  const out = new Float32Array(src.length)
  for (let i = 0; i < src.length; i += 1) {
    let sum = 0
    let wSum = 0
    for (let k = -radius; k <= radius; k += 1) {
      const idx = clamp(i + k, 0, src.length - 1)
      const w = radius + 1 - Math.abs(k)
      sum += src[idx] * w
      wSum += w
    }
    out[i] = sum / wSum
  }
  return out
}

function sampleProfileAt(profile: Float32Array, v: number): number {
  const f = clamp(v, 0, 1) * (profile.length - 1)
  const i0 = Math.floor(f)
  const i1 = Math.min(profile.length - 1, i0 + 1)
  return lerp(profile[i0], profile[i1], f - i0)
}

function extendSingleForearmSide(
  pixels: Uint8ClampedArray,
  sampleW: number,
  bandHeight: number,
  edgeCol: number,
  direction: -1 | 1, // -1 = extend left, +1 = extend right
  drawW: number,
) {
  const slopeSpan = clamp(Math.round(drawW * 0.08), 24, 96)
  const edgeBlendSpan = clamp(Math.round(drawW * 0.02), 10, 26)
  const inwardStep = -direction

  const topPts: Array<{ d: number; y: number }> = []
  const botPts: Array<{ d: number; y: number }> = []
  const colProfiles: Float32Array[] = []
  const colTops: number[] = []
  const colBots: number[] = []

  // Collect forearm silhouette & normalized grayscale texture inward from edgeCol
  for (let d = 0; d <= slopeSpan; d += 1) {
    const col = edgeCol + d * inwardStep
    if (col < 0 || col >= sampleW) break
    const span = detectEdgeSpan(pixels, sampleW, bandHeight, col)
    if (!span) continue
    topPts.push({ d, y: span.top })
    botPts.push({ d, y: span.bot })

    const prof = new Float32Array(PROFILE_SAMPLES)
    sampleNormalizedColumnLuma(
      pixels,
      sampleW,
      bandHeight,
      col,
      span.top,
      span.bot,
      prof,
    )
    colProfiles.push(prof)
    colTops.push(span.top)
    colBots.push(span.bot)
  }

  if (topPts.length < 4 || colProfiles.length < 4) return

  // Compute exact outward forearm slope (moving away from wrist toward shoulder)
  const topFit = fitLinearEdge(topPts)
  const botFit = fitLinearEdge(botPts)
  const rawAnchorTop = colTops[0]
  const rawAnchorBot = colBots[0]
  // Since d increases inward, moving outward flips the sign of slope
  const outwardSlopeTop = clamp(-topFit.slope, -0.26, 0.06)
  const outwardSlopeBot = clamp(-botFit.slope, -0.14, 0.14)

  // Average clean cross-sectional cylindrical lighting profile (zero noise striping)
  const meanProfileRaw = new Float32Array(PROFILE_SAMPLES)
  const profileAvgCount = Math.min(colProfiles.length, edgeBlendSpan)
  for (let i = 0; i < PROFILE_SAMPLES; i += 1) {
    let sum = 0
    for (let c = 0; c < profileAvgCount; c += 1) {
      sum += colProfiles[c][i]
    }
    meanProfileRaw[i] = sum / profileAvgCount
  }
  const smoothCylProfile = smoothProfile(meanProfileRaw, 4)
  const edgeProfile = smoothProfile(colProfiles[0], 1)

  // Also capture a soft low-frequency mirror-folded forearm texture window for organic skin continuity
  const mirrorPeriod = Math.max(24, Math.min(colProfiles.length - 1, Math.round(drawW * 0.075)))
  const mirrorFiltered: Float32Array[] = colProfiles.slice(0, mirrorPeriod + 1).map((p) =>
    smoothProfile(p, 2),
  )

  const decayPx = Math.max(240, drawW * 0.42)
  const fadeInSpan = clamp(Math.round(drawW * 0.045), 24, 64)
  const outStart = direction === -1 ? edgeCol - 1 : edgeCol + 1
  const outEnd = direction === -1 ? 0 : sampleW - 1
  const totalOutDist = Math.abs(outEnd - edgeCol)

  for (let step = 1; step <= totalOutDist; step += 1) {
    const col = outStart + (step - 1) * direction
    if (col < 0 || col >= sampleW) break

    // C1-continuous exponential slope easing toward shoulder (zero kink at edgeCol)
    const curveFactor = decayPx * (1 - Math.exp(-step / decayPx))
    let extTop = rawAnchorTop + outwardSlopeTop * curveFactor
    let extBot = rawAnchorBot + outwardSlopeBot * curveFactor
    if (extBot - extTop < 24) {
      const mid = (extTop + extBot) * 0.5
      extTop = mid - 12
      extBot = mid + 12
    }
    const extH = extBot - extTop

    // Gentle mirrored forearm texture sample (cosine ping-pong fold avoids seam creases)
    const mirrorPhase = step / mirrorPeriod
    const cycle = Math.floor(mirrorPhase)
    const frac = mirrorPhase - cycle
    const pingPong = cycle % 2 === 0 ? frac : 1 - frac
    const easedMirror = smoothstep(0, 1, pingPong)
    const mIdxFloat = easedMirror * (mirrorFiltered.length - 1)
    const m0 = Math.floor(mIdxFloat)
    const m1 = Math.min(mirrorFiltered.length - 1, m0 + 1)
    const mFrac = mIdxFloat - m0

    const anchorMix = smoothstep(0, fadeInSpan, step)
    const textureMix = smoothstep(6, fadeInSpan, step) * 0.38
    // Gently ease deep underside shadow as forearm recedes toward edge/shoulder
    const undersideEase = smoothstep(0, decayPx * 1.4, step) * 0.16

    for (let row = 0; row < bandHeight; row += 1) {
      const dstIdx = (row * sampleW + col) * 4
      // Soft ~1.6px anti-aliased edge feathering to pure #FFFFFF background
      const distTop = row - extTop
      const distBot = extBot - row
      if (distTop < -1.5 || distBot < -1.5) {
        pixels[dstIdx] = 255
        pixels[dstIdx + 1] = 255
        pixels[dstIdx + 2] = 255
        pixels[dstIdx + 3] = 255
        continue
      }

      const v = clamp((row - extTop) / extH, 0, 1)
      const edgeSample = sampleProfileAt(edgeProfile, v)
      const cylSample = sampleProfileAt(smoothCylProfile, v)
      const mirrorSample = lerp(
        sampleProfileAt(mirrorFiltered[m0], v),
        sampleProfileAt(mirrorFiltered[m1], v),
        mFrac,
      )

      const baseLuma = lerp(
        edgeSample,
        lerp(cylSample, mirrorSample, textureMix),
        anchorMix,
      )
      // Subtle relief on the very darkest underside band far from the wrist
      const bottomShadowWeight = smoothstep(0.68, 1.0, v)
      const liftedLuma = lerp(
        baseLuma,
        Math.max(baseLuma, 148),
        bottomShadowWeight * undersideEase,
      )

      // Smooth silhouette feathering into pure white page ground
      const edgeAlpha =
        clamp((distTop + 1.5) / 3.0, 0, 1) * clamp((distBot + 1.5) / 3.0, 0, 1)
      const finalLuma = Math.round(clamp(lerp(255, liftedLuma, edgeAlpha), 0, 255))

      pixels[dstIdx] = finalLuma
      pixels[dstIdx + 1] = finalLuma
      pixels[dstIdx + 2] = finalLuma
      pixels[dstIdx + 3] = 255
    }
  }
}

function extendForearmSmooth(
  pixels: Uint8ClampedArray,
  sampleW: number,
  bandHeight: number,
  imgLeftEdgeCol: number,
  imgRightEdgeCol: number,
  extendLeft: boolean,
  extendRight: boolean,
  drawW: number,
) {
  if (extendLeft && imgLeftEdgeCol > 0) {
    extendSingleForearmSide(pixels, sampleW, bandHeight, imgLeftEdgeCol, -1, drawW)
  }
  if (extendRight && imgRightEdgeCol < sampleW - 1) {
    extendSingleForearmSide(pixels, sampleW, bandHeight, imgRightEdgeCol, 1, drawW)
  }
}

function sampleLayerToHalftoneDots(
  img: HTMLImageElement,
  offCanvas: HTMLCanvasElement,
  offCtx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  bleedPx: number,
  bandTop: number,
  bandBottom: number,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number,
  extendLeft: boolean,
  extendRight: boolean,
): SampledLayer {
  const sampleW = cssW + bleedPx * 2
  const bandHeight = Math.max(1, bandBottom - bandTop)
  if (offCanvas.width !== sampleW || offCanvas.height !== cssH) {
    offCanvas.width = sampleW
    offCanvas.height = cssH
  }

  offCtx.fillStyle = '#FFFFFF'
  offCtx.fillRect(0, 0, sampleW, cssH)
  offCtx.drawImage(img, bleedPx + drawX, drawY, drawW, drawH)

  const imgData = offCtx.getImageData(0, bandTop, sampleW, bandHeight)
  const imgPixels = imgData.data

  const imgLeftEdgeCol = clamp(Math.round(bleedPx + drawX) + 3, 2, sampleW - 24)
  const imgRightEdgeCol = clamp(
    Math.round(bleedPx + drawX + drawW) - 4,
    24,
    sampleW - 3,
  )
  extendForearmSmooth(
    imgPixels,
    sampleW,
    bandHeight,
    imgLeftEdgeCol,
    imgRightEdgeCol,
    extendLeft,
    extendRight,
    drawW,
  )

  const lumaBuffer = new Uint8Array(sampleW * bandHeight)

  for (let i = 0; i < sampleW * bandHeight; i += 1) {
    const pIdx = i * 4
    const alpha = imgPixels[pIdx + 3]
    if (alpha < 16) {
      lumaBuffer[i] = 255
      continue
    }
    const rawLuma =
      0.299 * imgPixels[pIdx] +
      0.587 * imgPixels[pIdx + 1] +
      0.114 * imgPixels[pIdx + 2]
    if (rawLuma > WHITE_CUTOFF) {
      lumaBuffer[i] = 255
      continue
    }
    const enhanced =
      (rawLuma - 128) * LUMA_CONTRAST + 128 + LUMA_BRIGHTNESS_OFFSET
    lumaBuffer[i] = Math.round(clamp(enhanced, 0, 255))
  }

  const dots: HalftoneDot[] = []

  const firstGridY = Math.max(
    GRID_STEP * 0.5,
    Math.floor(bandTop / ROW_STEP) * ROW_STEP + GRID_STEP * 0.5,
  )
  let rowIndex = Math.round(firstGridY / ROW_STEP)

  for (let cssY = firstGridY; cssY < bandBottom; cssY += ROW_STEP) {
    const py = clamp(Math.round(cssY) - bandTop, 0, bandHeight - 1)
    const stagger = (rowIndex % 2) * (GRID_STEP * 0.5)
    const startCol = Math.ceil((-bleedPx - stagger) / GRID_STEP)

    for (let gridCol = startCol; ; gridCol += 1) {
      const cssX = stagger + gridCol * GRID_STEP
      if (cssX >= cssW + bleedPx) break
      const px = clamp(Math.round(cssX) + bleedPx, 0, sampleW - 1)
      const luma = lumaBuffer[py * sampleW + px]
      if (luma > WHITE_CUTOFF) continue

      const darkness = clamp((WHITE_CUTOFF - luma) / WHITE_CUTOFF, 0, 1)
      const r = Math.pow(darkness, 0.78) * MAX_DOT_RADIUS
      if (r < 0.14) continue

      dots.push({
        x: cssX,
        y: cssY,
        r,
      })
    }
    rowIndex += 1
  }

  return { dots, lumaBuffer }
}

function sampleAllHandLayers(
  leftImg: HTMLImageElement,
  rightImg: HTMLImageElement,
  claspedImg: HTMLImageElement,
  offCanvas: HTMLCanvasElement,
  offCtx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  effectiveDrawW: number,
  effectiveDrawH: number,
): SampledImageCache {
  const gapBridge = Math.max(0, (cssW - effectiveDrawW) * 0.5)
  const inwardShiftMax = Math.max(
    12,
    Math.round(effectiveDrawW * (INWARD_CLASP_SHIFT_PX / 1344)),
  )
  const bleedPx = Math.max(160, Math.ceil(gapBridge + inwardShiftMax + 80))
  const sampleW = cssW + bleedPx * 2

  // Vertically frame all three hand states ([146..588] out of 756) at true 16:9 ratio
  const drawY = Math.round(effectiveDrawH * DRAW_Y_OFFSET_RATIO)
  const claspedDrawY = drawY + Math.round(effectiveDrawH * CLASPED_ALIGN_Y_OFFSET)

  const bandTop = 0
  const bandBottom = cssH

  return {
    cssW,
    cssH,
    bleedPx,
    sampleW,
    centerX: cssW * 0.5,
    gapBridge,
    inwardShiftMax,
    bandTop,
    bandBottom,
    leftOpen: sampleLayerToHalftoneDots(
      leftImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bleedPx,
      bandTop,
      bandBottom,
      0,
      drawY,
      effectiveDrawW,
      effectiveDrawH,
      true,
      false,
    ),
    rightOpen: sampleLayerToHalftoneDots(
      rightImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bleedPx,
      bandTop,
      bandBottom,
      cssW - effectiveDrawW,
      drawY,
      effectiveDrawW,
      effectiveDrawH,
      false,
      true,
    ),
    clasped: sampleLayerToHalftoneDots(
      claspedImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bleedPx,
      bandTop,
      bandBottom,
      Math.round((cssW - effectiveDrawW) * 0.5),
      claspedDrawY,
      effectiveDrawW,
      effectiveDrawH,
      true,
      true,
    ),
  }
}

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [armHoverZone, setArmHoverZone] = useState<ArmHitZone>(null)
  const [isHandshaking, setIsHandshaking] = useState(false)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)
  const [stageHeight, setStageHeight] = useState<number>(() =>
    typeof window !== 'undefined'
      ? computeHandsStageMetrics(window.innerWidth, window.innerHeight).stageH
      : 320,
  )

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const handsStageRef = useRef<HTMLDivElement>(null)
  const isHandshakingRef = useRef(false)
  const armHoverZoneRef = useRef<ArmHitZone>(null)
  const redrawFrameRef = useRef<(() => void) | null>(null)
  const onSelectRoleRef = useRef(onSelectRole)
  const onHoverSideRef = useRef(onHoverSide)
  const introReadyRef = useRef(introReady)
  const introReadyAtRef = useRef<number>(introReady ? -1 : 0)

  const liveSampleRef = useRef<{
    cache: SampledImageCache | null
    claspT: number
    offsetXLeft: number
    offsetXRight: number
  }>({
    cache: null,
    claspT: 0,
    offsetXLeft: 0,
    offsetXRight: 0,
  })

  const claspAnimRef = useRef({
    from: 0,
    target: 0,
    current: 0,
    startTime: 0,
    duration: CLASP_IN_DURATION_MS,
    holdEndTime: 0,
  })

  const isRoutingRef = useRef(false)
  const routeTimerRef = useRef<number | null>(null)

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Mumbai & Navi Mumbai campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    armHoverZoneRef.current = armHoverZone
    const side: AudienceSide | null =
      armHoverZone === 'left'
        ? 'brand'
        : armHoverZone === 'right'
          ? 'club'
          : null
    onHoverSideRef.current?.(side)
    redrawFrameRef.current?.()
  }, [armHoverZone])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    introReadyRef.current = introReady
    if (introReady && introReadyAtRef.current === 0) {
      introReadyAtRef.current = performance.now()
    }
    redrawFrameRef.current?.()
  }, [introReady])

  useEffect(() => {
    return () => {
      if (routeTimerRef.current !== null) {
        window.clearTimeout(routeTimerRef.current)
      }
    }
  }, [])

  const beginClaspTransition = (nextLock: boolean, durationOverride?: number) => {
    const now = performance.now()
    const anim = claspAnimRef.current
    const dur =
      durationOverride ?? (nextLock ? CLASP_IN_DURATION_MS : UNCLASP_DURATION_MS)
    const alreadyClasped = nextLock && anim.current >= 0.98
    anim.from = anim.current
    anim.target = nextLock ? 1 : 0
    anim.startTime = now
    anim.duration = alreadyClasped ? 0 : dur
    anim.holdEndTime = nextLock
      ? (alreadyClasped ? now : now + dur) + CLASP_HOLD_DURATION_MS
      : 0
    redrawFrameRef.current?.()
  }

  const toggleHandshake = () => {
    if (isRoutingRef.current || !introReady) return
    const next = !isHandshakingRef.current
    isHandshakingRef.current = next
    setIsHandshaking(next)
    beginClaspTransition(next)
  }

  const triggerConnect = (role: AudienceSide, campusId?: string) => {
    if (isRoutingRef.current || !introReady) return
    isRoutingRef.current = true
    setConnectingRole(role)

    if (!isHandshakingRef.current) {
      isHandshakingRef.current = true
      setIsHandshaking(true)
    }
    beginClaspTransition(true, CLASP_IN_DURATION_MS)

    routeTimerRef.current = window.setTimeout(() => {
      routeTimerRef.current = null
      onSelectRoleRef.current(role, campusId)
    }, ARM_NAV_DELAY_MS)
  }

  const sampleArmZoneAtPoint = (clientX: number, clientY: number): ArmHitZone => {
    const canvasEl = canvasRef.current
    const { cache, claspT, offsetXLeft, offsetXRight } = liveSampleRef.current
    if (!canvasEl || !cache) return null

    const rect = canvasEl.getBoundingClientRect()
    const localX = clientX - rect.left
    const localY = clientY - rect.top
    if (localY < 0 || localY > rect.height) return null

    const centerX = cache.centerX

    const checkLayerPixel = (
      layer: SampledLayer,
      srcXFloat: number,
      srcYFloat: number,
    ): boolean => {
      const py = Math.round(srcYFloat)
      if (py < cache.bandTop || py >= cache.bandBottom) return false
      const px = Math.round(srcXFloat) + cache.bleedPx
      if (px < 0 || px >= cache.sampleW) return false
      const rowOffset = (py - cache.bandTop) * cache.sampleW
      return (layer.lumaBuffer[rowOffset + px] ?? 255) <= WHITE_CUTOFF
    }

    const hitClasped =
      claspT > 0.65 && checkLayerPixel(cache.clasped, localX, localY)
    const hitLeft =
      claspT < 0.765 &&
      checkLayerPixel(cache.leftOpen, localX - offsetXLeft, localY)
    const hitRight =
      claspT < 0.765 &&
      checkLayerPixel(cache.rightOpen, localX - offsetXRight, localY)

    if (!hitClasped && !hitLeft && !hitRight) return null

    if (Math.abs(localX - centerX) <= CENTER_ZONE_HALF_WIDTH_PX) {
      return 'center'
    }
    return localX < centerX - CENTER_ZONE_HALF_WIDTH_PX ? 'left' : 'right'
  }

  useEffect(() => {
    const stageEl = handsStageRef.current
    const displayCanvas = canvasRef.current
    if (!stageEl || !displayCanvas) return
    const ctx2d = displayCanvas.getContext('2d')
    if (!ctx2d) return

    const offscreenCanvas = document.createElement('canvas')
    const offscreenCtx = offscreenCanvas.getContext('2d', {
      willReadFrequently: true,
    })
    if (!offscreenCtx) return

    let leftOpenImg: HTMLImageElement | null = null
    let rightOpenImg: HTMLImageElement | null = null
    let claspedImg: HTMLImageElement | null = null
    let cached: SampledImageCache | null = null
    let animId = 0
    let disposed = false

    const loadImg = (
      fileName: string,
      assign: (el: HTMLImageElement) => void,
    ) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.src = `${import.meta.env.BASE_URL}${fileName}`
      img.onload = () => {
        const finalize = () => {
          if (disposed) return
          assign(img)
          cached = null
          redrawFrameRef.current?.()
        }
        if (typeof img.decode === 'function') {
          void img.decode().then(finalize, finalize)
        } else {
          finalize()
        }
      }
    }

    loadImg('hand-left-open.png', (el) => {
      leftOpenImg = el
    })
    loadImg('hand-right-open.png', (el) => {
      rightOpenImg = el
    })
    loadImg('handshake.png', (el) => {
      claspedImg = el
    })

    const syncStageDimensions = () => {
      const w = Math.max(320, Math.round(stageEl.clientWidth || window.innerWidth))
      const metrics = computeHandsStageMetrics(w, window.innerHeight || 0)
      setStageHeight((prev) => (prev === metrics.stageH ? prev : metrics.stageH))
      return {
        cssW: w,
        cssH: metrics.stageH,
        effectiveDrawW: metrics.effectiveDrawW,
        effectiveDrawH: metrics.effectiveDrawH,
      }
    }

    const renderFrame = (now: number) => {
      if (disposed) return

      const { cssW, cssH, effectiveDrawW, effectiveDrawH } = syncStageDimensions()
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)

      if (displayCanvas.width !== targetW || displayCanvas.height !== targetH) {
        displayCanvas.width = targetW
        displayCanvas.height = targetH
      }

      if (
        leftOpenImg &&
        rightOpenImg &&
        claspedImg &&
        (!cached || cached.cssW !== cssW || cached.cssH !== cssH)
      ) {
        cached = sampleAllHandLayers(
          leftOpenImg,
          rightOpenImg,
          claspedImg,
          offscreenCanvas,
          offscreenCtx,
          cssW,
          cssH,
          effectiveDrawW,
          effectiveDrawH,
        )
      }

      const readyAt = introReadyAtRef.current
      if (!introReadyRef.current || readyAt === 0 || !cached) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        liveSampleRef.current.cache = null
        if (!reduced && readyAt === 0) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      // Strictly horizontal (x-axis only, y = 0) entrance
      const HANDS_DELAY_MS = reduced ? 0 : 760
      const HANDS_REVEAL_MS = reduced ? 0 : 520
      let handsRevealAlpha = 1
      let revealOffsetX = 0
      let revealActive = false
      if (readyAt > 0 && !reduced) {
        const sinceReady = now - readyAt
        if (sinceReady < HANDS_DELAY_MS) {
          handsRevealAlpha = 0
          revealActive = true
        } else if (sinceReady < HANDS_DELAY_MS + HANDS_REVEAL_MS) {
          revealActive = true
          const rawReveal = clamp(
            (sinceReady - HANDS_DELAY_MS) / HANDS_REVEAL_MS,
            0,
            1,
          )
          const easedReveal = easeOutQuinticCurve(rawReveal)
          handsRevealAlpha = smoothstep(0, 0.55, rawReveal)
          revealOffsetX = (1 - easedReveal) * 24
        }
      }

      if (handsRevealAlpha <= 0.01) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        liveSampleRef.current.cache = null
        if (revealActive) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      // Strictly horizontal (x-axis only, y = 0) two-phase clasp transition:
      // Phase 1 (0 -> 0.72 / ~260ms): smooth inward x-glide
      // Phase 2 (0.50 -> 1.00 / 180ms -> 360ms): non-ghosting cross-fade into clasped handshake
      const anim = claspAnimRef.current
      let animActive = false
      if (anim.current !== anim.target) {
        if (anim.duration <= 0) {
          anim.current = anim.target
        } else {
          const raw = clamp((now - anim.startTime) / anim.duration, 0, 1)
          anim.current = lerp(anim.from, anim.target, raw)
          if (raw < 1) {
            animActive = true
          } else {
            anim.current = anim.target
          }
        }
      } else if (anim.target === 1 && now < anim.holdEndTime) {
        animActive = true
      }

      const claspT = anim.current
      const approachT = easeOutCubic(clamp(claspT / 0.72, 0, 1))
      const openFactor = 1 - approachT

      const zone = armHoverZoneRef.current
      const inwardShift =
        (cached.gapBridge + cached.inwardShiftMax) * approachT
      const hoverNudge = zone === 'center' ? 4 * openFactor : 0

      // y = 0 locked across every pose; only x shifts horizontally
      const offsetXLeft = inwardShift + hoverNudge - revealOffsetX
      const offsetXRight = -inwardShift - hoverNudge + revealOffsetX

      liveSampleRef.current = {
        cache: cached,
        claspT,
        offsetXLeft,
        offsetXRight,
      }

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const baseOpacity = isRoutingRef.current ? 1 : handsRevealAlpha
      const openFadeOut = easeInOutCubic(clamp((claspT - 0.5) / 0.265, 0, 1))
      const claspFadeIn = easeOutCubic(clamp((claspT - 0.65) / 0.35, 0, 1))
      const openAlpha = baseOpacity * (1 - openFadeOut)
      const claspedAlpha = baseOpacity * claspFadeIn
      const claspedScaleX = lerp(0.985, 1, claspFadeIn)

      const leftOpenAlpha = zone === 'right' ? openAlpha * 0.78 : openAlpha
      const rightOpenAlpha = zone === 'left' ? openAlpha * 0.78 : openAlpha

      const renderDots = (
        dots: HalftoneDot[],
        dx: number,
        alpha: number,
        scaleX = 1,
      ) => {
        if (alpha <= 0.01) return
        ctx2d.fillStyle = `rgba(10, 10, 10, ${alpha.toFixed(3)})`
        ctx2d.beginPath()
        const centerX = cached ? cached.centerX : cssW * 0.5
        for (let i = 0; i < dots.length; i += 1) {
          const dot = dots[i]
          const rad = dot.r
          if (rad < 0.14) continue
          const sx =
            scaleX === 1 ? dot.x : centerX + (dot.x - centerX) * scaleX
          const rx = sx + dx
          if (rx < -2 || rx > cssW + 2) continue
          const ry = dot.y
          ctx2d.moveTo(rx + rad, ry)
          ctx2d.arc(rx, ry, rad, 0, Math.PI * 2)
        }
        ctx2d.fill()
      }

      renderDots(cached.leftOpen.dots, offsetXLeft, leftOpenAlpha)
      renderDots(cached.rightOpen.dots, offsetXRight, rightOpenAlpha)
      renderDots(cached.clasped.dots, 0, claspedAlpha, claspedScaleX)

      if (revealActive || animActive) {
        animId = window.requestAnimationFrame(renderFrame)
      }
    }

    redrawFrameRef.current = () => {
      window.cancelAnimationFrame(animId)
      animId = window.requestAnimationFrame(renderFrame)
    }
    animId = window.requestAnimationFrame(renderFrame)

    const onResize = () => {
      cached = null
      redrawFrameRef.current?.()
    }
    window.addEventListener('resize', onResize)

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        cached = null
        redrawFrameRef.current?.()
      })
      resizeObserver.observe(stageEl)
    }

    return () => {
      disposed = true
      redrawFrameRef.current = null
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      resizeObserver?.disconnect()
    }
  }, [reduced])

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isConnecting || !introReady) {
      if (armHoverZone !== null) setArmHoverZone(null)
      return
    }
    const target = e.target
    if (target instanceof Element && target.closest('button, a, footer')) {
      if (armHoverZone !== null) setArmHoverZone(null)
      return
    }
    const nextZone = sampleArmZoneAtPoint(e.clientX, e.clientY)
    if (nextZone !== armHoverZone) {
      setArmHoverZone(nextZone)
    }
  }

  const handleStageClick = (e: React.MouseEvent<HTMLElement>) => {
    if (isConnecting || !introReady) return
    const target = e.target
    if (target instanceof Element && target.closest('button, a, footer')) {
      return
    }
    const zone = sampleArmZoneAtPoint(e.clientX, e.clientY)
    if (!zone) return
    if (zone === 'center') {
      toggleHandshake()
      return
    }
    triggerConnect(zone === 'left' ? 'brand' : 'club')
  }

  const isConnecting = connectingRole !== null
  const isBrandHighlighted =
    connectingRole === 'brand' ||
    (!isConnecting && (hoveredRole === 'brand' || armHoverZone === 'left'))
  const isClubHighlighted =
    connectingRole === 'club' ||
    (!isConnecting && (hoveredRole === 'club' || armHoverZone === 'right'))

  return (
    <section
      aria-label="Clubfolio Role Selection"
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => setArmHoverZone(null)}
      onClick={handleStageClick}
      className={cn(
        'relative flex min-h-[calc(100dvh-52px)] flex-col justify-between overflow-x-clip bg-[#FFFFFF] pt-8 pb-6 text-[#0A0A0A] sm:pt-10 lg:pt-12',
        armHoverZone !== null && !isConnecting && 'cursor-pointer',
      )}
    >
      {/* 1. Upper / Center Block with Balanced Vertical Breathing Room */}
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center">
        {/* Step 1: ClubFolio Logo at Top-Center */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-6xl shrink-0 justify-center px-3 text-center min-[375px]:px-4 md:px-6 lg:px-8 xl:max-w-7xl"
        >
          {introReady ? (
            <motion.div
              layoutId="clubfolio-hero-logo"
              transition={{
                layout: {
                  duration: reduced ? 0 : 0.72,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              className="mx-auto w-[156px] max-w-[58vw] sm:w-[205px] md:w-[225px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[156px] max-w-[58vw] opacity-0 sm:w-[205px] md:w-[225px]"
            />
          )}
        </motion.div>

        {/* Step 2: Role Prompt + Prominent Portal Buttons */}
        <motion.div
          initial={
            reduced || !startedWithIntro
              ? { opacity: introReady ? 1 : 0, y: 0 }
              : { opacity: 0, y: 20 }
          }
          animate={
            introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          transition={{
            duration: reduced ? 0.16 : 0.52,
            delay:
              !introReady || reduced
                ? 0
                : startedWithIntro
                  ? 0.56
                  : 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            'pointer-events-auto isolate mx-auto mt-5 w-full max-w-6xl shrink-0 px-3 min-[375px]:mt-6 min-[375px]:px-4 md:mt-8 md:px-6 lg:px-8 xl:max-w-7xl',
            (!introReady || isConnecting) && 'pointer-events-none',
          )}
        >
          <p className="mb-3 text-center font-sf-text text-sm font-semibold tracking-[-0.01em] text-[#0A0A0A] sm:mb-3.5 sm:text-base">
            Are you entering as a Brand or a Club?
          </p>

          <div className="mx-auto grid w-full max-w-md grid-cols-1 gap-4 px-4 md:max-w-xl md:grid-cols-2 md:gap-6 md:px-0">
            <button
              type="button"
              disabled={isConnecting || !introReady}
              onClick={() => triggerConnect('brand')}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredRole('brand')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredRole('brand')
              }}
              onBlur={() => setHoveredRole(null)}
              className={cn(
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#0A0A0A] px-6 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
                isBrandHighlighted
                  ? 'bg-[#171717] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(10,10,10,0.22)] ring-2 ring-[#1D4ED8]/35'
                  : 'bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#171717] hover:shadow-[0_10px_24px_-6px_rgba(10,10,10,0.18)]',
              )}
            >
              <span>Brand</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 shrink-0 transition-transform duration-200',
                  isBrandHighlighted && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled={isConnecting || !introReady}
              onClick={() => triggerConnect('club')}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredRole('club')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredRole('club')
              }}
              onBlur={() => setHoveredRole(null)}
              className={cn(
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#1D4ED8] px-6 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
                isClubHighlighted
                  ? 'bg-[#1E40AF] text-[#FFFFFF] shadow-[0_12px_28px_-6px_rgba(29,78,216,0.38)] ring-2 ring-[#1D4ED8]/30'
                  : 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF]',
              )}
            >
              <span>Club</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 shrink-0 transition-transform duration-200',
                  isClubHighlighted && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </button>
          </div>
        </motion.div>
      </div>

      {/* 2. Full-Width Hands Stage Connected Continuously to Both Screen Edges */}
      <div className="relative mt-6 w-full overflow-x-clip pb-6 sm:mt-8 sm:pb-8">
        <div
          ref={handsStageRef}
          style={{ height: `${stageHeight}px` }}
          className="relative w-full"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none block h-full w-full mix-blend-multiply"
            style={{
              transform: 'none',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, black 2%, black 98%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 2%, black 98%, transparent 100%)',
            }}
          />

          {/* Keyboard-accessible horizontal clasp toggle */}
          <button
            type="button"
            disabled={isConnecting || !introReady}
            aria-pressed={isHandshaking}
            onClick={toggleHandshake}
            aria-label={
              isHandshaking
                ? 'Release clasped handshake back to separated ready posture'
                : 'Clasp hands horizontally into a handshake'
            }
            className="sr-only focus:not-sr-only focus:absolute focus:left-1/2 focus:top-1/2 focus:z-20 focus:-translate-x-1/2 focus:-translate-y-1/2 focus:rounded-lg focus:bg-[#FFFFFF] focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[#000000] focus:outline-2 focus:outline-[#0047FF]"
          >
            {isHandshaking ? 'Release Handshake' : 'Clasp Handshake'}
          </button>
        </div>
      </div>
    </section>
  )
}
