import { motion } from 'framer-motion'
import { ArrowRight, Briefcase, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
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

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const isRoutingRef = useRef(false)
  const onHoverSideRef = useRef(onHoverSide)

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
    <section
      aria-label="Clubfolio Role Selection"
      className="cf-hero-section cf-safe-top relative flex h-[100svh] max-h-[100dvh] min-h-0 w-full flex-col items-center overflow-x-clip overflow-y-hidden bg-[#FFFFFF] text-[#0A0A0A]"
    >
      {/* Upper hero viewport above CapabilityTicker so artwork & blobs terminate flush at the ticker */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center overflow-x-clip overflow-y-hidden">
        <HeroAtmosphere activeRole={activeRole} />

        {/* Top flexible spacer: lifts larger logo + role cards into the open upper-middle white space */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-top pointer-events-none relative z-10 w-full flex-[0.3] min-h-[14px] lg:min-h-[18px]"
        />

        {/* Center Foreground Block: Larger Logo + Tagline + Prompt + Clickable Frosted-Glass Role Cards */}
        <div className="pointer-events-none relative z-10 flex w-full shrink-0 flex-col items-center">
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
                className="mx-auto w-[clamp(192px,54vw,236px)] max-w-[68vw] sm:w-[clamp(220px,23vw,274px)] sm:max-w-none min-[1800px]:w-[300px]"
              >
                <ClubfolioLogo showTagline={true} animateCArrow={false} />
              </motion.div>
            ) : (
              <div
                aria-hidden="true"
                className="mx-auto aspect-[234/122] w-[clamp(192px,54vw,236px)] max-w-[68vw] opacity-0 sm:w-[clamp(220px,23vw,274px)] sm:max-w-none min-[1800px]:w-[300px]"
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
              'pointer-events-auto isolate mx-auto mt-[clamp(14px,2.4svh,24px)] w-full max-w-[1400px] shrink-0 px-3 sm:px-6 lg:px-8',
              (!introReady || isConnecting) && 'pointer-events-none',
            )}
          >
            <p className="mb-3 px-2 text-center font-sf-text text-[15px] font-semibold leading-snug tracking-[-0.01em] text-slate-900 sm:mb-4 sm:text-base lg:text-[17px]">
              Are you entering as a Brand or a Club?
            </p>

            {/* Centered clickable frosted-glass role cards replacing legacy pill buttons */}
            <div className="mx-auto grid w-full max-w-[296px] grid-cols-1 gap-2.5 min-[360px]:max-w-[404px] min-[360px]:grid-cols-2 min-[360px]:gap-3 sm:max-w-[568px] sm:gap-5">
              {/* Brand Card */}
              <button
                type="button"
                disabled={isConnecting || !introReady}
                onClick={(e) => handleSelect('brand', e)}
                onMouseEnter={() => {
                  if (!isConnecting && introReady) setHoveredRole('brand')
                }}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => {
                  if (!isConnecting && introReady) setHoveredRole('brand')
                }}
                onBlur={() => setHoveredRole(null)}
                className={cn(
                  'cf-role-card group relative flex w-full cursor-pointer flex-col justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/82 p-3 text-left shadow-[0_10px_30px_rgba(0,68,255,0.08)] backdrop-blur-md hover:border-[#0044FF]/55 hover:bg-white/95 hover:shadow-[0_16px_38px_rgba(0,68,255,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2 disabled:cursor-default sm:flex-row sm:items-center sm:gap-3.5 sm:bg-white/78 sm:px-5 sm:py-4',
                  activeRole === 'brand' &&
                    'border-[#0044FF]/60 bg-white/95 shadow-[0_16px_38px_rgba(0,68,255,0.16)]',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] sm:h-10 sm:w-10">
                    <Briefcase className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#0044FF] opacity-65 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 sm:hidden"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block font-sf-display text-sm font-bold leading-tight text-slate-900 sm:text-base">
                    Brands
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium leading-snug text-slate-600 sm:whitespace-nowrap sm:text-xs">
                    Partner • Sponsor • Grow
                  </span>
                </div>

                <ArrowRight
                  className="hidden h-4 w-4 shrink-0 text-[#0044FF] opacity-70 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 sm:block"
                  aria-hidden="true"
                />
              </button>

              {/* College Clubs Card */}
              <button
                type="button"
                disabled={isConnecting || !introReady}
                onClick={(e) => handleSelect('club', e)}
                onMouseEnter={() => {
                  if (!isConnecting && introReady) setHoveredRole('club')
                }}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => {
                  if (!isConnecting && introReady) setHoveredRole('club')
                }}
                onBlur={() => setHoveredRole(null)}
                className={cn(
                  'cf-role-card group relative flex w-full cursor-pointer flex-col justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/82 p-3 text-left shadow-[0_10px_30px_rgba(0,68,255,0.08)] backdrop-blur-md hover:border-[#0044FF]/55 hover:bg-white/95 hover:shadow-[0_16px_38px_rgba(0,68,255,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2 disabled:cursor-default sm:flex-row sm:items-center sm:gap-3.5 sm:bg-white/78 sm:px-5 sm:py-4',
                  activeRole === 'club' &&
                    'border-[#0044FF]/60 bg-white/95 shadow-[0_16px_38px_rgba(0,68,255,0.16)]',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] sm:h-10 sm:w-10">
                    <Users className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#0044FF] opacity-65 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 sm:hidden"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block font-sf-display text-sm font-bold leading-tight text-slate-900 sm:text-base">
                    College Clubs
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium leading-snug text-slate-600 sm:whitespace-nowrap sm:text-xs">
                    Collaborate • Showcase • Grow
                  </span>
                </div>

                <ArrowRight
                  className="hidden h-4 w-4 shrink-0 text-[#0044FF] opacity-70 transition-[transform,opacity] duration-200 group-hover:translate-x-1 group-hover:opacity-100 sm:block"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Lower open space leaving hero-bg's suited handshake cleanly visible above CapabilityTicker */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-bottom pointer-events-none relative z-10 w-full flex-[1.7] min-h-[120px] lg:min-h-[140px]"
        />
      </div>

      {/* Full-bleed dark capability ticker strip pinned flush at the bottom edge of the 100svh hero */}
      <div className="relative z-20 w-full shrink-0">
        <CapabilityTicker />
      </div>
    </section>
  )
}
