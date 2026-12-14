import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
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
  seamDist: number
}

interface SampledImageCache {
  cssW: number
  cssH: number
  centerX: number
  bandTop: number
  bandBottom: number
  lumaBuffer: Uint8Array
  leftDots: HalftoneDot[]
  rightDots: HalftoneDot[]
}

const GRID_STEP = 2.6
const ROW_STEP = GRID_STEP * 0.88
const MAX_DOT_RADIUS = 1.15
const WHITE_CUTOFF = 235
const CENTER_ZONE_HALF_WIDTH_PX = 95

const PUMP_DURATION_MS = 450
const ARM_NAV_CONNECT_MS = 350

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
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

function sampleHandshakeImageToHalftoneDots(
  img: HTMLImageElement,
  offCanvas: HTMLCanvasElement,
  offCtx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
): SampledImageCache {
  if (offCanvas.width !== cssW || offCanvas.height !== cssH) {
    offCanvas.width = cssW
    offCanvas.height = cssH
  }

  // Clear to pure opaque white so transparent/outside regions exceed WHITE_CUTOFF cleanly
  offCtx.fillStyle = '#FFFFFF'
  offCtx.fillRect(0, 0, cssW, cssH)

  const imgAspect =
    img.naturalWidth > 0 && img.naturalHeight > 0
      ? img.naturalHeight / img.naturalWidth
      : 756 / 1344

  // Span full width (bleeding off x=0 and x=cssW) while fitting vertically inside y ≈ 44vh..72vh band
  const drawW = cssW
  const drawH = Math.min(cssW * imgAspect, cssH * 0.78)
  const centerYTarget = cssH * 0.585
  const drawY = Math.round(centerYTarget - drawH * 0.54)

  offCtx.drawImage(img, 0, drawY, drawW, drawH)

  const bandTop = Math.max(0, Math.floor(drawY))
  const bandBottom = Math.min(cssH, Math.ceil(drawY + drawH))
  const bandHeight = Math.max(1, bandBottom - bandTop)

  const imgPixels = offCtx.getImageData(0, bandTop, cssW, bandHeight).data
  const lumaBuffer = new Uint8Array(cssW * bandHeight)

  // First pass: contrast-normalized luminance buffer for pixel-accurate hit testing & dot sizing
  for (let i = 0; i < cssW * bandHeight; i += 1) {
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
    // Subtle studio levels curve: lift near-white backdrop > 235 cleanly while deepening midtones/shadows
    const normalized = clamp((rawLuma - 10) * (255 / 236), 0, 255)
    lumaBuffer[i] = Math.round(normalized)
  }

  const centerX = cssW * 0.5
  const leftDots: HalftoneDot[] = []
  const rightDots: HalftoneDot[] = []

  const firstGridY = Math.max(
    GRID_STEP * 0.5,
    Math.floor(bandTop / ROW_STEP) * ROW_STEP + GRID_STEP * 0.5,
  )
  let rowIndex = Math.round(firstGridY / ROW_STEP)

  for (let cssY = firstGridY; cssY < bandBottom; cssY += ROW_STEP) {
    const py = clamp(Math.round(cssY) - bandTop, 0, bandHeight - 1)
    const stagger = (rowIndex % 2) * (GRID_STEP * 0.5)

    for (let cssX = stagger; cssX < cssW; cssX += GRID_STEP) {
      const px = clamp(Math.round(cssX), 0, cssW - 1)
      const luma = lumaBuffer[py * cssW + px]
      if (luma > WHITE_CUTOFF) continue

      const darkness = clamp((WHITE_CUTOFF - luma) / 215, 0, 1)
      const r = Math.pow(darkness, 0.88) * MAX_DOT_RADIUS
      if (r < 0.14) continue

      const seamDist = Math.abs(cssX - centerX)
      if (cssX < centerX) {
        leftDots.push({ x: cssX, y: cssY, r, seamDist })
      } else {
        rightDots.push({ x: cssX, y: cssY, r, seamDist })
      }
    }
    rowIndex += 1
  }

  return {
    cssW,
    cssH,
    centerX,
    bandTop,
    bandBottom,
    lumaBuffer,
    leftDots,
    rightDots,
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
  const [isPumping, setIsPumping] = useState(false)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const armHoverZoneRef = useRef<ArmHitZone>(null)
  const redrawFrameRef = useRef<(() => void) | null>(null)
  const onSelectRoleRef = useRef(onSelectRole)
  const onHoverSideRef = useRef(onHoverSide)
  const introReadyRef = useRef(introReady)
  const introReadyAtRef = useRef<number>(introReady ? -1 : 0)

  const liveSampleRef = useRef<{
    cache: SampledImageCache | null
    offsetXLeft: number
    offsetXRight: number
    offsetY: number
  }>({
    cache: null,
    offsetXLeft: 0,
    offsetXRight: 0,
    offsetY: 0,
  })

  const pumpAnimRef = useRef<{
    active: boolean
    startTime: number
    duration: number
  }>({
    active: false,
    startTime: 0,
    duration: PUMP_DURATION_MS,
  })

  const connectRef = useRef<{
    active: boolean
    role: AudienceSide | null
    campusId: string | null
    startTime: number
    didCommit: boolean
  }>({
    active: false,
    role: null,
    campusId: null,
    startTime: 0,
    didCommit: false,
  })

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Navi Mumbai, Mumbai & Pune campuses. Pick Brand or Club to connect directly.',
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
    if (onHoverSideRef.current) {
      onHoverSideRef.current(side)
    }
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
    if (reduced && redrawFrameRef.current) {
      redrawFrameRef.current()
    }
  }, [introReady, reduced])

  const startHandshakePump = (durationMs = PUMP_DURATION_MS) => {
    if (reduced) return
    pumpAnimRef.current = {
      active: true,
      startTime: performance.now(),
      duration: durationMs,
    }
    setIsPumping(true)
  }

  const triggerHandshakeCenter = () => {
    if (connectRef.current.active || !introReady) return
    startHandshakePump(PUMP_DURATION_MS)
  }

  const triggerConnect = (role: AudienceSide, campusId?: string) => {
    if (connectRef.current.active) return
    setConnectingRole(role)
    if (reduced) {
      onSelectRoleRef.current(role, campusId)
      return
    }

    startHandshakePump(ARM_NAV_CONNECT_MS)

    connectRef.current = {
      active: true,
      role,
      campusId: campusId ?? null,
      startTime: performance.now(),
      didCommit: false,
    }
  }

  const sampleArmZoneAtPoint = (clientX: number, clientY: number): ArmHitZone => {
    const { cache, offsetXLeft, offsetXRight, offsetY } = liveSampleRef.current
    if (!cache) return null

    const centerX = cache.centerX
    const localY = Math.round(clientY - offsetY)
    if (localY < cache.bandTop || localY >= cache.bandBottom) return null

    const rowOffset = (localY - cache.bandTop) * cache.cssW

    const checkHalf = (srcXFloat: number, isLeftHalf: boolean): boolean => {
      const srcX = Math.round(srcXFloat)
      if (srcX < 0 || srcX >= cache.cssW) return false
      if (isLeftHalf && srcX >= centerX) return false
      if (!isLeftHalf && srcX < centerX) return false
      const luma = cache.lumaBuffer[rowOffset + srcX] ?? 255
      return luma <= WHITE_CUTOFF
    }

    const hitLeft = checkHalf(clientX - offsetXLeft, true)
    const hitRight = checkHalf(clientX - offsetXRight, false)
    if (!hitLeft && !hitRight) return null

    if (Math.abs(clientX - centerX) <= CENTER_ZONE_HALF_WIDTH_PX) return 'center'
    return clientX < centerX - CENTER_ZONE_HALF_WIDTH_PX ? 'left' : 'right'
  }

  useEffect(() => {
    const displayCanvas = canvasRef.current
    if (!displayCanvas) return
    const ctx2d = displayCanvas.getContext('2d')
    if (!ctx2d) return

    const offscreenCanvas = document.createElement('canvas')
    const offscreenCtx = offscreenCanvas.getContext('2d', {
      willReadFrequently: true,
    })
    if (!offscreenCtx) return

    let loadedImg: HTMLImageElement | null = null
    let cached: SampledImageCache | null = null
    let animId = 0
    let disposed = false
    const startTime = performance.now()

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = `${import.meta.env.BASE_URL}handshake.png`
    img.onload = () => {
      if (disposed) return
      loadedImg = img
      cached = null
      if (reduced) {
        window.requestAnimationFrame(renderFrame)
      }
    }

    const renderFrame = (now: number) => {
      if (disposed) return

      const cssW = Math.max(320, Math.round(window.innerWidth))
      const cssH = Math.max(540, Math.round(window.innerHeight))
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)

      if (displayCanvas.width !== targetW || displayCanvas.height !== targetH) {
        displayCanvas.width = targetW
        displayCanvas.height = targetH
      }

      if (
        loadedImg &&
        (!cached || cached.cssW !== cssW || cached.cssH !== cssH)
      ) {
        cached = sampleHandshakeImageToHalftoneDots(
          loadedImg,
          offscreenCanvas,
          offscreenCtx,
          cssW,
          cssH,
        )
      }

      const readyAt = introReadyAtRef.current
      if (!introReadyRef.current || readyAt === 0 || !cached) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        liveSampleRef.current.cache = null
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      const HANDS_DELAY_MS = reduced ? 0 : 760
      const HANDS_REVEAL_MS = reduced ? 0 : 520
      let handsRevealAlpha = 1
      let revealLiftY = 0
      if (readyAt > 0 && !reduced) {
        const sinceReady = now - readyAt
        if (sinceReady < HANDS_DELAY_MS) {
          handsRevealAlpha = 0
        } else {
          const rawReveal = clamp(
            (sinceReady - HANDS_DELAY_MS) / HANDS_REVEAL_MS,
            0,
            1,
          )
          const easedReveal = easeOutQuinticCurve(rawReveal)
          handsRevealAlpha = smoothstep(0, 0.55, rawReveal)
          revealLiftY = (1 - easedReveal) * 14
        }
      }

      if (handsRevealAlpha <= 0.01) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        liveSampleRef.current.cache = null
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      // Natural handshake pump (+8px down / -4px upward rebound + subtle 2.5px clasp squeeze)
      let pumpOffsetY = 0
      let squeezePx = 0
      const pump = pumpAnimRef.current
      if (!reduced && pump.active) {
        const elapsed = now - pump.startTime
        if (elapsed >= pump.duration) {
          pump.active = false
          setIsPumping(false)
        } else {
          const p = clamp(elapsed / pump.duration, 0, 1)
          if (p < 0.55) {
            pumpOffsetY = Math.sin((p / 0.55) * Math.PI) * 8
          } else {
            pumpOffsetY = -Math.sin(((p - 0.55) / 0.45) * Math.PI) * 4
          }
          squeezePx = Math.sin(p * Math.PI) * 2.5
        }
      }

      // Commit portal transition 350ms after clicking left/right arm or top role buttons
      const activeConnect = connectRef.current
      if (
        activeConnect.active &&
        !activeConnect.didCommit &&
        now - activeConnect.startTime >= ARM_NAV_CONNECT_MS &&
        activeConnect.role
      ) {
        activeConnect.didCommit = true
        onSelectRoleRef.current(
          activeConnect.role,
          activeConnect.campusId ?? undefined,
        )
      }

      const breathPhase = reduced ? 0 : (now - startTime) * 0.001
      const idleBreathY = reduced ? 0 : Math.sin(breathPhase * 0.95) * 1.5

      const zone = armHoverZoneRef.current
      const offsetXLeft = squeezePx
      const offsetXRight = -squeezePx
      const offsetY = revealLiftY + pumpOffsetY + idleBreathY

      liveSampleRef.current = {
        cache: cached,
        offsetXLeft,
        offsetXRight,
        offsetY,
      }

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const baseOpacity = activeConnect.active ? 0.96 : handsRevealAlpha
      const leftAlpha =
        zone === 'right' ? baseOpacity * 0.8 : baseOpacity
      const rightAlpha =
        zone === 'left' ? baseOpacity * 0.8 : baseOpacity

      const renderHalf = (
        dots: HalftoneDot[],
        dx: number,
        dy: number,
        alpha: number,
      ) => {
        ctx2d.fillStyle = `rgba(10, 10, 10, ${alpha.toFixed(3)})`
        ctx2d.beginPath()
        for (let i = 0; i < dots.length; i += 1) {
          const dot = dots[i]
          const rad = dot.r
          if (rad < 0.14) continue
          const rx = dot.x + dx
          if (rx < -2 || rx > cssW + 2) continue
          const ry = dot.y + dy
          ctx2d.moveTo(rx + rad, ry)
          ctx2d.arc(rx, ry, rad, 0, Math.PI * 2)
        }
        ctx2d.fill()
      }

      renderHalf(cached.leftDots, offsetXLeft, offsetY, leftAlpha)
      renderHalf(cached.rightDots, offsetXRight, offsetY, rightAlpha)

      if (!reduced) {
        animId = window.requestAnimationFrame(renderFrame)
      }
    }

    redrawFrameRef.current = () => {
      window.requestAnimationFrame(renderFrame)
    }
    animId = window.requestAnimationFrame(renderFrame)

    const onResize = () => {
      cached = null
      if (reduced) {
        window.requestAnimationFrame(renderFrame)
      }
    }
    window.addEventListener('resize', onResize)

    return () => {
      disposed = true
      redrawFrameRef.current = null
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced])

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isConnecting || !introReady) return
    const target = e.target
    if (target instanceof Element && target.closest('button, a, footer')) {
      return
    }
    const zone = sampleArmZoneAtPoint(e.clientX, e.clientY)
    if (!zone) return
    if (zone === 'center') {
      triggerHandshakeCenter()
      return
    }
    triggerConnect(zone === 'left' ? 'brand' : 'club')
  }

  const isConnecting = connectingRole !== null
  const isBrandHighlighted =
    !isConnecting && (hoveredRole === 'brand' || armHoverZone === 'left')
  const isClubHighlighted =
    !isConnecting && (hoveredRole === 'club' || armHoverZone === 'right')

  return (
    <div
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => setArmHoverZone(null)}
      onClick={handleStageClick}
      className={cn(
        'relative flex h-dvh max-h-dvh flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#000000]',
        armHoverZone !== null && !isConnecting && 'cursor-pointer',
      )}
    >
      {/* Full-Viewport Photographic Halftone Hands Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
      />

      {/* Keyboard-accessible handshake pump trigger centered over hands */}
      <button
        type="button"
        disabled={isConnecting || !introReady}
        aria-pressed={isPumping}
        onClick={triggerHandshakeCenter}
        aria-label="Play handshake animation"
        className="sr-only focus:not-sr-only focus:fixed focus:left-1/2 focus:top-[60%] focus:z-20 focus:-translate-x-1/2 focus:-translate-y-1/2 focus:rounded-lg focus:bg-[#FFFFFF] focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[#000000] focus:outline-2 focus:outline-[#0047FF]"
      >
        Handshake
      </button>

      {/* Upper UI Layer Above Arms (relative z-10) */}
      <main className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col items-center justify-start pt-5 sm:pt-7 md:pt-8">
        {/* Step 1: Animated ClubFolio Logo at Top-Center */}
        <motion.div
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : -12 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-4xl shrink-0 justify-center px-5 text-center sm:px-8"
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
              className="mx-auto w-[170px] max-w-[58vw] sm:w-[205px] md:w-[225px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[170px] max-w-[58vw] opacity-0 sm:w-[205px] md:w-[225px]"
            />
          )}
        </motion.div>

        {/* Step 2: Role Prompt + Large Prominent Buttons Directly Above Respective Arms */}
        <motion.div
          initial={
            reduced || !startedWithIntro
              ? { opacity: introReady ? 1 : 0, y: 0 }
              : { opacity: 0, y: 20 }
          }
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : 10 }
              : introReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 20 }
          }
          transition={{
            duration: reduced ? 0.16 : isConnecting ? 0.34 : 0.52,
            delay:
              isConnecting || !introReady || reduced
                ? 0
                : startedWithIntro
                  ? 0.56
                  : 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            'pointer-events-auto mx-auto mt-5 w-full max-w-4xl shrink-0 px-5 sm:mt-7 sm:px-8 md:mt-8',
            (!introReady || isConnecting) && 'pointer-events-none',
          )}
        >
          <p className="mb-3 text-center font-sf-text text-sm font-semibold tracking-[-0.01em] text-[#000000] sm:mb-3.5 sm:text-base md:text-lg">
            Are you entering as a Brand or a Club?
          </p>

          <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-4 sm:flex-nowrap sm:gap-6">
            <motion.button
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
              whileHover={reduced || isConnecting ? undefined : { y: -3 }}
              whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
              animate={isBrandHighlighted && !reduced ? { y: -3 } : { y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[54px] min-w-[155px] flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#000000] px-7 py-3.5 font-sf-rounded text-lg font-bold transition-all duration-200 sm:min-h-[62px] sm:min-w-[210px] sm:flex-none sm:px-11 sm:py-4 sm:text-xl disabled:cursor-default',
                isBrandHighlighted
                  ? 'bg-[#171717] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,0,0,0.18)] ring-2 ring-[#0047FF]/35'
                  : 'bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]',
              )}
            >
              <span>Brand</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isBrandHighlighted && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </motion.button>

            <motion.button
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
              whileHover={reduced || isConnecting ? undefined : { y: -3 }}
              whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
              animate={isClubHighlighted && !reduced ? { y: -3 } : { y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[54px] min-w-[155px] flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#0047FF] px-7 py-3.5 font-sf-rounded text-lg font-bold transition-all duration-200 sm:min-h-[62px] sm:min-w-[210px] sm:flex-none sm:px-11 sm:py-4 sm:text-xl disabled:cursor-default',
                isClubHighlighted
                  ? 'bg-[#0039CC] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,71,255,0.32)] ring-2 ring-[#0047FF]/30'
                  : 'bg-[#0047FF] text-[#FFFFFF] hover:bg-[#0039CC] hover:shadow-[0_10px_24px_rgba(0,71,255,0.24)]',
              )}
            >
              <span>Club</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isClubHighlighted && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </motion.div>
      </main>

      {/* Quiet Editorial Footer */}
      <motion.footer
        animate={{ opacity: isConnecting ? 0 : 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'relative z-10 shrink-0 border-t border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 sm:px-8',
          isConnecting && 'pointer-events-none',
        )}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#334155] sm:flex-row">
          <p>
            Clubfolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:clubfolio01@gmail.com"
              className="font-semibold text-[#0047FF] hover:underline"
            >
              clubfolio01@gmail.com
            </a>
          </p>
          <nav
            aria-label="Footer policies"
            className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium text-[#334155]"
          >
            <Link to="/privacy" className="hover:text-[#000000] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#000000] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="hover:text-[#000000] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </motion.footer>
    </div>
  )
}
