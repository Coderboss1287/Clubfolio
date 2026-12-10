import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/ui/Logo'
import {
  HoverExpand_001,
  type ExpandPanelImage,
} from '../../components/ui/skiper-ui/skiper52'
import {
  PARTNER_BRAND_PANELS,
  PARTNER_COLLEGE_PANELS,
  TIED_UP_CLUB_PANELS,
  type ShowcasePanelItem,
} from '../../data/showcase'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export type ShowcaseViewMode = 'brands' | 'colleges' | 'clubs'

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
  const reduced = useReducedMotion()

  const selectedCollege: ShowcasePanelItem | undefined =
    role === 'brand' && selectedCollegeId
      ? PARTNER_COLLEGE_PANELS.find((c) => c.id === selectedCollegeId)
      : undefined

  const viewMode: ShowcaseViewMode =
    role === 'club'
      ? 'brands'
      : selectedCollege
        ? 'clubs'
        : 'colleges'

  const documentTitle =
    viewMode === 'brands'
      ? 'Partner Brands — Clubfolio'
      : viewMode === 'colleges'
        ? 'Partner Colleges — Clubfolio'
        : `${selectedCollege?.title ?? 'Campus'} Clubs — Clubfolio`

  const documentDescription =
    viewMode === 'brands'
      ? 'Corporate sponsors supporting college events and student clubs on Clubfolio.'
      : viewMode === 'colleges'
        ? 'Review partner campuses, student turnout, and sponsorship ranges across Mumbai & Navi Mumbai.'
        : `Verified student clubs and campus chapters at ${selectedCollege?.title ?? 'partner campuses'}.`

  useDocumentMeta({
    title: documentTitle,
    description: documentDescription,
    themeColor: '#FFFFFF',
  })

  const activePanels: ShowcasePanelItem[] =
    viewMode === 'brands'
      ? PARTNER_BRAND_PANELS
      : viewMode === 'colleges'
        ? PARTNER_COLLEGE_PANELS
        : TIED_UP_CLUB_PANELS

  const handleBackClick = () => {
    if (viewMode === 'clubs' && onBackToColleges) {
      onBackToColleges()
      return
    }
    onBackToSelect()
  }

  const handlePanelAction = (item: ExpandPanelImage) => {
    if (viewMode === 'colleges' && item.id && onSelectCollege) {
      onSelectCollege(item.id)
    }
  }

  const eyebrowText =
    viewMode === 'brands'
      ? 'For College Clubs & Organisers'
      : viewMode === 'colleges'
        ? 'For Corporate Sponsors'
        : `For Sponsors · ${selectedCollege?.title ?? 'Partner Campus'}`

  const headingText =
    viewMode === 'brands'
      ? 'Partner Brands'
      : viewMode === 'colleges'
        ? 'Partner Colleges'
        : 'Tied-Up College Clubs'

  const subtitleText =
    viewMode === 'brands'
      ? 'Corporate sponsors funding college events, hackathons, and student clubs.'
      : viewMode === 'colleges'
        ? 'Select a campus to inspect student turnout, typical budgets, and active clubs.'
        : `Active student chapters and fest committees at ${selectedCollege?.title} (${selectedCollege?.subtitle}).`

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#FFFFFF] text-[#0F172A]">
      {/* Top Header with Logo + Context-Aware Back Button */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 lg:w-[85vw]">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to Clubfolio landing page"
            className="inline-flex min-h-[40px] items-center rounded-lg cursor-pointer"
          >
            <Logo variant="light" size="sm" decorative />
          </button>

          <button
            type="button"
            onClick={handleBackClick}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] hover:border-[#CBD5E1] cursor-pointer sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {viewMode === 'clubs'
                ? 'Back to Partner Colleges'
                : 'Back to Role Select'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Showcase Area */}
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-10 lg:w-[85vw] lg:px-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${viewMode}-${selectedCollege?.id ?? 'root'}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{
              duration: reduced ? 0.14 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex w-full flex-col items-center"
          >
            {/* Page Header */}
            <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
              <p className="cf-mono-label text-[11px] font-medium text-[#2563EB]">
                {eyebrowText}
              </p>

              <h1 className="mt-2 font-sf-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-4xl md:text-5xl">
                {headingText}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-[#475569] sm:text-lg">
                {subtitleText}
              </p>
            </div>

            {/* Wide 6-Panel Horizontal Accordion */}
            <HoverExpand_001
              key={`gallery-${viewMode}-${selectedCollege?.id ?? 'all'}`}
              images={activePanels}
              onPanelAction={
                viewMode === 'colleges' ? handlePanelAction : undefined
              }
            />

            {/* Portal Action Bar below Gallery */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-center sm:mt-10">
              <p className="text-xs text-[#475569] sm:text-sm">
                {viewMode === 'colleges'
                  ? 'Hover or select a campus panel, then click Explore Campus Clubs.'
                  : 'Hover or select any panel to inspect sponsorship details and reach metrics.'}
              </p>

              <Link
                to={role === 'club' ? '/club' : '/brand'}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 font-sf-rounded text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] sm:text-sm"
              >
                <span>
                  {role === 'club'
                    ? 'Open Club Portal & Application'
                    : 'Open Sponsor Portal & Inquiry'}
                </span>
                <ArrowUpRight className="h-4 w-4 text-white" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
