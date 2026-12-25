import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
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
  const isBrandHighlighted =
    connectingRole === 'brand' || (!isConnecting && hoveredRole === 'brand')
  const isClubHighlighted =
    connectingRole === 'club' || (!isConnecting && hoveredRole === 'club')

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
      {/* Upper hero viewport above CapabilityTicker so hero-bg & corner blobs sit flush on the ticker */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center overflow-x-clip overflow-y-hidden">
        <HeroAtmosphere />

        {/* Top flexible spacer: positions hero block in the open upper-middle white space */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-top pointer-events-none relative z-10 w-full flex-[0.38] min-h-[18px] lg:flex-[0.42] lg:min-h-[24px]"
        />

        {/* Center Foreground Block: Logo + Tagline + Prompt + Brand/Club CTAs */}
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

        {/* Lower open space leaving hero-bg's suited handshake cleanly visible above CapabilityTicker */}
        <div
          aria-hidden="true"
          className="cf-hero-spacer-bottom pointer-events-none relative z-10 w-full flex-[1.55] min-h-[120px] lg:min-h-[190px]"
        />
      </div>

      {/* Full-bleed dark capability ticker strip pinned flush at the bottom edge of the 100svh hero */}
      <div className="relative z-20 w-full shrink-0">
        <CapabilityTicker />
      </div>
    </section>
  )
}
