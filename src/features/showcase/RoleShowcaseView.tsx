import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/ui/Logo'
import {
  HoverExpand_001,
  type ExpandPanelImage,
} from '../../components/ui/skiper-ui/skiper52'
import { PARTNER_BRAND_PANELS } from '../../data/showcase'
import {
  COLLEGE_PALETTES,
  COLLEGES,
  PALETTE_ROTATION,
} from '../../data/colleges'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'
import { PartnerCollegesScrollShowcase } from './PartnerCollegesScrollShowcase'

export interface RoleShowcaseViewProps {
  role: AudienceSide
  selectedCollegeId?: string | null
  onSelectCollege?: (collegeId: string) => void
  onBackToColleges?: () => void
  onBackToSelect: () => void
}

export function RoleShowcaseView({
  role,
  selectedCollegeId = null,
  onSelectCollege,
  onBackToColleges,
  onBackToSelect,
}: RoleShowcaseViewProps) {
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const isClub = role === 'club'
  const selectedCollege =
    !isClub && selectedCollegeId
      ? (COLLEGES.find((c) => c.id === selectedCollegeId) ?? null)
      : null
  const isCollegeSelect = !isClub && !selectedCollege
  const activeCollegeId = selectedCollege?.id ?? null

  const [campusPortfolios, setCampusPortfolios] = useState<ClubPortfolio[]>(() =>
    activeCollegeId
      ? clubfolioService.getCachedPortfolios({ collegeSlug: activeCollegeId })
      : [],
  )
  const [loadedCollegeId, setLoadedCollegeId] = useState<string | null>(null)
  const isLoadingCampusClubs =
    Boolean(activeCollegeId) &&
    loadedCollegeId !== activeCollegeId &&
    campusPortfolios.length === 0

  useEffect(() => {
    if (!activeCollegeId) return
    let active = true

    const syncCampusPortfolios = () => {
      void clubfolioService
        .listPortfolios({ collegeSlug: activeCollegeId })
        .then((items) => {
          if (!active) return
          setCampusPortfolios(items)
          setLoadedCollegeId(activeCollegeId)
        })
    }

    syncCampusPortfolios()
    window.addEventListener('clubfolio:portfolios-updated', syncCampusPortfolios)
    return () => {
      active = false
      window.removeEventListener(
        'clubfolio:portfolios-updated',
        syncCampusPortfolios,
      )
    }
  }, [activeCollegeId])

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : selectedCollege
        ? `${selectedCollege.shortName} Clubs — ClubFolio`
        : 'Partner Colleges — ClubFolio',
    description: isClub
      ? 'Brands actively sponsoring college events & clubs on ClubFolio.'
      : selectedCollege
        ? `Student clubs & committees at ${selectedCollege.name} on ClubFolio.`
        : 'Select a partner college campus network to explore verified student clubs on ClubFolio.',
    themeColor: isClub ? '#F6F4EF' : '#FAF9F6',
  })

  const dynamicClubPanels: ExpandPanelImage[] = campusPortfolios.map(
    (portfolio, index) => {
      const paletteKey = PALETTE_ROTATION[index % PALETTE_ROTATION.length]
      const palette = COLLEGE_PALETTES[paletteKey]
      return {
        id: portfolio.id,
        alt: `${portfolio.clubName} at ${selectedCollege?.name ?? portfolio.collegeSlug}`,
        code: `# ${String(index + 1).padStart(2, '0')}`,
        title: portfolio.clubName,
        subtitle: portfolio.domainTag
          ? `${portfolio.domainTag} · ${portfolio.eventTitle}`
          : portfolio.eventTitle,
        detail: `${portfolio.eventSchedule} · ${portfolio.targetAudience}`,
        tierOrReach: `${portfolio.expectedFootfall.toLocaleString('en-IN')}+ Expected Footfall`,
        ctaLabel: 'View Club Portfolio',
        iconName: 'graduation-cap',
        gradientStyle: palette.gradientStyle,
        accentColor: palette.accentColor,
        textTone: palette.textTone,
      }
    },
  )

  const activePanels: ExpandPanelImage[] = isClub
    ? PARTNER_BRAND_PANELS
    : dynamicClubPanels

  const handleBackClick =
    !isClub && selectedCollege && onBackToColleges
      ? onBackToColleges
      : onBackToSelect

  const backButtonLabel =
    !isClub && selectedCollege && onBackToColleges
      ? 'Back to Partner Colleges'
      : 'Back to Role Select'

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [role, selectedCollege?.id])

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] flex-col transition-colors duration-300',
        isClub
          ? 'bg-[#F6F4EF] text-[#101426]'
          : 'bg-[#FAF9F6] text-[#111111]',
      )}
    >
      {/* Top Header with Logo + Context-Aware Back Button */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b px-4 py-3 sm:px-8',
          isClub
            ? 'border-[rgba(16,20,38,0.1)] bg-[#F6F4EF]/95'
            : 'border-[rgba(17,17,17,0.09)] bg-[#FAF9F6]/95 backdrop-blur-sm',
        )}
      >
        <div className="mx-auto flex max-w-[min(1260px,90vw)] items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio role selection"
            className="inline-flex min-h-[44px] items-center rounded-[8px] cursor-pointer"
          >
            <Logo variant="light" size="sm" decorative />
          </button>

          <div className="flex items-center gap-2.5">
            {isClub && (
              <Link
                to="/club/portfolio"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-[#0047FF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-white transition-colors hover:bg-[#0039CC] sm:px-4"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Club Portfolio</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleBackClick}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border px-3.5 py-2 font-sf-rounded text-xs font-semibold transition-colors cursor-pointer sm:px-4',
                isClub
                  ? 'border-[rgba(16,20,38,0.16)] text-[#101426] hover:bg-[#ECE8DF]'
                  : 'border-[#111111]/25 bg-[#FAF9F6] text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6]',
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backButtonLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Conditional Showcase */}
      <main
        className={cn(
          'flex w-full flex-1 flex-col',
          !isCollegeSelect &&
            'mx-auto max-w-[min(1280px,92vw)] justify-start px-4 pt-24 pb-12 sm:px-6 md:pt-28',
        )}
      >
        <AnimatePresence mode="wait">
          {isCollegeSelect ? (
            <motion.div
              key="brand-partner-colleges-3d"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: reduced ? 0.14 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <PartnerCollegesScrollShowcase
                colleges={COLLEGES}
                onSelectCollege={(collegeId) => {
                  onSelectCollege?.(collegeId)
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${role}-${selectedCollege?.id ?? 'overview'}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: reduced ? 0.14 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full flex-col items-center"
            >
              {/* Page Header */}
              <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
                <p className="cf-mono-label text-[11px] text-[#4A4E62]">
                  {isClub
                    ? 'For College Clubs & Organisers'
                    : selectedCollege
                      ? `Campus Network · ${selectedCollege.name}`
                      : 'For Brands & Marketing Teams'}
                </p>

                <h1
                  className={cn(
                    'mt-3 font-sf-display text-4xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl md:text-6xl',
                    isClub ? 'text-[#101426]' : 'text-[#111111]',
                  )}
                >
                  {isClub ? 'Partner Brands' : 'Tied-Up College Clubs'}
                </h1>

                <p
                  className={cn(
                    'mt-3 text-base leading-relaxed sm:text-lg',
                    isClub ? 'text-[#4A4E62]' : 'text-[#111111]/75',
                  )}
                >
                  {isClub
                    ? 'Brands actively sponsoring college events & clubs'
                    : `Registered student clubs & committees at ${selectedCollege?.name ?? ''}${selectedCollege?.location ? ` (${selectedCollege.location})` : ''}`}
                </p>
              </div>

              {!isClub && selectedCollege && isLoadingCampusClubs ? (
                <div className="mt-4 w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                  Checking registered clubs for {selectedCollege.name}...
                </div>
              ) : !isClub && selectedCollege && dynamicClubPanels.length === 0 ? (
                <div className="mt-2 w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 text-center sm:p-10">
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
                    {selectedCollege.name} · {selectedCollege.location}
                  </p>
                  <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
                    No student clubs from {selectedCollege.name} have joined yet.
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
                    Clubs and committees are added directly by student leads.
                    Once a club from {selectedCollege.name} publishes its
                    portfolio, it will appear here.
                  </p>
                  <div className="mt-6 flex justify-center border-t border-[#E2E8F0] pt-6">
                    <Link
                      to={`/club/portfolio?college=${encodeURIComponent(selectedCollege.id)}`}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-white transition-colors hover:bg-[#0039CC]"
                    >
                      <span>
                        Are you a club lead at {selectedCollege.name}? Add your
                        club &amp; portfolio
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ) : (
                /* Skiper52 ExpandOnHover Gallery (Partner Brands or Dynamic Real Campus Clubs) */
                <HoverExpand_001
                  key={`gallery-${role}-${selectedCollege?.id ?? 'overview'}-${activePanels.length}`}
                  images={activePanels}
                  theme="dark"
                  expandedLayout
                  onPanelSelect={(panel) => {
                    if (isClub) {
                      if (panel.id) {
                        navigate(`/club?brand=${encodeURIComponent(panel.id)}#join`)
                      } else {
                        navigate('/club#join')
                      }
                      return
                    }
                    const params = new URLSearchParams()
                    if (selectedCollege?.id) params.set('college', selectedCollege.id)
                    if (panel.id) params.set('club', panel.id)
                    const query = params.toString()
                    navigate(query ? `/brand?${query}` : '/brand')
                  }}
                  className="px-0"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
