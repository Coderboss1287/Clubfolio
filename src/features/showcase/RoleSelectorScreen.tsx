import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { HalftoneHandsCanvas } from '../../components/illustrations/HalftoneHandsCanvas'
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
    themeColor: '#FAF9F6',
  })

  const isBrandHovered = hoveredRole === 'brand'
  const isClubHovered = hoveredRole === 'club'

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-[#FAF9F6] text-[#101426]">
      {/* Minimal Editorial Header */}
      <header className="px-5 py-5 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="light" size="sm" />
          <span className="cf-mono-label text-[11px] text-[#4A4E62]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Editorial Hero */}
      <main className="flex flex-1 flex-col justify-center py-4 sm:py-8">
        {/* Top Center Hero Typography */}
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl px-5 text-center sm:px-8"
        >
          <p className="cf-mono-label text-[11px] text-[#4A4E62]">
            Campus Partnership Network
          </p>

          <h1
            className="mt-2.5 font-serif font-normal uppercase tracking-[-0.025em] text-[#101426]"
            style={{
              fontSize: 'clamp(3.35rem, 8.8vw, 7.25rem)',
              lineHeight: 0.94,
            }}
          >
            CLUBFOLIO
          </h1>

          <p className="mt-3 font-serif text-2xl italic tracking-[-0.01em] text-[#101426] sm:text-3xl md:text-[34px]">
            Make the connection stronger.
          </p>

          <p className="mt-2.5 text-sm font-normal tracking-wide text-[#4A4E62] sm:text-[15px]">
            Choose your side to explore
          </p>
        </motion.div>

        {/* Halftone Dot-Matrix Reaching Hands Stage */}
        <section
          aria-label="Select Brands or Clubs"
          className="relative mx-auto mt-4 w-full max-w-[1440px] sm:mt-6"
        >
          <HalftoneHandsCanvas
            hoveredRole={hoveredRole}
            onHoverRole={setHoveredRole}
            onSelectRole={onSelectRole}
          />

          {/* Clean, minimal interactive pill labels under left (Brands) & right (Clubs) hands */}
          <div className="mx-auto mt-3 grid max-w-4xl grid-cols-2 gap-4 px-5 sm:mt-4 sm:gap-10 sm:px-8">
            <div className="flex justify-center sm:justify-end sm:pr-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isBrandHovered
                    ? 'border-[#101426] bg-[#101426] text-[#FAF9F6] shadow-[0_8px_24px_rgba(16,20,38,0.16)]'
                    : 'border-[rgba(16,20,38,0.22)] bg-[#FAF9F6] text-[#101426] hover:border-[#101426]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#F2B84B]"
                  aria-hidden="true"
                />
                <span>Brands</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isBrandHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <div className="flex justify-center sm:justify-start sm:pl-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isClubHovered
                    ? 'border-[#101426] bg-[#101426] text-[#FAF9F6] shadow-[0_8px_24px_rgba(16,20,38,0.16)]'
                    : 'border-[rgba(16,20,38,0.22)] bg-[#FAF9F6] text-[#101426] hover:border-[#101426]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#E8553D]"
                  aria-hidden="true"
                />
                <span>Clubs</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isClubHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[rgba(16,20,38,0.08)] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#4A4E62] sm:flex-row">
          <p>Select Brands or Clubs to enter the interactive showcase.</p>
          <p className="cf-mono-label text-[10px] text-[#4A4E62]">
            Where Brands Meet Campus
          </p>
        </div>
      </footer>
    </div>
  )
}
