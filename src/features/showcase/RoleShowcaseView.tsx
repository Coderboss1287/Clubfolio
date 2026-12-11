import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Plus } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/ui/Logo'
import { HoverExpand_001 } from '../../components/ui/skiper-ui/skiper52'
import {
  PARTNER_BRAND_PANELS,
  PARTNER_COLLEGE_PANELS,
  TIED_UP_CLUB_PANELS,
} from '../../data/showcase'
import { COLLEGES } from '../../data/colleges'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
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
      ? (PARTNER_COLLEGE_PANELS.find((c) => c.id === selectedCollegeId) ?? null)
      : null
  const isCollegeSelect = !isClub && !selectedCollege

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : selectedCollege
        ? `${selectedCollege.title} Clubs — ClubFolio`
        : 'Partner Colleges — ClubFolio',
    description: isClub
      ? 'Brands actively sponsoring college events & clubs on ClubFolio.'
      : selectedCollege
        ? `Verified student communities & campus chapters at ${selectedCollege.title}.`
        : 'Select a partner college campus network to explore verified student clubs on ClubFolio.',
    themeColor: isClub ? '#F6F4EF' : '#FAF9F6',
  })

  const activePanels = isClub
    ? PARTNER_BRAND_PANELS
    : isCollegeSelect
      ? PARTNER_COLLEGE_PANELS
      : TIED_UP_CLUB_PANELS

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
          'z-40 border-b px-4 py-3 sm:px-8',
          isCollegeSelect ? 'fixed inset-x-0 top-0' : 'sticky top-0',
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
            'mx-auto max-w-[min(1280px,92vw)] justify-center px-4 py-6 sm:px-6 sm:py-8',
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
                      ? `Campus Network · ${selectedCollege.title}`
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
                    : `Verified student communities & campus chapters at ${selectedCollege?.title ?? ''}${selectedCollege?.location ? ` (${selectedCollege.location})` : ''}`}
                </p>
              </div>

              {/* Skiper52 ExpandOnHover Gallery */}
              <HoverExpand_001
                key={`gallery-${role}-${selectedCollege?.id ?? 'overview'}`}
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
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
