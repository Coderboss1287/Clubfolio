import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import {
  LeftBrandsHand,
  RightClubsHand,
} from '../../components/illustrations/ReachingHands'
import { Logo } from '../../components/ui/Logo'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

export interface RoleSelectorScreenProps {
  onSelectRole: (role: AudienceSide) => void
}

export function RoleSelectorScreen({ onSelectRole }: RoleSelectorScreenProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Choose your side to explore ClubFolio: connect brands with college clubs and student communities.',
    themeColor: '#F6F4EF',
  })

  const isBrandHovered = hoveredRole === 'brand'
  const isClubHovered = hoveredRole === 'club'

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-[#F6F4EF] text-[#101426]">
      {/* Minimal Editorial Header */}
      <header className="px-5 py-5 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="light" size="sm" />
          <span className="cf-mono-label text-[11px] text-[#4A4E62]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Editorial Centerpiece */}
      <main className="flex flex-1 flex-col justify-center py-6 sm:py-10">
        {/* Top Center Hero Typography */}
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl px-5 text-center sm:px-8"
        >
          <p className="cf-mono-label text-[11px] text-[#4A4E62]">
            Campus Partnership Network
          </p>

          <h1
            className="mt-3 font-serif font-normal uppercase tracking-[-0.025em] text-[#101426]"
            style={{
              fontSize: 'clamp(3.35rem, 8.8vw, 7.5rem)',
              lineHeight: 0.94,
            }}
          >
            CLUBFOLIO
          </h1>

          <p className="mt-4 font-serif text-2xl italic tracking-[-0.01em] text-[#101426] sm:text-3xl md:text-[34px]">
            Make the connection stronger.
          </p>

          <p className="mt-3 text-sm font-normal tracking-wide text-[#4A4E62] sm:text-[15px]">
            Choose your side to explore
          </p>
        </motion.div>

        {/* Reaching Hands Stage (Left = Brands, Right = Clubs) */}
        <section
          aria-label="Choose your role"
          className="relative mt-6 w-full overflow-hidden py-4 sm:mt-8 sm:py-6"
        >
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-2 items-center gap-1 sm:gap-4 md:gap-6">
            {/* LEFT SIDE — BRANDS */}
            <div className="flex flex-col items-start">
              <button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Brands — Explore tied-up college clubs"
                className={cn(
                  'group relative w-full text-left transition-opacity duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-4 rounded-xl',
                  isClubHovered ? 'opacity-65' : 'opacity-100',
                )}
              >
                {/* Slide-in from left edge + hover pull toward center */}
                <motion.div
                  initial={reduced ? { opacity: 0 } : { x: -110, opacity: 0 }}
                  animate={{
                    x: reduced ? 0 : isBrandHovered ? 16 : 0,
                    opacity: 1,
                  }}
                  transition={{
                    duration: isBrandHovered ? 0.35 : 1.0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {/* Subtle continuous ambient float */}
                  <motion.div
                    animate={reduced ? undefined : { y: [0, -5, 0] }}
                    transition={{
                      duration: 4.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className={cn(
                      'transition-all duration-300',
                      isBrandHovered &&
                        'drop-shadow-[0_10px_24px_rgba(242,184,75,0.28)]',
                    )}
                  >
                    <LeftBrandsHand />
                  </motion.div>
                </motion.div>

                {/* Sleek Editorial Tag: Brands */}
                <div className="mt-3 flex justify-center pr-2 sm:mt-5 sm:justify-end sm:pr-10 md:pr-16">
                  <span
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-5 py-2 text-sm font-medium transition-all duration-250 sm:px-6 sm:py-2.5 sm:text-[15px]',
                      isBrandHovered
                        ? 'border-[#101426] bg-[#101426] text-[#F6F4EF] shadow-[0_6px_22px_rgba(16,20,38,0.18)]'
                        : 'border-[rgba(16,20,38,0.22)] bg-[#F6F4EF] text-[#101426] hover:border-[#101426]',
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full bg-[#F2B84B]"
                      aria-hidden="true"
                    />
                    <span>Brands</span>
                    <ArrowRight
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-200',
                        isBrandHovered && 'translate-x-0.5',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            </div>

            {/* RIGHT SIDE — CLUBS */}
            <div className="flex flex-col items-end">
              <button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Clubs — Discover sponsor brands"
                className={cn(
                  'group relative w-full text-right transition-opacity duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-4 rounded-xl',
                  isBrandHovered ? 'opacity-65' : 'opacity-100',
                )}
              >
                {/* Slide-in from right edge + hover pull toward center */}
                <motion.div
                  initial={reduced ? { opacity: 0 } : { x: 110, opacity: 0 }}
                  animate={{
                    x: reduced ? 0 : isClubHovered ? -16 : 0,
                    opacity: 1,
                  }}
                  transition={{
                    duration: isClubHovered ? 0.35 : 1.0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {/* Subtle continuous ambient float (offset phase) */}
                  <motion.div
                    animate={reduced ? undefined : { y: [0, 5, 0] }}
                    transition={{
                      duration: 4.8,
                      delay: 0.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className={cn(
                      'transition-all duration-300',
                      isClubHovered &&
                        'drop-shadow-[0_10px_24px_rgba(232,85,61,0.28)]',
                    )}
                  >
                    <RightClubsHand />
                  </motion.div>
                </motion.div>

                {/* Sleek Editorial Tag: Clubs */}
                <div className="mt-3 flex justify-center pl-2 sm:mt-5 sm:justify-start sm:pl-10 md:pl-16">
                  <span
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-5 py-2 text-sm font-medium transition-all duration-250 sm:px-6 sm:py-2.5 sm:text-[15px]',
                      isClubHovered
                        ? 'border-[#101426] bg-[#101426] text-[#F6F4EF] shadow-[0_6px_22px_rgba(16,20,38,0.18)]'
                        : 'border-[rgba(16,20,38,0.22)] bg-[#F6F4EF] text-[#101426] hover:border-[#101426]',
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full bg-[#E8553D]"
                      aria-hidden="true"
                    />
                    <span>Clubs</span>
                    <ArrowRight
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-200',
                        isClubHovered && 'translate-x-0.5',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Center vertical seam spark positioned right between fingertips */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: hoveredRole ? 1.4 : 1,
              opacity: hoveredRole ? 1 : 0.75,
            }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute left-1/2 top-[34%] hidden h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#7565F5] bg-[#F6F4EF] sm:block"
          />
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[rgba(16,20,38,0.08)] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#4A4E62] sm:flex-row">
          <p>Select Brands or Clubs to open the interactive showcase.</p>
          <p className="cf-mono-label text-[10px] text-[#4A4E62]">
            Where Brands Meet Campus
          </p>
        </div>
      </footer>
    </div>
  )
}
