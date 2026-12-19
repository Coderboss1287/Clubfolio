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

const ARM_NAV_DELAY_MS = 180

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [armHoverSide, setArmHoverSide] = useState<AudienceSide | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const onSelectRoleRef = useRef(onSelectRole)
  const onHoverSideRef = useRef(onHoverSide)
  const isRoutingRef = useRef(false)
  const routeTimerRef = useRef<number | null>(null)

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Mumbai & Navi Mumbai campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    onHoverSideRef.current?.(armHoverSide)
  }, [armHoverSide])

  useEffect(() => {
    return () => {
      if (routeTimerRef.current !== null) {
        window.clearTimeout(routeTimerRef.current)
      }
    }
  }, [])

  const isConnecting = connectingRole !== null
  const isBrandHighlighted =
    connectingRole === 'brand' ||
    (!isConnecting && (hoveredRole === 'brand' || armHoverSide === 'brand'))
  const isClubHighlighted =
    connectingRole === 'club' ||
    (!isConnecting && (hoveredRole === 'club' || armHoverSide === 'club'))

  const triggerConnect = (role: AudienceSide, campusId?: string) => {
    if (isRoutingRef.current || !introReady) return
    isRoutingRef.current = true
    setConnectingRole(role)

    routeTimerRef.current = window.setTimeout(() => {
      routeTimerRef.current = null
      onSelectRoleRef.current(role, campusId)
    }, ARM_NAV_DELAY_MS)
  }

  return (
    <section
      aria-label="Clubfolio Role Selection"
      className="relative flex h-[100svh] max-h-[100dvh] min-h-0 flex-col justify-between overflow-hidden bg-[#FFFFFF] pt-6 pb-4 text-[#0A0A0A] sm:pt-8 sm:pb-5 lg:pt-9 lg:pb-6"
    >
      {/* 1. Upper / Center Block with Balanced Vertical Breathing Room */}
      <div className="pointer-events-none relative z-10 flex w-full shrink-0 flex-col items-center">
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

      {/* 2. Two Independent Split Halftone Hands With Real Physical Center Gap */}
      <div className="relative mt-4 flex w-full flex-1 items-center justify-center gap-[clamp(14px,3vw,42px)] overflow-x-clip bg-[#FFFFFF] sm:mt-6">
        {/* Left Arm & Back of Hand (Brand) */}
        <div
          onPointerEnter={() => {
            if (!isConnecting && introReady) setArmHoverSide('brand')
          }}
          onPointerLeave={() => setArmHoverSide(null)}
          onClick={() => triggerConnect('brand')}
          className={cn(
            'flex min-w-0 max-w-[calc(50%-clamp(7px,1.5vw,21px))] justify-end',
            !isConnecting && introReady && 'cursor-pointer',
            introReady
              ? reduced
                ? 'opacity-100'
                : 'cf-hand-left-enter'
              : 'opacity-0',
          )}
        >
          <div className={cn(introReady && !reduced && 'cf-hand-left-float')}>
            <img
              src={`${import.meta.env.BASE_URL}handshake-left.png`}
              alt="Left hand reaching toward the center representing brands"
              width={1102}
              height={451}
              decoding="async"
              draggable={false}
              style={{
                transform:
                  !reduced && isBrandHighlighted
                    ? 'translate3d(14px, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: isClubHighlighted && !isBrandHighlighted ? 0.78 : 1,
              }}
              className="cf-hand-reach block h-auto max-h-[clamp(150px,28svh,260px)] w-auto max-w-full select-none object-contain object-right mix-blend-multiply"
            />
          </div>
        </div>

        {/* Right Arm & Open Palm (Club) */}
        <div
          onPointerEnter={() => {
            if (!isConnecting && introReady) setArmHoverSide('club')
          }}
          onPointerLeave={() => setArmHoverSide(null)}
          onClick={() => triggerConnect('club')}
          className={cn(
            'flex min-w-0 max-w-[calc(50%-clamp(7px,1.5vw,21px))] justify-start',
            !isConnecting && introReady && 'cursor-pointer',
            introReady
              ? reduced
                ? 'opacity-100'
                : 'cf-hand-right-enter'
              : 'opacity-0',
          )}
        >
          <div className={cn(introReady && !reduced && 'cf-hand-right-float')}>
            <img
              src={`${import.meta.env.BASE_URL}handshake-right.png`}
              alt="Right open hand reaching toward the center representing college clubs"
              width={1102}
              height={451}
              decoding="async"
              draggable={false}
              style={{
                transform:
                  !reduced && isClubHighlighted
                    ? 'translate3d(-14px, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: isBrandHighlighted && !isClubHighlighted ? 0.78 : 1,
              }}
              className="cf-hand-reach block h-auto max-h-[clamp(150px,28svh,260px)] w-auto max-w-full select-none object-contain object-left mix-blend-multiply"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
