import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'
import {
  easeOutQuinticCurve,
  renderOffscreenHandshakeGrayscale,
} from './halftone/drawAnatomicalHandshake'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

type ArmHitZone = 'left' | 'center' | 'right' | null

const GRID_STEP = 2.5
const ROW_STEP = GRID_STEP * 0.88
const MAX_DOT_RADIUS = 1.15

const CLASP_IN_DURATION_MS = 680
const UNCLASP_DURATION_MS = 540
const DIP_DURATION_MS = 480
const ARM_NAV_CONNECT_MS = 380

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

  // Pixel-accurate offscreen alpha mask from latest rendered frame for exact cursor hit-testing
  const alphaHitBufferRef = useRef<{
    w: number
    h: number
    bandTop: number
    bandHeight: number
    data: Uint8ClampedArray | null
  }>({ w: 0, h: 0, bandTop: 0, bandHeight: 0, data: null })

  const claspAnimRef = useRef({
    from: 0,
    target: 0,
    current: 0,
    startTime: 0,
    duration: CLASP_IN_DURATION_MS,
    dipStartTime: 0,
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

  const beginClaspTransition = (nextLock: boolean) => {
    const now = performance.now()
    const anim = claspAnimRef.current
    anim.from = anim.current
    anim.target = nextLock ? 1 : 0
    anim.startTime = now
    anim.duration = nextLock ? CLASP_IN_DURATION_MS : UNCLASP_DURATION_MS
    anim.dipStartTime = nextLock ? now + CLASP_IN_DURATION_MS * 0.72 : 0
  }

  const toggleHandshake = () => {
    if (connectRef.current.active || !introReady) return
    const next = !isHandshakingRef.current
    isHandshakingRef.current = next
    setIsHandshaking(next)
    beginClaspTransition(next)
    if (reduced && redrawFrameRef.current) {
      redrawFrameRef.current()
    }
  }

  const triggerConnect = (role: AudienceSide, campusId?: string) => {
    if (connectRef.current.active) return
    setConnectingRole(role)
    if (reduced) {
      onSelectRoleRef.current(role, campusId)
      return
    }

    if (!isHandshakingRef.current) {
      isHandshakingRef.current = true
      setIsHandshaking(true)
      beginClaspTransition(true)
      claspAnimRef.current.duration = ARM_NAV_CONNECT_MS
    }

    connectRef.current = {
      active: true,
      role,
      campusId: campusId ?? null,
      startTime: performance.now(),
      didCommit: false,
    }
  }

  const sampleArmZoneAtPoint = (clientX: number, clientY: number): ArmHitZone => {
    const hit = alphaHitBufferRef.current
    if (!hit.data || hit.w <= 0 || hit.bandHeight <= 0) return null
    const px = Math.round(clientX)
    const py = Math.round(clientY)
    if (px < 0 || px >= hit.w) return null
    if (py < hit.bandTop || py >= hit.bandTop + hit.bandHeight) return null

    const localY = py - hit.bandTop
    const idx = (localY * hit.w + px) * 4
    const alphaByte = hit.data[idx + 3] ?? 0
    if (alphaByte < 16) return null

    const centerX = hit.w * 0.5
    if (Math.abs(px - centerX) <= 95) return 'center'
    return px < centerX - 95 ? 'left' : 'right'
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

    let animId = 0
    let hoverLeftVal = 0
    let hoverRightVal = 0
    let hoverCenterVal = 0
    let disposed = false
    const startTime = performance.now()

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

      if (offscreenCanvas.width !== cssW || offscreenCanvas.height !== cssH) {
        offscreenCanvas.width = cssW
        offscreenCanvas.height = cssH
      }

      const readyAt = introReadyAtRef.current
      if (!introReadyRef.current || readyAt === 0) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        alphaHitBufferRef.current.data = null
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      const HANDS_DELAY_MS = reduced ? 0 : 780
      const HANDS_SWEEP_MS = reduced ? 0 : 780
      let sweepProgress = 1
      let handsRevealAlpha = 1
      if (readyAt > 0 && !reduced) {
        const sinceReady = now - readyAt
        if (sinceReady < HANDS_DELAY_MS) {
          sweepProgress = 0
          handsRevealAlpha = 0
        } else {
          const rawSweep = clamp(
            (sinceReady - HANDS_DELAY_MS) / HANDS_SWEEP_MS,
            0,
            1,
          )
          sweepProgress = easeOutQuinticCurve(rawSweep)
          handsRevealAlpha = smoothstep(0, 0.35, rawSweep)
        }
      }

      if (handsRevealAlpha <= 0.01) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        alphaHitBufferRef.current.data = null
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      // Advance clasp transition via cubic-bezier(0.22, 1, 0.36, 1)
      const anim = claspAnimRef.current
      if (reduced) {
        anim.current = anim.target
      } else if (anim.current !== anim.target) {
        const raw = clamp((now - anim.startTime) / anim.duration, 0, 1)
        const eased = easeOutQuinticCurve(raw)
        anim.current = lerp(anim.from, anim.target, eased)
      }

      // Natural single vertical handshake pump once locked
      let dipOffsetY = 0
      if (!reduced && anim.target === 1 && anim.dipStartTime > 0 && now >= anim.dipStartTime) {
        const dipElapsed = now - anim.dipStartTime
        if (dipElapsed < DIP_DURATION_MS) {
          const dipPhase = dipElapsed / DIP_DURATION_MS
          dipOffsetY = Math.sin(dipPhase * Math.PI) * 8.0
        }
      }

      // Commit portal transition 380ms after clicking left/right arm or top buttons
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

      const zone = armHoverZoneRef.current
      hoverLeftVal += ((zone === 'left' ? 1 : 0) - hoverLeftVal) * 0.14
      hoverRightVal += ((zone === 'right' ? 1 : 0) - hoverRightVal) * 0.14
      hoverCenterVal += ((zone === 'center' ? 1 : 0) - hoverCenterVal) * 0.14
      const floatPhase = reduced ? 0 : (now - startTime) * 0.001

      // 1. Paint chiaroscuro grayscale arms onto offscreen buffer (zero strokes)
      const { claspCenterX, claspCenterY, scale, bandTop, bandBottom } =
        renderOffscreenHandshakeGrayscale(offscreenCtx, {
          cssW,
          cssH,
          claspT: anim.current,
          dipOffsetY,
          hoverLeft: hoverLeftVal,
          hoverRight: hoverRightVal,
          hoverCenter: hoverCenterVal,
          floatPhase,
          sweepProgress,
          reduced,
        })

      const bandHeight = Math.max(1, bandBottom - bandTop)
      const imageData = offscreenCtx.getImageData(0, bandTop, cssW, bandHeight).data
      alphaHitBufferRef.current = {
        w: cssW,
        h: cssH,
        bandTop,
        bandHeight,
        data: imageData,
      }

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const focalRadius = 38 * scale
      const lockAccentStrength = smoothstep(0.68, 1, anim.current)
      const fadeOpacity = activeConnect.active ? 0.94 : handsRevealAlpha

      const blackDots: Array<[number, number, number]> = []
      const blueDots: Array<[number, number, number]> = []

      const firstGridY = Math.max(
        GRID_STEP * 0.5,
        Math.floor(bandTop / ROW_STEP) * ROW_STEP + GRID_STEP * 0.5,
      )
      let rowIndex = Math.round(firstGridY / ROW_STEP)

      // 2. Sample chiaroscuro grayscale onto tight 2.5px staggered photographic halftone matrix
      for (let cssY = firstGridY; cssY < bandBottom; cssY += ROW_STEP) {
        const py = clamp(Math.round(cssY) - bandTop, 0, bandHeight - 1)
        const stagger = (rowIndex % 2) * (GRID_STEP * 0.5)

        for (let cssX = stagger; cssX < cssW; cssX += GRID_STEP) {
          const px = clamp(Math.round(cssX), 0, cssW - 1)
          const idx = (py * cssW + px) * 4
          const alphaByte = imageData[idx + 3]
          if (alphaByte < 14) continue

          const r = imageData[idx]
          const g = imageData[idx + 1]
          const b = imageData[idx + 2]
          const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          const coverage = alphaByte / 255

          // Scale dot radius smoothly from 0px (bright highlights/paper) to 1.15px (deep contours)
          const darkness = clamp((0.94 - luminance) / 0.86, 0, 1)
          const dotRadius =
            Math.pow(darkness, 0.92) * MAX_DOT_RADIUS * coverage * fadeOpacity

          if (dotRadius < 0.14) continue

          if (lockAccentStrength > 0.05) {
            const distFromClasp = Math.hypot(
              cssX - claspCenterX,
              cssY - claspCenterY,
            )
            if (
              distFromClasp < focalRadius &&
              luminance > 0.25 &&
              luminance < 0.72 &&
              (px + py) % 4 === 0
            ) {
              blueDots.push([
                cssX,
                cssY,
                dotRadius * (0.9 + 0.15 * lockAccentStrength),
              ])
              continue
            }
          }

          blackDots.push([cssX, cssY, dotRadius])
        }
        rowIndex += 1
      }

      if (blackDots.length > 0) {
        ctx2d.fillStyle = '#0A0A0A'
        ctx2d.beginPath()
        for (let i = 0; i < blackDots.length; i += 1) {
          const [dx, dy, rad] = blackDots[i]
          ctx2d.moveTo(dx + rad, dy)
          ctx2d.arc(dx, dy, rad, 0, Math.PI * 2)
        }
        ctx2d.fill()
      }

      if (blueDots.length > 0) {
        ctx2d.fillStyle = `rgba(29, 78, 216, ${(0.88 * lockAccentStrength).toFixed(3)})`
        ctx2d.beginPath()
        for (let i = 0; i < blueDots.length; i += 1) {
          const [dx, dy, rad] = blueDots[i]
          ctx2d.moveTo(dx + rad, dy)
          ctx2d.arc(dx, dy, rad, 0, Math.PI * 2)
        }
        ctx2d.fill()
      }

      if (!reduced) {
        animId = window.requestAnimationFrame(renderFrame)
      }
    }

    redrawFrameRef.current = () => {
      window.requestAnimationFrame(renderFrame)
    }
    animId = window.requestAnimationFrame(renderFrame)

    const onResize = () => {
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
      {/* Full-Viewport Monochrome Photographic Halftone Arms Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
      />

      {/* Keyboard-accessible clasp toggle aligned over center clasp */}
      <button
        type="button"
        disabled={isConnecting || !introReady}
        aria-pressed={isHandshaking}
        onClick={toggleHandshake}
        aria-label={
          isHandshaking
            ? 'Release clasped handshake back to open reach'
            : 'Clasp hands into a handshake'
        }
        className="sr-only focus:not-sr-only focus:fixed focus:left-1/2 focus:top-[69%] focus:z-20 focus:-translate-x-1/2 focus:-translate-y-1/2 focus:rounded-lg focus:bg-[#FFFFFF] focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[#000000] focus:outline-2 focus:outline-[#0047FF]"
      >
        {isHandshaking ? 'Release Handshake' : 'Clasp Handshake'}
      </button>

      {/* Upper UI Layer Above Shoulder Entry Line (y < 44vh) */}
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

        {/* Step 2: Role Prompt + Large Prominent Buttons Directly Above Respective Left/Right Arms */}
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
              animate={
                isBrandHighlighted && !reduced ? { y: -3 } : { y: 0 }
              }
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
              animate={
                isClubHighlighted && !reduced ? { y: -3 } : { y: 0 }
              }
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
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1.5 text-center text-xs text-[#000000]/75 sm:flex-row">
          <p>Pick Brand or Club to list your club or post a campus sponsor offer.</p>
          <p className="cf-mono-label text-[10px] text-[#000000]/70">
            Where Brands Meet Campus
          </p>
        </div>
      </motion.footer>
    </div>
  )
}
