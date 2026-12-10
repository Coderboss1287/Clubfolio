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
      ? 'Partner Brands — ClubFolio'
      : viewMode === 'colleges'
        ? 'Partner Colleges — ClubFolio'
        : `${selectedCollege?.title ?? 'Campus'} Clubs — ClubFolio`

  const documentDescription =
    viewMode === 'brands'
      ? 'Brands actively sponsoring college events & clubs on ClubFolio.'
      : viewMode === 'colleges'
        ? 'Explore partner campuses across Mumbai & Navi Mumbai on ClubFolio.'
        : `Verified student communities & campus chapters at ${selectedCollege?.title ?? 'partner campuses'}.`

  useDocumentMeta({
    title: documentTitle,
    description: documentDescription,
    themeColor: '#FAF9F6',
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
        ? 'For Brands & Marketing Teams'
        : `For Brands · ${selectedCollege?.title ?? 'Partner Campus'}`

  const headingText =
    viewMode === 'brands'
      ? 'Partner Brands'
      : viewMode === 'colleges'
        ? 'Partner Colleges'
        : 'Tied-Up College Clubs'

  const subtitleText =
    viewMode === 'brands'
      ? 'Brands actively sponsoring college events & clubs'
      : viewMode === 'colleges'
        ? 'Select a partner campus to explore its active student clubs & fests'
        : `Verified student communities & campus chapters at ${selectedCollege?.title} (${selectedCollege?.subtitle})`

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#FAF9F6] text-[#1A1C23]">
      {/* Top Header with Logo + Context-Aware Back Button */}
      <header className="sticky top-0 z-40 border-b border-[rgba(20,33,61,0.1)] bg-[#FAF9F6]/95 px-4 py-3 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 lg:w-[85vw]">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio landing page"
            className="inline-flex min-h-[44px] items-center rounded-[8px] cursor-pointer"
          >
            <Logo variant="light" size="sm" decorative />
          </button>

          <button
            type="button"
            onClick={handleBackClick}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[rgba(20,33,61,0.18)] bg-white/70 px-3.5 py-2 text-xs font-medium text-[#1A1C23] transition-colors hover:bg-[#ECE8DF] cursor-pointer sm:px-4"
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
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{
              duration: reduced ? 0.14 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex w-full flex-col items-center"
          >
            {/* Page Header */}
            <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
              <p className="cf-mono-label text-[11px] font-medium tracking-[0.16em] text-[#FF6B5B]">
                {eyebrowText}
              </p>

              <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.02em] text-[#1A1C23] sm:text-5xl md:text-6xl">
                {headingText}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-[#4A4E62] sm:text-lg">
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

            {/* Helpful Portal Action Bar below Gallery */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-center sm:mt-10">
              <p className="text-xs text-[#4A4E62] sm:text-sm">
                {viewMode === 'colleges'
                  ? 'Hover or tap any campus card, then choose Explore Campus Clubs.'
                  : 'Hover or tap any panel to expand details.'}
              </p>

              <Link
                to={role === 'club' ? '/club' : '/brand'}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-[#F4EDE0] transition-colors hover:bg-[#1E2F54] sm:text-sm"
              >
                <span>
                  {role === 'club'
                    ? 'Open Full Club Portal & Application'
                    : 'Open Full Brand Portal & Inquiry'}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#FF6B5B]" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
