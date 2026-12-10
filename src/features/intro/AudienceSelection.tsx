import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { BriefcaseTag } from '../../components/illustrations/BriefcaseTag'
import { CampusBuilding } from '../../components/illustrations/CampusBuilding'
import { Logo } from '../../components/ui/Logo'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'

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
    title: 'Clubfolio — Campus Sponsorship Directory',
    description:
      'Choose your role on Clubfolio: apply as a college club or review campus reach as a corporate sponsor.',
    themeColor: '#FFFFFF',
  })

  const clubFlexGrow = hoveredSide === 'club' ? 1.15 : 1
  const brandFlexGrow = hoveredSide === 'brand' ? 1.15 : 1

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#FFFFFF] text-[#0F172A] md:h-[100dvh] md:overflow-hidden">
      <header className="relative z-20 shrink-0 border-b border-[#E2E8F0] bg-[#FFFFFF] px-5 py-4 sm:px-8 md:py-5">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Logo variant="light" size="sm" />
          <h1 className="mt-2 font-sans text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
            Clubfolio
          </h1>
          <p className="mt-0.5 text-xs text-[#475569] sm:text-sm">
            Select your role to review campus reach or sponsor listings.
          </p>
        </div>
      </header>

      <main className="relative flex flex-1 flex-col md:flex-row md:min-h-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-px -translate-x-1/2 bg-[#E2E8F0] md:block"
        />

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
            duration: reduced ? 0.2 : 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            flexGrow: clubFlexGrow,
            flexBasis: 0,
            transition: reduced
              ? undefined
              : 'flex-grow 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
          }}
          className="group relative flex min-h-[240px] flex-1 flex-col justify-between border-b border-[#E2E8F0] bg-[#FFFFFF] px-6 py-6 text-left text-[#0F172A] hover:bg-[#F8FAFC] md:min-h-0 md:border-b-0 md:px-12 md:py-12 lg:px-16 cursor-pointer focus-visible:z-20"
        >
          <div className="flex w-full items-start justify-between gap-4">
            <span className="cf-mono-label tabular-nums text-[#475569]">
              01 / Student Organisers
            </span>
            <div className="shrink-0">
              <CampusBuilding
                size={44}
                className="md:h-14 md:w-14"
                accentColor="#2563EB"
                strokeColor="#0F172A"
                active={hoveredSide === 'club'}
              />
            </div>
          </div>

          <div className="my-auto max-w-md py-2 md:py-6">
            <h2 className="font-sans text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#0F172A] sm:text-4xl">
              College Club
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] md:mt-3 md:text-base">
              List your campus calendar, share verified attendance figures, and
              review active corporate sponsors.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] md:text-base">
              <span>Explore as Club</span>
            </span>
            <ArrowRight
              className="h-4 w-4 text-[#2563EB] transition-transform duration-150 group-hover:translate-x-1 md:h-5 md:w-5"
              aria-hidden="true"
            />
          </div>
        </motion.button>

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
            duration: reduced ? 0.2 : 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            flexGrow: brandFlexGrow,
            flexBasis: 0,
            transition: reduced
              ? undefined
              : 'flex-grow 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
          }}
          className="group relative flex min-h-[240px] flex-1 flex-col justify-between bg-[#F8FAFC] px-6 py-6 text-left text-[#0F172A] hover:bg-[#FFFFFF] md:min-h-0 md:px-12 md:py-12 lg:px-16 cursor-pointer focus-visible:z-20"
        >
          <div className="flex w-full items-start justify-between gap-4">
            <span className="cf-mono-label tabular-nums text-[#475569]">
              02 / Corporate Sponsors
            </span>
            <div className="shrink-0">
              <BriefcaseTag
                size={44}
                className="md:h-14 md:w-14"
                accentColor="#2563EB"
                strokeColor="#0F172A"
                active={hoveredSide === 'brand'}
              />
            </div>
          </div>

          <div className="my-auto max-w-md py-2 md:py-6">
            <h2 className="font-sans text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#0F172A] sm:text-4xl">
              Brand Sponsor
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] md:mt-3 md:text-base">
              Review partner colleges, inspect student footfall and ₹ budget
              tiers, and contact campus clubs directly.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] md:text-base">
              <span>Explore as Brand</span>
            </span>
            <ArrowRight
              className="h-4 w-4 text-[#2563EB] transition-transform duration-150 group-hover:translate-x-1 md:h-5 md:w-5"
              aria-hidden="true"
            />
          </div>
        </motion.button>
      </main>
    </div>
  )
}
