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

interface SampledLayer {
  dots: HalftoneDot[]
  lumaBuffer: Uint8Array
}

interface SampledImageCache {
  cssW: number
  cssH: number
  centerX: number
  bandTop: number
  bandBottom: number
  leftOpen: SampledLayer
  rightOpen: SampledLayer
  clasped: SampledLayer
}

const GRID_STEP = 2.6
const ROW_STEP = GRID_STEP * 0.88
const MAX_DOT_RADIUS = 1.15
const WHITE_CUTOFF = 235
const CENTER_ZONE_HALF_WIDTH_PX = 110
const INWARD_CLASP_SHIFT_PX = 38

const CLASP_IN_DURATION_MS = 650
const UNCLASP_DURATION_MS = 650
const DIP_DURATION_MS = 500
const CLASP_HOLD_DURATION_MS = 200
const ARM_NAV_DELAY_MS = 1400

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

function sampleLayerToHalftoneDots(
  img: HTMLImageElement,
  offCanvas: HTMLCanvasElement,
  offCtx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  bandTop: number,
  bandBottom: number,
  drawY: number,
  drawW: number,
  drawH: number,
  edgePadPx: number,
): SampledLayer {
  const bandHeight = Math.max(1, bandBottom - bandTop)
  if (offCanvas.width !== cssW || offCanvas.height !== cssH) {
    offCanvas.width = cssW
    offCanvas.height = cssH
  }

  offCtx.fillStyle = '#FFFFFF'
  offCtx.fillRect(0, 0, cssW, cssH)
  offCtx.drawImage(
    img,
    -edgePadPx,
    drawY,
    drawW + edgePadPx * 2,
    drawH,
  )

  const imgPixels = offCtx.getImageData(0, bandTop, cssW, bandHeight).data
  const lumaBuffer = new Uint8Array(cssW * bandHeight)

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
    const normalized = clamp((rawLuma - 10) * (255 / 236), 0, 255)
    lumaBuffer[i] = Math.round(normalized)
  }

  const centerX = cssW * 0.5
  const dots: HalftoneDot[] = []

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

      dots.push({
        x: cssX,
        y: cssY,
        r,
        seamDist: Math.abs(cssX - centerX),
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
): SampledImageCache {
  const imgAspect =
    claspedImg.naturalWidth > 0 && claspedImg.naturalHeight > 0
      ? claspedImg.naturalHeight / claspedImg.naturalWidth
      : 756 / 1344

  // Span full width (bleeding off x=0 and x=cssW) while fitting vertically inside y ≈ 44vh..72vh band
  const drawW = cssW
  const drawH = Math.min(cssW * imgAspect, cssH * 0.78)
  const centerYTarget = cssH * 0.585
  const drawY = Math.round(centerYTarget - drawH * 0.54)

  const bandTop = Math.max(0, Math.floor(drawY))
  const bandBottom = Math.min(cssH, Math.ceil(drawY + drawH))

  return {
    cssW,
    cssH,
    centerX: cssW * 0.5,
    bandTop,
    bandBottom,
    leftOpen: sampleLayerToHalftoneDots(
      leftImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bandTop,
      bandBottom,
      drawY,
      drawW,
      drawH,
      4,
    ),
    rightOpen: sampleLayerToHalftoneDots(
      rightImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bandTop,
      bandBottom,
      drawY,
      drawW,
      drawH,
      4,
    ),
    clasped: sampleLayerToHalftoneDots(
      claspedImg,
      offCanvas,
      offCtx,
      cssW,
      cssH,
      bandTop,
      bandBottom,
      drawY,
      drawW,
      drawH,
      0,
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

  const canvasRef = useRef<HTMLCanvasElement>(null)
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
    offsetYOpen: number
    offsetYClasped: number
  }>({
    cache: null,
    claspT: 0,
    offsetXLeft: 0,
    offsetXRight: 0,
    offsetYOpen: 0,
    offsetYClasped: 0,
  })

  const claspAnimRef = useRef({
    from: 0,
    target: 0,
    current: 0,
    startTime: 0,
    duration: CLASP_IN_DURATION_MS,
    dipStartTime: 0,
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
    anim.dipStartTime = nextLock ? (alreadyClasped ? now : now + dur) : 0
    if (redrawFrameRef.current) {
      redrawFrameRef.current()
    }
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
    const {
      cache,
      claspT,
      offsetXLeft,
      offsetXRight,
      offsetYOpen,
      offsetYClasped,
    } = liveSampleRef.current
    if (!cache) return null

    const centerX = cache.centerX

    const checkLayerPixel = (
      layer: SampledLayer,
      srcXFloat: number,
      srcYFloat: number,
    ): boolean => {
      const localY = Math.round(srcYFloat)
      if (localY < cache.bandTop || localY >= cache.bandBottom) return false
      const srcX = Math.round(srcXFloat)
      if (srcX < 0 || srcX >= cache.cssW) return false
      const rowOffset = (localY - cache.bandTop) * cache.cssW
      return (layer.lumaBuffer[rowOffset + srcX] ?? 255) <= WHITE_CUTOFF
    }

    const hitClasped =
      claspT > 0.35 &&
      checkLayerPixel(cache.clasped, clientX, clientY - offsetYClasped)
    const hitLeft =
      claspT < 0.85 &&
      checkLayerPixel(
        cache.leftOpen,
        clientX - offsetXLeft,
        clientY - offsetYOpen,
      )
    const hitRight =
      claspT < 0.85 &&
      checkLayerPixel(
        cache.rightOpen,
        clientX - offsetXRight,
        clientY - offsetYOpen,
      )

    if (!hitClasped && !hitLeft && !hitRight) return null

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

    let leftOpenImg: HTMLImageElement | null = null
    let rightOpenImg: HTMLImageElement | null = null
    let claspedImg: HTMLImageElement | null = null
    let cached: SampledImageCache | null = null
    let animId = 0
    let disposed = false
    const startTime = performance.now()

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
          if (reduced) {
            window.requestAnimationFrame(renderFrame)
          }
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

      // Advance separated -> clasped handshakeProgress via cubic-bezier(0.22, 1, 0.36, 1) over 360ms
      const anim = claspAnimRef.current
      let animActive = false
      if (anim.current !== anim.target) {
        if (anim.duration <= 0) {
          anim.current = anim.target
        } else {
          const raw = clamp((now - anim.startTime) / anim.duration, 0, 1)
          const eased = easeOutQuinticCurve(raw)
          anim.current = lerp(anim.from, anim.target, eased)
          if (raw < 1) {
            animActive = true
          } else {
            anim.current = anim.target
          }
        }
      }

      // Phase 2: Deliberate vertical handshake pump (+11px downward dip, -5px upward lift, settle to 0px over 500ms + brief hold)
      let dipOffsetY = 0
      if (anim.target === 1 && anim.dipStartTime > 0) {
        if (now < anim.dipStartTime) {
          animActive = true
        } else {
          const dipElapsed = now - anim.dipStartTime
          if (dipElapsed < DIP_DURATION_MS) {
            animActive = true
            const p = dipElapsed / DIP_DURATION_MS
            if (p < 0.52) {
              dipOffsetY = Math.sin((p / 0.52) * Math.PI) * 11
            } else {
              dipOffsetY = -Math.sin(((p - 0.52) / 0.48) * Math.PI) * 5
            }
          } else if (dipElapsed < DIP_DURATION_MS + CLASP_HOLD_DURATION_MS) {
            animActive = true
          }
        }
      }

      const claspT = anim.current
      const openFactor = 1 - claspT

      // Subtle ±2px horizontal/vertical idle breathing float on poised open hands
      const breathPhase = reduced ? 0 : (now - startTime) * 0.001
      const idleBreathX = reduced ? 0 : Math.sin(breathPhase * 1.15) * 2 * openFactor
      const idleBreathY = reduced ? 0 : Math.sin(breathPhase * 0.9 + 0.5) * 2

      const zone = armHoverZoneRef.current
      const inwardShift = INWARD_CLASP_SHIFT_PX * claspT
      const hoverNudge = zone === 'center' ? 4 * openFactor : 0

      const offsetXLeft = inwardShift + hoverNudge + idleBreathX
      const offsetXRight = -inwardShift - hoverNudge - idleBreathX
      const offsetYOpen = revealLiftY + idleBreathY * openFactor + dipOffsetY * 0.4
      const offsetYClasped = revealLiftY + dipOffsetY + idleBreathY * claspT * 0.5

      liveSampleRef.current = {
        cache: cached,
        claspT,
        offsetXLeft,
        offsetXRight,
        offsetYOpen,
        offsetYClasped,
      }

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const baseOpacity = isRoutingRef.current ? 1 : handsRevealAlpha
      const openAlpha = baseOpacity * (1 - smoothstep(0.22, 0.92, claspT))
      const claspedAlpha = baseOpacity * smoothstep(0.18, 0.88, claspT)

      const leftOpenAlpha = zone === 'right' ? openAlpha * 0.78 : openAlpha
      const rightOpenAlpha = zone === 'left' ? openAlpha * 0.78 : openAlpha

      const renderDots = (
        dots: HalftoneDot[],
        dx: number,
        dy: number,
        alpha: number,
      ) => {
        if (alpha <= 0.01) return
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

      renderDots(cached.leftOpen.dots, offsetXLeft, offsetYOpen, leftOpenAlpha)
      renderDots(cached.rightOpen.dots, offsetXRight, offsetYOpen, rightOpenAlpha)
      renderDots(cached.clasped.dots, 0, offsetYClasped, claspedAlpha)

      if (!reduced || animActive) {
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
    <div
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => setArmHoverZone(null)}
      onClick={handleStageClick}
      className={cn(
        'relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A] md:h-[100svh] md:max-h-[100svh] md:overflow-hidden',
        armHoverZone !== null && !isConnecting && 'cursor-pointer',
      )}
    >
      {/* Full-Viewport Photographic Halftone Hands Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-[100svh] w-screen"
      />

      {/* Keyboard-accessible clasp toggle centered over hands */}
      <button
        type="button"
        disabled={isConnecting || !introReady}
        aria-pressed={isHandshaking}
        onClick={toggleHandshake}
        aria-label={
          isHandshaking
            ? 'Release clasped handshake back to separated ready posture'
            : 'Clasp hands into a handshake'
        }
        className="sr-only focus:not-sr-only focus:fixed focus:left-1/2 focus:top-[60%] focus:z-20 focus:-translate-x-1/2 focus:-translate-y-1/2 focus:rounded-lg focus:bg-[#FFFFFF] focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[#000000] focus:outline-2 focus:outline-[#0047FF]"
      >
        {isHandshaking ? 'Release Handshake' : 'Clasp Handshake'}
      </button>

      {/* Upper UI Layer Above Arms (relative z-10) */}
      <main className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col items-center justify-start pt-5 sm:pt-7 md:pt-8">
        {/* Step 1: Animated ClubFolio Logo at Top-Center */}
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

        {/* Step 2: Role Prompt + Large Prominent Buttons Directly Above Respective Arms */}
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
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#0A0A0A] px-6 py-3 font-sf-rounded text-base font-bold transition-all duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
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
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#1D4ED8] px-6 py-3 font-sf-rounded text-base font-bold transition-all duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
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
            </motion.button>
          </div>
        </motion.div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className={cn(
          'relative z-10 shrink-0 border-t border-[#E5E5E5] bg-[#FFFFFF] px-3 py-3 min-[375px]:px-4 md:px-6 lg:px-8',
          isConnecting && 'pointer-events-none',
        )}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#525252] sm:flex-row xl:max-w-7xl">
          <p className="cf-wrap-anywhere min-w-0">
            Clubfolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:clubfolio01@gmail.com"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              clubfolio01@gmail.com
            </a>
          </p>
          <nav
            aria-label="Footer policies"
            className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#525252]"
          >
            <Link to="/faq" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              FAQs
            </Link>
            <Link to="/privacy" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
