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
  introReady?: boolean
}

const GRID_STEP = 4.5
const ROW_STEP = GRID_STEP * 0.9
const MIN_DOT_RADIUS = 0.42
const MAX_DOT_RADIUS = 2.02

const CLASP_IN_DURATION_MS = 680
const UNCLASP_DURATION_MS = 560
const DIP_DURATION_MS = 480
const CONNECT_COMMIT_MS = 660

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
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [hoveredHands, setHoveredHands] = useState(false)
  const [isHandshaking, setIsHandshaking] = useState(false)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isHandshakingRef = useRef(false)
  const hoveredHandsRef = useRef(false)
  const redrawFrameRef = useRef<(() => void) | null>(null)
  const onSelectRoleRef = useRef(onSelectRole)
  const introReadyRef = useRef(introReady)
  const introReadyAtRef = useRef<number>(introReady ? -1 : 0)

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
    hoveredHandsRef.current = hoveredHands
  }, [hoveredHands])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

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
      window.requestAnimationFrame(redrawFrameRef.current)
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
    }

    connectRef.current = {
      active: true,
      role,
      campusId: campusId ?? null,
      startTime: performance.now(),
      didCommit: false,
    }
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
    let hoverPull = 0
    let disposed = false
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      if (disposed) return

      const rect = displayCanvas.getBoundingClientRect()
      const cssW = Math.max(320, Math.round(rect.width))
      const cssH = Math.max(170, Math.round(rect.height))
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
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      const HANDS_DELAY_MS = reduced ? 0 : 820
      const HANDS_SWEEP_MS = reduced ? 0 : 860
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

      // Single natural vertical handshake dip right after locking
      let dipOffsetY = 0
      if (!reduced && anim.target === 1 && anim.dipStartTime > 0 && now >= anim.dipStartTime) {
        const dipElapsed = now - anim.dipStartTime
        if (dipElapsed < DIP_DURATION_MS) {
          const dipPhase = dipElapsed / DIP_DURATION_MS
          dipOffsetY = Math.sin(dipPhase * Math.PI) * 7.5
        }
      }

      // Check role-connect completion
      const activeConnect = connectRef.current
      if (
        activeConnect.active &&
        !activeConnect.didCommit &&
        now - activeConnect.startTime >= CONNECT_COMMIT_MS &&
        activeConnect.role
      ) {
        activeConnect.didCommit = true
        onSelectRoleRef.current(
          activeConnect.role,
          activeConnect.campusId ?? undefined,
        )
      }

      const targetHoverPull = hoveredHandsRef.current ? 1 : 0
      hoverPull += (targetHoverPull - hoverPull) * 0.14
      const floatPhase = reduced ? 0 : (now - startTime) * 0.001

      // 1. Paint anatomical grayscale hands onto offscreen canvas
      const { claspCenterX, claspCenterY, scale } =
        renderOffscreenHandshakeGrayscale(offscreenCtx, {
          cssW,
          cssH,
          claspT: anim.current,
          dipOffsetY,
          hoverPull,
          floatPhase,
          sweepProgress,
          reduced,
        })

      // 2. Sample grayscale offscreen image on uniform 4.5px grid & render high-DPI halftone dots
      const imageData = offscreenCtx.getImageData(0, 0, cssW, cssH).data

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const edgeZone = cssW * 0.145
      const minXFade = cssW * 0.02
      const maxXFade = cssW * 0.98
      const focalRadius = 36 * scale
      const lockAccentStrength = smoothstep(0.68, 1, anim.current)

      const blackDots: Array<[number, number, number]> = []
      const blueDots: Array<[number, number, number]> = []

      let rowIndex = 0
      for (let cssY = GRID_STEP * 0.5; cssY < cssH - 1; cssY += ROW_STEP) {
        const py = clamp(Math.round(cssY), 0, cssH - 1)
        const stagger = (rowIndex % 2) * (GRID_STEP * 0.5)

        for (let cssX = GRID_STEP * 0.5 + stagger; cssX < cssW - 1; cssX += GRID_STEP) {
          const px = clamp(Math.round(cssX), 0, cssW - 1)
          const idx = (py * cssW + px) * 4
          const alphaByte = imageData[idx + 3]
          if (alphaByte < 14) continue

          const fadeLeft = smoothstep(minXFade, edgeZone, cssX)
          const fadeRight = smoothstep(maxXFade, cssW - edgeZone, cssX)
          const fadeVert =
            smoothstep(2, 16, cssY) * smoothstep(cssH - 2, cssH - 16, cssY)
          const edgeFade = fadeLeft * fadeRight * fadeVert * handsRevealAlpha
          if (edgeFade <= 0.03) continue

          const r = imageData[idx]
          const g = imageData[idx + 1]
          const b = imageData[idx + 2]
          const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          const coverage = alphaByte / 255
          const shadeDarkness = clamp(1 - luminance * 0.88, 0.14, 1)

          const dotRadius =
            (MIN_DOT_RADIUS +
              Math.pow(shadeDarkness, 0.88) * (MAX_DOT_RADIUS - MIN_DOT_RADIUS)) *
            coverage *
            edgeFade

          if (dotRadius < 0.25) continue

          // Optional subtle #1D4ED8 accent dots around the clasped focal point when locked
          if (lockAccentStrength > 0.05) {
            const distFromClasp = Math.hypot(
              cssX - claspCenterX,
              cssY - claspCenterY,
            )
            if (
              distFromClasp < focalRadius &&
              luminance > 0.26 &&
              luminance < 0.72 &&
              ((px + py) % 3 === 0)
            ) {
              blueDots.push([cssX, cssY, dotRadius * (0.9 + 0.14 * lockAccentStrength)])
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

  const isConnecting = connectingRole !== null
  const isBrandHovered = !isConnecting && hoveredRole === 'brand'
  const isClubHovered = !isConnecting && hoveredRole === 'club'

  return (
    <div className="relative flex h-dvh max-h-dvh flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#000000]">
      {/* Choreographed Centered Hero Stack */}
      <main className="flex min-h-0 flex-1 flex-col justify-between pb-3 pt-6 sm:pb-5 sm:pt-8 md:pt-10">
        {/* Step 1: Animated ClubFolio Logo at Top-Center (glides up from dead-center intro) */}
        <motion.div
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : -12 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'mx-auto flex w-full max-w-4xl shrink-0 justify-center px-5 text-center sm:px-8',
            isConnecting && 'pointer-events-none',
          )}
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
              className="mx-auto w-[180px] max-w-[60vw] sm:w-[215px] md:w-[240px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[180px] max-w-[60vw] opacity-0 sm:w-[215px] md:w-[240px]"
            />
          )}
        </motion.div>

        {/* Step 2: Role Prompt + Large Prominent Buttons in Middle-Center Focal Zone */}
        <motion.div
          initial={
            reduced || !startedWithIntro
              ? { opacity: introReady ? 1 : 0, y: 0 }
              : { opacity: 0, y: 22 }
          }
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : 10 }
              : introReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 22 }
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
            'relative z-20 mx-auto my-auto w-full max-w-4xl shrink-0 px-5 py-2 sm:px-8',
            (!introReady || isConnecting) && 'pointer-events-none',
          )}
        >
          <p className="mb-3.5 text-center font-sf-text text-sm font-semibold tracking-[-0.01em] text-[#000000] sm:mb-4 sm:text-base md:text-lg">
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
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[58px] min-w-[160px] flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#000000] px-8 py-4 font-sf-rounded text-lg font-bold transition-all duration-200 sm:min-h-[66px] sm:min-w-[220px] sm:flex-none sm:px-12 sm:py-5 sm:text-xl disabled:cursor-default',
                isBrandHovered
                  ? 'bg-[#171717] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,0,0,0.16)] ring-2 ring-[#0047FF]/30'
                  : 'bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]',
              )}
            >
              <span>Brand</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isBrandHovered && 'translate-x-1.5',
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
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[58px] min-w-[160px] flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#0047FF] px-8 py-4 font-sf-rounded text-lg font-bold transition-all duration-200 sm:min-h-[66px] sm:min-w-[220px] sm:flex-none sm:px-12 sm:py-5 sm:text-xl disabled:cursor-default',
                isClubHovered
                  ? 'bg-[#0039CC] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,71,255,0.28)] ring-2 ring-[#0047FF]/25'
                  : 'bg-[#0047FF] text-[#FFFFFF] hover:bg-[#0039CC] hover:shadow-[0_10px_24px_rgba(0,71,255,0.24)]',
              )}
            >
              <span>Club</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isClubHovered && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Step 3: Centered Anatomical Halftone Hands with Breathing Room Above Footer */}
        <section
          aria-label="Interactive handshake artwork"
          className="relative mx-auto my-auto w-full max-w-[1040px] shrink-0 px-4 sm:px-8"
        >
          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[22dvh] min-h-[170px] max-h-[250px] w-full sm:h-[25dvh] md:h-[27dvh]"
            />

            <button
              type="button"
              disabled={isConnecting || !introReady}
              aria-pressed={isHandshaking}
              onClick={toggleHandshake}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredHands(true)
              }}
              onMouseLeave={() => setHoveredHands(false)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredHands(true)
              }}
              onBlur={() => setHoveredHands(false)}
              aria-label={
                isHandshaking
                  ? 'Separate clasped handshake back to open reach'
                  : 'Clasp hands into a handshake'
              }
              className={cn(
                'absolute inset-0 h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-[-4px] disabled:cursor-default',
                (isConnecting || !introReady) && 'pointer-events-none',
              )}
            />
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <motion.footer
        animate={{ opacity: isConnecting ? 0 : 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'shrink-0 border-t border-[#E2E8F0] px-5 py-3 sm:px-8',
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
