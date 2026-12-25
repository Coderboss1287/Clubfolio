import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { CapabilityTicker } from './CapabilityTicker'
import { ClubfolioLogo } from './ClubfolioLogo'
import { HeroAtmosphere } from './HeroAtmosphere'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

type HandshakePhase = 'idle' | 'clasp' | 'pump' | 'release'

// Single-value clasp tuning constants (adjust here to deepen or loosen the clasp):
const HANDSHAKE_OVERLAP_RATIO = 0.58 // fraction of visible palm width overlapped past fingertip touch
const HANDSHAKE_EXTRA_OFFSET_PX = 0 // optional fine pixel tweak per hand (+ deeper, - looser)

// Read-only pixel measurements from public/handshake-left.png & public/handshake-right.png (1378×451 RGBA):
// - Left inner fingertip ink ends 10px from right edge (0.73%); visible palm x≈870..1367 (36.1% of img width)
// - Right inner fingertip ink starts 10px from left edge (0.73%); visible palm x≈10..500 (35.6% of img width)
const LEFT_INNER_PAD_RATIO = 0.0073
const RIGHT_INNER_PAD_RATIO = 0.0073
const LEFT_PALM_WIDTH_RATIO = 0.361
const RIGHT_PALM_WIDTH_RATIO = 0.356

// Synchronized 4-phase timings (ms):
const LOAD_SETTLE_DELAY_MS = 200
const CLASP_GLIDE_MS = 420 // matches .cf-hand-outer transition (0.42s)
const PUMP_DURATION_MS = 750 // matches .cf-shared-handshake-pump animation (0.75s)
const HOLD_AFTER_PUMP_MS = 100
const RELEASE_DURATION_MS = 480 // matches .cf-hand-outer-release transition (0.48s)
const NAV_TOTAL_MS = CLASP_GLIDE_MS + PUMP_DURATION_MS + HOLD_AFTER_PUMP_MS // 1270ms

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
  const [claspTravelPx, setClaspTravelPx] = useState(105)
  const [startedWithIntro] = useState(() => !introReady)

  const leftImgRef = useRef<HTMLImageElement>(null)
  const rightImgRef = useRef<HTMLImageElement>(null)
  const onSelectRoleRef = useRef(onSelectRole)
  const onHoverSideRef = useRef(onHoverSide)
  const phaseRef = useRef<HandshakePhase>('idle')
  const isAnimatingRef = useRef(false)
  const isHoveringRef = useRef(false)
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
    isHoveringRef.current = hoveredRole !== null || armHoverSide !== null
  }, [hoveredRole, armHoverSide])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    onHoverSideRef.current?.(armHoverSide ?? hoveredRole)
  }, [armHoverSide, hoveredRole])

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

  // Measures true rendered fingertip-to-fingertip gap + visible palm width with zero pixel cap.
  const measureClaspTravel = useCallback(() => {
    if (phaseRef.current !== 'idle' || isHoveringRef.current) return
    const leftImg = leftImgRef.current
    const rightImg = rightImgRef.current
    if (!leftImg || !rightImg) return

    const leftRect = leftImg.getBoundingClientRect()
    const rightRect = rightImg.getBoundingClientRect()
    if (leftRect.width < 20 || rightRect.width < 20) return

    const leftTipX = leftRect.right - leftRect.width * LEFT_INNER_PAD_RATIO
    const rightTipX = rightRect.left + rightRect.width * RIGHT_INNER_PAD_RATIO
    const trueGapPx = Math.max(0, rightTipX - leftTipX)

    const avgPalmWidthPx =
      (leftRect.width * LEFT_PALM_WIDTH_RATIO +
        rightRect.width * RIGHT_PALM_WIDTH_RATIO) /
      2
    const overlapTotalPx = avgPalmWidthPx * HANDSHAKE_OVERLAP_RATIO
    const nextTravel = Math.round(
      trueGapPx / 2 + overlapTotalPx / 2 + HANDSHAKE_EXTRA_OFFSET_PX,
    )

    if (Number.isFinite(nextTravel) && nextTravel > 0) {
      setClaspTravelPx((prev) =>
        Math.abs(prev - nextTravel) >= 2 ? nextTravel : prev,
      )
    }
  }, [])

  // Measure on mount, image decode, and viewport resize (only when cleanly at rest).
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

  // Full Phase A (clasp) -> Phase B (3-beat pump + grip pulse + blue ring) -> Phase C (release).
  const playHandshakeCycle = useCallback(() => {
    if (reduced || isRoutingRef.current || isAnimatingRef.current) return
    isAnimatingRef.current = true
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
      isAnimatingRef.current = false
      setPhase('idle')
    }, CLASP_GLIDE_MS + PUMP_DURATION_MS + RELEASE_DURATION_MS)
  }, [clearScheduledTimers, measureClaspTravel, reduced, scheduleTimer])

  // Auto-play full handshake once on load (~200ms after hero settles).
  useEffect(() => {
    if (!introReady || reduced || didAutoPlayRef.current) return
    const timerId = window.setTimeout(() => {
      if (!isRoutingRef.current) {
        didAutoPlayRef.current = true
        playHandshakeCycle()
      }
    }, LOAD_SETTLE_DELAY_MS)
    timersRef.current.push(timerId)

    return () => {
      window.clearTimeout(timerId)
      timersRef.current = timersRef.current.filter((t) => t !== timerId)
    }
  }, [introReady, playHandshakeCycle, reduced])

  useEffect(() => {
    return () => {
      clearScheduledTimers()
      isAnimatingRef.current = false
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

  // Phase D: Button click runs full Phase A + full Phase B + hold before navigating.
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
    isAnimatingRef.current = true
    clearScheduledTimers()

    if (reduced || isModifiedClick) {
      onSelectRoleRef.current(role, campusId)
      return
    }

    if (phaseRef.current === 'idle' && !isHoveringRef.current) {
      measureClaspTravel()
    }
    setConnectingRole(role)
    setPhase('clasp')

    scheduleTimer(() => {
      setRippleKey((k) => k + 1)
      setPhase('pump')
    }, CLASP_GLIDE_MS)

    scheduleTimer(() => {
      onSelectRoleRef.current(role, campusId)
    }, NAV_TOTAL_MS)
  }

  // Single source of truth for Outer Wrapper horizontal clasp/hover glide.
  let leftX = 0
  let rightX = 0
  if (!reduced) {
    if (isClasped) {
      leftX = claspTravelPx
      rightX = -claspTravelPx
    } else if (phase === 'idle' && !isConnecting) {
      if (isBrandHighlighted) {
        leftX = Math.round(claspTravelPx * 0.4)
        rightX = -Math.round(claspTravelPx * 0.25)
      } else if (isClubHighlighted) {
        rightX = -Math.round(claspTravelPx * 0.4)
        leftX = Math.round(claspTravelPx * 0.25)
      }
    }
  }

  return (
    <section
      aria-label="Clubfolio Role Selection"
      className="cf-hero-section cf-safe-top relative flex h-[100svh] max-h-[100dvh] min-h-0 w-full flex-col items-center overflow-x-clip overflow-y-hidden bg-[#FFFFFF] text-[#0A0A0A]"
    >
      {/* Upper hero viewport above CapabilityTicker so blobs/waves terminate flush at the ticker edge */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center overflow-x-clip overflow-y-hidden">
        <HeroAtmosphere />

        {/* Top flexible spacer: balances the hero block between viewport top and the hands */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-top pointer-events-none relative z-10 w-full flex-1 min-h-[16px] sm:min-h-[20px]"
        />

      {/* 1. Hero Content Block: Logo + Tagline + Prompt + CTAs */}
      <div className="pointer-events-none relative z-20 flex w-full shrink-0 flex-col items-center">
        {/* Step 1: ClubFolio Logo at Top-Center */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-[1400px] shrink-0 justify-center px-4 text-center sm:px-6 lg:px-8"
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
              className="mx-auto w-[clamp(176px,49vw,204px)] max-w-[60vw] sm:w-[clamp(148px,22vw,225px)] sm:max-w-[56vw] min-[1800px]:w-[252px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[clamp(176px,49vw,204px)] max-w-[60vw] opacity-0 sm:w-[clamp(148px,22vw,225px)] sm:max-w-[56vw] min-[1800px]:w-[252px]"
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
            'pointer-events-auto isolate mx-auto mt-[clamp(14px,3svh,30px)] w-full max-w-[1400px] shrink-0 px-4 sm:px-6 lg:px-8',
            (!introReady || isConnecting) && 'pointer-events-none',
          )}
        >
          <p className="mb-3.5 px-5 text-center font-sf-text text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[#0A0A0A] sm:mb-3.5 sm:px-0 sm:text-base sm:leading-normal min-[1800px]:text-[17px]">
            Are you entering as a Brand or a Club?
          </p>

          <div className="mx-auto grid w-full max-w-[260px] grid-cols-1 gap-2.5 min-[360px]:max-w-[348px] min-[360px]:grid-cols-2 min-[360px]:gap-3 sm:max-w-xl sm:gap-5">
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
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-[#0A0A0A] px-4 py-2.5 font-sf-rounded text-base font-bold transition-colors duration-200 sm:min-h-[56px] sm:gap-3 sm:px-9 sm:py-3.5 disabled:cursor-default',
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
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-[#1D4ED8] px-4 py-2.5 font-sf-rounded text-base font-bold transition-colors duration-200 sm:min-h-[56px] sm:gap-3 sm:px-9 sm:py-3.5 disabled:cursor-default',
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

      {/* Middle flexible spacer: tighter on mobile portrait so buttons & hands feel connected */}
      <div
        aria-hidden="true"
        className="cf-hero-spacer-mid pointer-events-none relative z-10 w-full flex-[0.35] min-h-[32px] max-h-[60px] sm:max-h-none sm:flex-1 sm:min-h-[16px]"
      />

      {/* 2. Interactive Split Halftone Hands (Left Hand -> Brand, Right Hand -> Club) */}
      <div
        className={cn(
          'cf-hands-stage relative z-10 flex w-[126vw] max-w-none shrink-0 items-center justify-center overflow-x-clip bg-transparent min-[360px]:w-[138vw] sm:w-full',
          introReady ? 'opacity-100' : 'opacity-0',
        )}
      >
        {/* Expanding radial blue contact ring right behind clasped palms */}
        {rippleKey > 0 && !reduced && (
          <span
            key={rippleKey}
            aria-hidden="true"
            className="cf-handshake-ripple z-0"
          />
        )}

        {/* Shared Vertical Pump + Tactile Grip Pulse Wrapper (Locks Both Palms Together) */}
        <div
          className={cn(
            'relative z-10 flex w-full items-center justify-center gap-[var(--cf-hand-gap)]',
            isPumping && !reduced && 'cf-shared-handshake-pump',
          )}
        >
          {/* LEFT HAND (Back of Hand -> Brand): Outer Glide (z-10 mix-blend-normal, solid opaque) -> Inner Idle <img> */}
          <button
            type="button"
            aria-label="Enter as a Brand"
            disabled={isConnecting || !introReady}
            onClick={(e) => triggerConnect('brand', e)}
            onMouseEnter={() => {
              if (!isConnecting && introReady) setArmHoverSide('brand')
            }}
            onMouseLeave={() => setArmHoverSide(null)}
            onFocus={() => {
              if (!isConnecting && introReady) setArmHoverSide('brand')
            }}
            onBlur={() => setArmHoverSide(null)}
            style={{
              transform: `translate3d(${leftX}px, 0, 0)`,
            }}
            className={cn(
              'pointer-events-auto relative z-10 flex min-w-0 max-w-[calc(50%-var(--cf-half-gap))] appearance-none touch-manipulation select-none justify-end rounded-2xl border-0 bg-transparent p-0 opacity-100 mix-blend-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/45 focus-visible:ring-offset-4',
              introReady && !isConnecting ? 'cursor-pointer' : 'cursor-default',
              phase === 'release' ? 'cf-hand-outer-release' : 'cf-hand-outer',
            )}
          >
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
                'cf-hand-img pointer-events-auto block h-auto max-h-[clamp(132px,27svh,256px)] w-auto max-w-full select-none touch-manipulation object-contain object-right min-[1800px]:max-h-[clamp(256px,24svh,320px)]',
                introReady && !isConnecting ? 'cursor-pointer' : 'cursor-default',
                introReady && !reduced && 'cf-hand-left-idle',
                !isIdle && 'cf-hand-idle-paused',
              )}
            />
          </button>

          {/* RIGHT HAND (Open Palm -> Club): Outer Glide (z-0 mix-blend-normal, solid opaque) -> Inner Idle <img> */}
          <button
            type="button"
            aria-label="Enter as a Club"
            disabled={isConnecting || !introReady}
            onClick={(e) => triggerConnect('club', e)}
            onMouseEnter={() => {
              if (!isConnecting && introReady) setArmHoverSide('club')
            }}
            onMouseLeave={() => setArmHoverSide(null)}
            onFocus={() => {
              if (!isConnecting && introReady) setArmHoverSide('club')
            }}
            onBlur={() => setArmHoverSide(null)}
            style={{
              transform: `translate3d(${rightX}px, 0, 0)`,
            }}
            className={cn(
              'pointer-events-auto relative z-0 flex min-w-0 max-w-[calc(50%-var(--cf-half-gap))] appearance-none touch-manipulation select-none justify-start rounded-2xl border-0 bg-transparent p-0 opacity-100 mix-blend-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/45 focus-visible:ring-offset-4',
              introReady && !isConnecting ? 'cursor-pointer' : 'cursor-default',
              phase === 'release' ? 'cf-hand-outer-release' : 'cf-hand-outer',
            )}
          >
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
                'cf-hand-img pointer-events-auto block h-auto max-h-[clamp(132px,27svh,256px)] w-auto max-w-full select-none touch-manipulation object-contain object-left min-[1800px]:max-h-[clamp(256px,24svh,320px)]',
                introReady && !isConnecting ? 'cursor-pointer' : 'cursor-default',
                introReady && !reduced && 'cf-hand-right-idle',
                !isIdle && 'cf-hand-idle-paused',
              )}
            />
          </button>
        </div>
      </div>

      {/* Compact bottom spacer above the dark capability ticker strip */}
      <div
        aria-hidden="true"
        className="cf-hero-spacer-bottom pointer-events-none relative z-10 w-full flex-[0.65] min-h-[20px] sm:flex-[0.7] sm:min-h-[24px]"
      />
      </div>

      {/* 3. Full-bleed dark capability ticker strip pinned flush at the bottom of the initial fold */}
      <div className="relative z-20 w-full shrink-0">
        <CapabilityTicker />
      </div>
    </section>
  )
}
