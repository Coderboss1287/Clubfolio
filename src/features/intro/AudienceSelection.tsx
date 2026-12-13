import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { BriefcaseTag } from '../../components/illustrations/BriefcaseTag'
import { CampusBuilding } from '../../components/illustrations/CampusBuilding'
import { Logo } from '../../components/ui/Logo'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { AudienceSide } from '../../hooks/useAudience'

export interface AudienceSelectionProps {
  onSelect: (side: AudienceSide) => void
  fromIntro?: boolean
}

export function AudienceSelection({
  onSelect,
  fromIntro = false,
}: AudienceSelectionProps) {
  const reduced = useReducedMotion()
  const [hoveredSide, setHoveredSide] = useState<AudienceSide | null>(null)

  useDocumentMeta({
    title: 'Clubfolio — Sponsor Indian College Fests & Clubs',
    description:
      'List your club for event funding or find Navi Mumbai, Mumbai & Pune campuses to sponsor on Clubfolio.',
    themeColor: '#101426',
  })

  const clubFlexGrow = hoveredSide === 'club' ? 1.22 : hoveredSide === 'brand' ? 1 : 1
  const brandFlexGrow = hoveredSide === 'brand' ? 1.22 : hoveredSide === 'club' ? 1 : 1

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#F6F4EF] text-[#101426] md:h-[100dvh] md:overflow-hidden">
      {/* Top editorial nameplate spanning cleanly above the seam */}
      <header className="relative z-20 shrink-0 border-b border-[rgba(16,20,38,0.11)] bg-[#F6F4EF] px-5 py-3.5 sm:px-8 md:py-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Logo variant="light" size="sm" />
          <h1 className="mt-2 font-sf-display text-[26px] font-bold leading-tight tracking-[-0.03em] text-[#101426] sm:text-3xl md:mt-3 md:text-4xl">
            Welcome to Clubfolio.
          </h1>
          <p className="mt-0.5 text-xs text-[#4A4E62] sm:text-sm md:mt-1 md:text-base">
            Fund your next fest or sponsor Indian college events.
          </p>
        </div>
      </header>

      {/* Split Screen ("The Bridge" seam) */}
      <main className="relative flex flex-1 flex-col md:flex-row md:min-h-0">
        {/* Center seam divider on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[rgba(16,20,38,0.16)] md:block"
        />

        {/* LEFT PANEL — College Club (Paper) */}
        <motion.button
          type="button"
          onClick={() => onSelect('club')}
          onMouseEnter={() => setHoveredSide('club')}
          onMouseLeave={() => setHoveredSide(null)}
          onFocus={() => setHoveredSide('club')}
          onBlur={() => setHoveredSide(null)}
          initial={
            reduced
              ? { opacity: 0 }
              : fromIntro
                ? { clipPath: 'inset(0 0 0 100%)' }
                : { opacity: 0 }
          }
          animate={
            reduced
              ? { opacity: 1 }
              : fromIntro
                ? { clipPath: 'inset(0 0 0 0%)' }
                : { opacity: 1 }
          }
          transition={{
            duration: reduced ? 0.25 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            flexGrow: clubFlexGrow,
            flexBasis: 0,
            transition: reduced
              ? undefined
              : 'flex-grow 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 240ms ease',
          }}
          className="group relative flex min-h-[248px] flex-1 flex-col justify-between border-b border-[rgba(16,20,38,0.12)] bg-[#F6F4EF] px-6 py-5 text-left text-[#101426] active:bg-[#ECE8DF] md:min-h-0 md:border-b-0 md:px-12 md:py-12 lg:px-16 cursor-pointer focus-visible:z-20"
        >
          <div className="flex w-full items-start justify-between gap-4">
            <span className="cf-mono-label text-[#4A4E62]">
              01 / Student Organisers
            </span>
            <div className="shrink-0">
              <CampusBuilding
                size={44}
                className="md:h-16 md:w-16"
                accentColor="#E8553D"
                strokeColor="#101426"
                active={hoveredSide === 'club'}
              />
            </div>
          </div>

          <div className="my-auto max-w-md py-2 md:py-6">
            <h2 className="font-sf-display text-[30px] font-bold leading-[1.06] tracking-[-0.03em] text-[#101426] sm:text-4xl md:text-5xl">
              I&apos;m a College Club
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A4E62] md:mt-4 md:text-[17px]">
              List your club, pitch brand offers, and get cash funding or goodies
              for your next fest.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[rgba(16,20,38,0.1)] pt-3.5 md:pt-5">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#101426] md:text-base">
              <span className="inline-block h-2 w-2 rounded-[2px] bg-[#E8553D]" aria-hidden="true" />
              <span>List your club</span>
            </span>
            <ArrowRight
              className="h-4 w-4 text-[#101426] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 md:h-5 md:w-5"
              aria-hidden="true"
            />
          </div>
        </motion.button>

        {/* RIGHT PANEL — Brand (Ink) */}
        <motion.button
          type="button"
          onClick={() => onSelect('brand')}
          onMouseEnter={() => setHoveredSide('brand')}
          onMouseLeave={() => setHoveredSide(null)}
          onFocus={() => setHoveredSide('brand')}
          onBlur={() => setHoveredSide(null)}
          initial={
            reduced
              ? { opacity: 0 }
              : fromIntro
                ? { clipPath: 'inset(0 100% 0 0)' }
                : { opacity: 0 }
          }
          animate={
            reduced
              ? { opacity: 1 }
              : fromIntro
                ? { clipPath: 'inset(0 0% 0 0)' }
                : { opacity: 1 }
          }
          transition={{
            duration: reduced ? 0.25 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            flexGrow: brandFlexGrow,
            flexBasis: 0,
            transition: reduced
              ? undefined
              : 'flex-grow 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 240ms ease',
          }}
          className="group relative flex min-h-[248px] flex-1 flex-col justify-between bg-[#101426] px-6 py-5 text-left text-[#F6F4EF] active:bg-[#202231] md:min-h-0 md:px-12 md:py-12 lg:px-16 cursor-pointer focus-visible:z-20"
        >
          <div className="flex w-full items-start justify-between gap-4">
            <span className="cf-mono-label text-[#B5B3AC]">
              02 / Brand Teams
            </span>
            <div className="shrink-0">
              <BriefcaseTag
                size={44}
                className="md:h-16 md:w-16"
                accentColor="#F2B84B"
                strokeColor="#F6F4EF"
                active={hoveredSide === 'brand'}
              />
            </div>
          </div>

          <div className="my-auto max-w-md py-2 md:py-6">
            <h2 className="font-sf-display text-[30px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F6F4EF] sm:text-4xl md:text-5xl">
              I&apos;m a Brand
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B5B3AC] md:mt-4 md:text-[17px]">
              Reach students in person across Navi Mumbai, Mumbai &amp; Pune campuses through fest sponsorships,
              stalls, and product sampling.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[rgba(246,244,239,0.12)] pt-3.5 md:pt-5">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F6F4EF] md:text-base">
              <span className="inline-block h-2 w-2 rounded-[2px] bg-[#F2B84B]" aria-hidden="true" />
              <span>Find campus partners</span>
            </span>
            <ArrowRight
              className="h-4 w-4 text-[#F6F4EF] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 md:h-5 md:w-5"
              aria-hidden="true"
            />
          </div>
        </motion.button>
      </main>
    </div>
  )
}
