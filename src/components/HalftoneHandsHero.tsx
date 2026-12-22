import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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

type HandshakePhase = 'idle' | 'clasp' | 'pump' | 'release'

// Measured read-only from public/handshake-left.png & public/handshake-right.png (1378×451 RGBA):
// - Left inner fingertip ink ends 10px from right edge (0.73%)
// - Right inner fingertip ink starts 10px from left edge (0.73%)
// - Right palm/thumb-web center sits ~22–29% from left edge
// Shifting each hand inward by (trueGap / 2 + 0.13 * renderedImgWidth) produces a
// ~26% image-width palm overlap (~38–42% of palm+fingers length) so fingers clasp unmistakably.
const LEFT_INNER_PAD_RATIO = 0.0073
const RIGHT_INNER_PAD_RATIO = 0.0073
const PER_HAND_PALM_OVERLAP_RATIO = 0.13

const LOAD_SETTLE_DELAY_MS = 200
const CLASP_GLIDE_MS = 360
const PUMP_DURATION_MS = 550
const RELEASE_DURATION_MS = 480
const NAV_CLASP_MS = 320
const NAV_TOTAL_MS = 850

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [armHoverSide, setArmHoverSide] = useState<AudienceSide | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [phase, setPhase] = useState<HandshakePhase>('idle')
  const [rippleKey, setRippleKey] = useState(0)
  const [claspTravelPx, setClaspTravelPx] = useState(110)
  const [startedWithIntro] = useState(() => !introReady)

  const leftImgRef = useRef<HTMLImageElement>(null)
  const rightImgRef = useRef<HTMLImageElement>(null)
  const onSelectRoleRef = useRef(onSelectRole)
  const onHoverSideRef = useRef(onHoverSide)
  const phaseRef = useRef<HandshakePhase>('idle')
  const isRoutingRef = useRef(false)
  const didAutoPlayRef = useRef(false)
  const timersRef = useRef<number[]>([])

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Mumbai & Navi Mumbai campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    onHoverSideRef.current?.(armHoverSide)
  }, [armHoverSide])

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, ms)
    timersRef.current.push(id)
  }, [])

  const measureClaspTravel = useCallback(() => {
    if (phaseRef.current !== 'idle') return
    const leftImg = leftImgRef.current
    const rightImg = rightImgRef.current
    if (!leftImg || !rightImg) return

    const leftRect = leftImg.getBoundingClientRect()
    const rightRect = rightImg.getBoundingClientRect()
    if (leftRect.width < 20 || rightRect.width < 20) return

    const leftTipX = leftRect.right - leftRect.width * LEFT_INNER_PAD_RATIO
    const rightTipX = rightRect.left + rightRect.width * RIGHT_INNER_PAD_RATIO
    const trueGapPx = Math.max(0, rightTipX - leftTipX)
    const avgImgWidth = (leftRect.width + rightRect.width) / 2
    const nextTravel = Math.round(
      trueGapPx / 2 + avgImgWidth * PER_HAND_PALM_OVERLAP_RATIO,
    )
    if (Number.isFinite(nextTravel) && nextTravel > 12) {
      setClaspTravelPx((prev) => (Math.abs(prev - nextTravel) >= 2 ? nextTravel : prev))
    }
  }, [])

  // Measure on mount, image load, and viewport resize (only when idle/at rest).
  useLayoutEffect(() => {
    if (!introReady) return
    measureClaspTravel()
    const handleResize = () => measureClaspTravel()
    window.addEventListener('resize', handleResize)

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => measureClaspTravel())
      if (leftImgRef.current) observer.observe(leftImgRef.current)
      if (rightImgRef.current) observer.observe(rightImgRef.current)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      observer?.disconnect()
    }
  }, [introReady, measureClaspTravel])

  const playHandshakeCycle = useCallback(() => {
    if (reduced || isRoutingRef.current) return
    clearScheduledTimers()
    measureClaspTravel()

    setPhase('clasp')
    scheduleTimer(() => {
      setRippleKey((k) => k + 1)
      setPhase('pump')
    }, CLASP_GLIDE_MS)
    scheduleTimer(() => {
      setPhase('release')
    }, CLASP_GLIDE_MS + PUMP_DURATION_MS)
    scheduleTimer(() => {
      setPhase('idle')
    }, CLASP_GLIDE_MS + PUMP_DURATION_MS + RELEASE_DURATION_MS)
  }, [clearScheduledTimers, measureClaspTravel, reduced, scheduleTimer])

  // Auto-play one clean welcome handshake once after hero settles in (~200ms).
  useEffect(() => {
    if (!introReady || reduced || didAutoPlayRef.current) return
    didAutoPlayRef.current = true

    scheduleTimer(() => {
      if (!isRoutingRef.current) {
        playHandshakeCycle()
      }
    }, LOAD_SETTLE_DELAY_MS)
  }, [introReady, playHandshakeCycle, reduced, scheduleTimer])

  useEffect(() => {
    return () => {
      clearScheduledTimers()
    }
  }, [clearScheduledTimers])

  const isConnecting = connectingRole !== null
  const isClasped = phase === 'clasp' || phase === 'pump'
  const isPumping = phase === 'pump'
  const isIdle = phase === 'idle' && introReady && !reduced

  const isBrandHighlighted =
    connectingRole === 'brand' ||
    (!isConnecting && (hoveredRole === 'brand' || armHoverSide === 'brand'))
  const isClubHighlighted =
    connectingRole === 'club' ||
    (!isConnecting && (hoveredRole === 'club' || armHoverSide === 'club'))

  const handleStageClick = () => {
    if (reduced || !introReady || isRoutingRef.current) return
    if (phase === 'clasp' || phase === 'pump') return
    playHandshakeCycle()
  }

  const triggerConnect = (
    role: AudienceSide,
    event?: React.MouseEvent<HTMLButtonElement>,
    campusId?: string,
  ) => {
    if (event) event.preventDefault()
    if (isRoutingRef.current || !introReady) return

    const isModifiedClick = Boolean(
      event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey),
    )

    isRoutingRef.current = true
    clearScheduledTimers()

    if (reduced || isModifiedClick) {
      onSelectRoleRef.current(role, campusId)
      return
    }

    if (phaseRef.current === 'idle') {
      measureClaspTravel()
    }
    setConnectingRole(role)
    setPhase('clasp')

    scheduleTimer(() => {
      setRippleKey((k) => k + 1)
      setPhase('pump')
    }, NAV_CLASP_MS)

    scheduleTimer(() => {
      onSelectRoleRef.current(role, campusId)
    }, NAV_TOTAL_MS)
  }

  // Single source of truth for Outer Wrapper horizontal clasp/hover transform.
  let leftX = 0
  let rightX = 0
  if (!reduced) {
    if (isClasped) {
      leftX = claspTravelPx
      rightX = -claspTravelPx
    } else if (phase === 'idle' && !isConnecting) {
      if (isBrandHighlighted) {
        leftX = Math.round(claspTravelPx * 0.35)
        rightX = -Math.round(claspTravelPx * 0.2)
      } else if (isClubHighlighted) {
        rightX = -Math.round(claspTravelPx * 0.35)
        leftX = Math.round(claspTravelPx * 0.2)
      }
    }
  }

  return (
    <section
      aria-label="Clubfolio Role Selection"
      className="relative flex h-[100svh] max-h-[100dvh] min-h-0 flex-col justify-between overflow-hidden bg-[#FFFFFF] pt-4 pb-2 text-[#0A0A0A] sm:pt-6 sm:pb-3 lg:pt-7 lg:pb-3"
    >
      {/* 1. Upper / Center Block with Balanced Vertical Breathing Room */}
      <div className="pointer-events-none relative z-20 flex w-full shrink-0 flex-col items-center">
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
          animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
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
              onClick={(e) => triggerConnect('brand', e)}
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
              onClick={(e) => triggerConnect('club', e)}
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

      {/* 2. Two Independent Split Halftone Hands (3 Nested Wrappers, Zero Transform Conflicts) */}
      <div
        onClick={handleStageClick}
        className={cn(
          'cf-hands-stage relative mt-3 flex w-full flex-1 items-center justify-center gap-[var(--cf-hand-gap)] overflow-x-clip bg-[#FFFFFF] sm:mt-4',
          introReady && !isConnecting && !reduced && 'cursor-pointer',
          introReady ? 'opacity-100' : 'opacity-0',
        )}
      >
        {/* Expanding radial pulse ring triggered at clasped center on every pump */}
        {rippleKey > 0 && !reduced && (
          <span
            key={rippleKey}
            aria-hidden="true"
            className="cf-handshake-ripple z-20"
          />
        )}

        {/* LEFT HAND (Back of Hand — Brand): Outer z-10 mix-blend-multiply -> Middle Pump -> Inner Idle <img> */}
        <div
          onPointerEnter={() => {
            if (!isConnecting && introReady) setArmHoverSide('brand')
          }}
          onPointerLeave={() => setArmHoverSide(null)}
          style={{
            transform: `translate3d(${leftX}px, 0, 0)`,
          }}
          className={cn(
            'relative z-10 flex min-w-0 max-w-[calc(50%-var(--cf-half-gap))] justify-end mix-blend-multiply',
            phase === 'release' ? 'cf-hand-outer-release' : 'cf-hand-outer',
          )}
        >
          <div className={cn(isPumping && !reduced && 'cf-hand-pump')}>
            <img
              ref={leftImgRef}
              src={`${import.meta.env.BASE_URL}handshake-left.png`}
              alt="Left hand reaching toward the center representing brands"
              width={1378}
              height={451}
              decoding="async"
              draggable={false}
              onLoad={() => measureClaspTravel()}
              className={cn(
                'block h-auto max-h-[clamp(140px,26svh,248px)] w-auto max-w-full select-none object-contain object-right',
                introReady && !reduced && 'cf-hand-left-idle',
                !isIdle && 'cf-hand-idle-paused',
              )}
            />
          </div>
        </div>

        {/* RIGHT HAND (Open Palm — Club): Outer z-0 mix-blend-multiply -> Middle Pump -> Inner Idle <img> */}
        <div
          onPointerEnter={() => {
            if (!isConnecting && introReady) setArmHoverSide('club')
          }}
          onPointerLeave={() => setArmHoverSide(null)}
          style={{
            transform: `translate3d(${rightX}px, 0, 0)`,
          }}
          className={cn(
            'relative z-0 flex min-w-0 max-w-[calc(50%-var(--cf-half-gap))] justify-start mix-blend-multiply',
            phase === 'release' ? 'cf-hand-outer-release' : 'cf-hand-outer',
          )}
        >
          <div className={cn(isPumping && !reduced && 'cf-hand-pump')}>
            <img
              ref={rightImgRef}
              src={`${import.meta.env.BASE_URL}handshake-right.png`}
              alt="Right open hand reaching toward the center representing college clubs"
              width={1378}
              height={451}
              decoding="async"
              draggable={false}
              onLoad={() => measureClaspTravel()}
              className={cn(
                'block h-auto max-h-[clamp(140px,26svh,248px)] w-auto max-w-full select-none object-contain object-left',
                introReady && !reduced && 'cf-hand-right-idle',
                !isIdle && 'cf-hand-idle-paused',
              )}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
