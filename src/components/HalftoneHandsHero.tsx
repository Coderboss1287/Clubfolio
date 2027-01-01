import { motion } from 'framer-motion'
import { ArrowRight, Briefcase, Users } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { CapabilityTicker } from './CapabilityTicker'
import { ClubfolioLogo } from './ClubfolioLogo'
import { HeroAtmosphere } from './HeroAtmosphere'
import { ThemeToggle } from './ThemeToggle'

const GrowthModal = lazy(() =>
  import('./GrowthModal').then((mod) => ({ default: mod.GrowthModal })),
)
const ReviewsModal = lazy(() =>
  import('./ReviewsModal').then((mod) => ({ default: mod.ReviewsModal })),
)

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

function useCardTilt() {
  const cardRef = useRef<HTMLButtonElement>(null)

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current
    if (!el || e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--tilt-rx', `${(-py * 7).toFixed(2)}deg`)
    el.style.setProperty('--tilt-ry', `${(px * 8).toFixed(2)}deg`)
  }

  const handleLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--tilt-rx', '0deg')
    el.style.setProperty('--tilt-ry', '0deg')
  }

  return { cardRef, handleMove, handleLeave }
}

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [growthOpen, setGrowthOpen] = useState(false)
  const [reviewsOpen, setReviewsOpen] = useState(false)
  const [startedWithIntro] = useState(() => !introReady)

  const isRoutingRef = useRef(false)
  const onHoverSideRef = useRef(onHoverSide)
  const brandTilt = useCardTilt()
  const clubTilt = useCardTilt()

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Mumbai & Navi Mumbai campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    onHoverSideRef.current?.(hoveredRole)
  }, [hoveredRole])

  const isConnecting = connectingRole !== null
  const activeRole = connectingRole ?? hoveredRole

  const handleSelect = (
    role: AudienceSide,
    event?: React.MouseEvent<HTMLButtonElement>,
    campusId?: string,
  ) => {
    if (event) event.preventDefault()
    if (isRoutingRef.current || !introReady) return
    isRoutingRef.current = true
    setConnectingRole(role)
    onSelectRole(role, campusId)
  }

  return (
    <>
    <section
      aria-label="Clubfolio Role Selection"
      className="cf-hero-section cf-safe-top relative flex h-[100svh] max-h-[100dvh] min-h-0 w-full flex-col items-center overflow-x-clip overflow-y-hidden bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-200 dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
    >
      {/* Minimal top-right light/dark toggle */}
      <div className="pointer-events-auto absolute right-3 top-3 z-30 sm:right-5 sm:top-5">
        <ThemeToggle />
      </div>

      {/* Upper hero viewport above CapabilityTicker so all layers sit flush at the ticker edge */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center overflow-x-clip overflow-y-hidden">
        <HeroAtmosphere
          activeRole={activeRole}
          onOpenGrowth={() => setGrowthOpen(true)}
          onOpenReviews={() => setReviewsOpen(true)}
        />

        {/* Top flexible spacer: positions larger logo + cards in upper-middle white space */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-top pointer-events-none relative z-10 w-full flex-[0.26] min-h-[12px] lg:min-h-[16px]"
        />

        {/* Center Foreground Block: Original Clubfolio Logo (subtle blue glow) + Prompt + Vertical Glass Selection Cards */}
        <div className="pointer-events-none relative z-10 flex w-full shrink-0 flex-col items-center">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto flex w-full max-w-[1400px] shrink-0 justify-center px-4 text-center sm:px-6 lg:px-8"
          >
            {/* Very subtle ambient royal-blue glow behind original logo */}
            <div
              aria-hidden="true"
              className="cf-logo-glow pointer-events-none absolute left-1/2 top-1/2 h-32 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-40 sm:w-96"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,71,255,0.14) 0%, rgba(59,130,246,0.06) 45%, rgba(0,71,255,0) 72%)',
              }}
            />

            {introReady ? (
              <motion.div
                layoutId="clubfolio-hero-logo"
                transition={{
                  layout: {
                    duration: reduced ? 0 : 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                className="relative z-10 mx-auto w-[clamp(196px,56vw,244px)] max-w-[70vw] sm:w-[clamp(228px,24vw,286px)] sm:max-w-none min-[1800px]:w-[312px]"
              >
                <ClubfolioLogo showTagline={true} animateCArrow={false} />
              </motion.div>
            ) : (
              <div
                aria-hidden="true"
                className="relative z-10 mx-auto aspect-[234/122] w-[clamp(196px,56vw,244px)] max-w-[70vw] opacity-0 sm:w-[clamp(228px,24vw,286px)] sm:max-w-none min-[1800px]:w-[312px]"
              />
            )}
          </motion.div>

          <motion.div
            initial={
              reduced || !startedWithIntro
                ? { opacity: introReady ? 1 : 0, y: 0 }
                : { opacity: 0, y: 18 }
            }
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{
              duration: reduced ? 0.16 : 0.5,
              delay:
                !introReady || reduced
                  ? 0
                  : startedWithIntro
                    ? 0.52
                    : 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              'pointer-events-auto isolate mx-auto mt-[clamp(12px,2.2svh,22px)] w-full max-w-[1400px] shrink-0 px-3 sm:px-6 lg:px-8',
              (!introReady || isConnecting) && 'pointer-events-none',
            )}
          >
            <p className="mb-3 px-2 text-center font-sf-text text-[15px] font-semibold leading-snug tracking-[-0.01em] text-slate-900 dark:text-[#F8FAFC] sm:mb-4 sm:text-base lg:text-[17px]">
              Are you entering as a Brand or a Club?
            </p>

            {/* Two centered vertical frosted-glass selection cards matching the reference composition */}
            <div className="mx-auto grid w-full max-w-[296px] grid-cols-1 gap-2.5 min-[360px]:max-w-[392px] min-[360px]:grid-cols-2 min-[360px]:gap-3 sm:max-w-[560px] sm:gap-5">
              {/* Brands Card */}
              <div className="cf-role-float-a">
                <button
                  ref={brandTilt.cardRef}
                  type="button"
                  disabled={isConnecting || !introReady}
                  onClick={(e) => handleSelect('brand', e)}
                  onPointerMove={brandTilt.handleMove}
                  onPointerLeave={() => {
                    brandTilt.handleLeave()
                    setHoveredRole(null)
                  }}
                  onMouseEnter={() => {
                    if (!isConnecting && introReady) setHoveredRole('brand')
                  }}
                  onFocus={() => {
                    if (!isConnecting && introReady) setHoveredRole('brand')
                  }}
                  onBlur={() => setHoveredRole(null)}
                  className={cn(
                    'cf-role-card cf-glass-sheen group relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/95 bg-white/78 px-3.5 py-3.5 text-center shadow-[0_12px_32px_rgba(0,68,255,0.10)] ring-1 ring-slate-200/70 backdrop-blur-md transition-colors duration-200 hover:ring-[#0044FF]/50 hover:shadow-[0_18px_40px_rgba(0,68,255,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2 disabled:cursor-default dark:border-white/10 dark:bg-[#141B26]/88 dark:ring-white/10 dark:hover:ring-[#3B82F6]/60 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17] sm:px-5 sm:py-5',
                    activeRole === 'brand' &&
                      'ring-[#0044FF]/55 shadow-[0_18px_40px_rgba(0,68,255,0.18)] dark:ring-[#3B82F6]/60',
                  )}
                >
                  <span className="cf-role-icon-brand flex h-9 w-9 shrink-0 items-center justify-center text-[#0044FF] transition-transform duration-300 dark:text-[#3B82F6] sm:h-10 sm:w-10">
                    <Briefcase className="h-7 w-7 fill-[#0044FF]/15 dark:fill-[#3B82F6]/20 sm:h-8 sm:w-8" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="mt-2 block font-sf-display text-[15px] font-bold leading-tight text-slate-900 dark:text-[#F8FAFC] sm:mt-2.5 sm:text-lg">
                    Brands
                  </span>
                  <span className="mt-1 block text-[11px] font-medium leading-snug text-slate-600 dark:text-[#94A3B8] sm:whitespace-nowrap sm:text-xs">
                    Partner • Sponsor • Grow
                  </span>
                  <ArrowRight
                    className="mt-2 h-4 w-4 shrink-0 text-[#0044FF] opacity-80 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 dark:text-[#3B82F6] sm:mt-2.5 sm:h-[18px] sm:w-[18px]"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* College Clubs Card */}
              <div className="cf-role-float-b">
                <button
                  ref={clubTilt.cardRef}
                  type="button"
                  disabled={isConnecting || !introReady}
                  onClick={(e) => handleSelect('club', e)}
                  onPointerMove={clubTilt.handleMove}
                  onPointerLeave={() => {
                    clubTilt.handleLeave()
                    setHoveredRole(null)
                  }}
                  onMouseEnter={() => {
                    if (!isConnecting && introReady) setHoveredRole('club')
                  }}
                  onFocus={() => {
                    if (!isConnecting && introReady) setHoveredRole('club')
                  }}
                  onBlur={() => setHoveredRole(null)}
                  className={cn(
                    'cf-role-card cf-glass-sheen group relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/95 bg-white/78 px-3.5 py-3.5 text-center shadow-[0_12px_32px_rgba(0,68,255,0.10)] ring-1 ring-slate-200/70 backdrop-blur-md transition-colors duration-200 hover:ring-[#0044FF]/50 hover:shadow-[0_18px_40px_rgba(0,68,255,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2 disabled:cursor-default dark:border-white/10 dark:bg-[#141B26]/88 dark:ring-white/10 dark:hover:ring-[#3B82F6]/60 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17] sm:px-5 sm:py-5',
                    activeRole === 'club' &&
                      'ring-[#0044FF]/55 shadow-[0_18px_40px_rgba(0,68,255,0.18)] dark:ring-[#3B82F6]/60',
                  )}
                >
                  <span className="cf-role-icon-club flex h-9 w-9 shrink-0 items-center justify-center text-[#0044FF] transition-transform duration-300 dark:text-[#3B82F6] sm:h-10 sm:w-10">
                    <Users className="h-7 w-7 fill-[#0044FF]/15 dark:fill-[#3B82F6]/20 sm:h-8 sm:w-8" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="mt-2 block font-sf-display text-[15px] font-bold leading-tight text-slate-900 dark:text-[#F8FAFC] sm:mt-2.5 sm:text-lg">
                    College Clubs
                  </span>
                  <span className="mt-1 block text-[11px] font-medium leading-snug text-slate-600 dark:text-[#94A3B8] sm:whitespace-nowrap sm:text-xs">
                    Collaborate • Showcase • Grow
                  </span>
                  <ArrowRight
                    className="mt-2 h-4 w-4 shrink-0 text-[#0044FF] opacity-80 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 dark:text-[#3B82F6] sm:mt-2.5 sm:h-[18px] sm:w-[18px]"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Lower breathing space letting the living suited handshake shine above CapabilityTicker */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-bottom pointer-events-none relative z-10 w-full flex-[1.7] min-h-[120px] lg:min-h-[136px]"
        />
      </div>

      {/* Full-bleed dark capability ticker strip pinned flush at the bottom edge of the 100svh hero */}
      <div className="relative z-20 w-full shrink-0">
        <CapabilityTicker />
      </div>
    </section>

    <Suspense fallback={null}>
      {growthOpen && (
        <GrowthModal
          open={growthOpen}
          onClose={() => setGrowthOpen(false)}
        />
      )}
    </Suspense>
    <Suspense fallback={null}>
      {reviewsOpen && (
        <ReviewsModal
          open={reviewsOpen}
          onClose={() => setReviewsOpen(false)}
        />
      )}
    </Suspense>
    </>
  )
}
