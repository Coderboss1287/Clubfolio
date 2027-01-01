import { AlertCircle, ArrowRight, GraduationCap, MapPin, SearchX, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EmptyState } from '../../components/EmptyState'
import { SearchInput } from '../../components/SearchInput'
import { ClubEventFeedSkeleton } from '../../components/Skeletons'
import { normalizeCityName } from '../../data/colleges'
import { mergeWithCuratedClubs } from '../../data/curatedClubs'
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'

export interface PartnerCollegesScrollShowcaseProps {
  portfolios?: ClubPortfolio[]
  hasLoaded?: boolean
  loadError?: string | null
  onRetry?: () => void
  campusFilterSlug?: string | null
  onClearCampusFilter?: () => void
}

function getClubInitials(clubName: string): string {
  const words = clubName
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] ?? 'CF').slice(0, 2).toUpperCase()
}

function getPublicTags(club: ClubPortfolio): string[] {
  const raw = [club.stream?.trim(), club.domainTag?.trim()].filter(
    (item): item is string => Boolean(item),
  )
  const seen = new Set<string>()
  const unique: string[] = []
  for (const tag of raw) {
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(tag)
  }
  return unique
}

function ClubLogoSquare({
  clubName,
  logoUrl,
  size = 'card',
  lazy = false,
}: {
  clubName: string
  logoUrl?: string
  size?: 'card' | 'modal'
  lazy?: boolean
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(logoUrl) && failedSrc !== logoUrl

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/15',
        size === 'card'
          ? 'h-12 w-12 sm:h-[68px] sm:w-[68px] lg:h-[76px] lg:w-[76px]'
          : 'h-12 w-12 sm:h-14 sm:w-14',
      )}
    >
      {showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${clubName} logo`}
          width={72}
          height={72}
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
          onError={() => setFailedSrc(logoUrl)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-sf-display text-xs font-bold tracking-tight text-gray-800 sm:text-sm"
        >
          {getClubInitials(clubName)}
        </span>
      )}
    </span>
  )
}

function EventDetailsModal({
  club,
  onClose,
}: {
  club: ClubPortfolio
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(true, onClose, dialogRef)

  const cityLabel = (normalizeCityName(club.city) || club.city || '').trim()
  const eventTitle = (club.eventName || '').trim() || 'Upcoming Campus Event'
  const eventDescription = (club.eventDescription || '').trim()
  const tags = getPublicTags(club)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 dark:bg-black/70 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-details-modal-title"
        tabIndex={-1}
        className="isolate flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white text-gray-900 shadow-xl transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#141B26] dark:text-[#F8FAFC] md:max-w-xl lg:max-w-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-gray-100 px-4 py-3.5 dark:border-white/[0.08] sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <ClubLogoSquare
              clubName={club.clubName}
              logoUrl={club.logoUrl}
              size="modal"
            />
            <div className="min-w-0">
              <h2
                id="event-details-modal-title"
                className="break-words font-sf-display text-base font-semibold leading-snug tracking-[-0.02em] text-gray-900 dark:text-[#F8FAFC] sm:text-lg"
              >
                {eventTitle}
              </h2>
              <p className="mt-1 break-words text-sm text-gray-600 dark:text-[#94A3B8]">
                {club.clubName} · {club.collegeName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-gray-900 hover:text-gray-900 dark:border-white/10 dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {(cityLabel || tags.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {cityLabel && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{cityLabel}</span>
                </span>
              )}
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-white/[0.06] dark:text-[#E2E8F0]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div>
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-[#64748B]">
              Event Description
            </p>
            <p
              className={cn(
                'mt-1.5 whitespace-pre-line break-words font-sf-text text-sm leading-relaxed',
                eventDescription
                  ? 'text-gray-800 dark:text-[#E2E8F0]'
                  : 'text-gray-500 dark:text-[#64748B]',
              )}
            >
              {eventDescription || 'Event description will be updated soon.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-gray-100 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-white/[0.08] sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-gray-200 bg-white px-5 py-2 font-sf-rounded text-xs font-semibold text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900 dark:border-white/10 dark:bg-[#0D121B] dark:text-[#E2E8F0] dark:hover:border-white/30 dark:hover:text-[#F8FAFC] sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function DynamicClubPortfolioCard({
  club,
  index,
  onViewDetails,
}: {
  club: ClubPortfolio
  index: number
  onViewDetails: (club: ClubPortfolio) => void
}) {
  const cityLabel = (normalizeCityName(club.city) || club.city || '').trim()
  const eventLabel = (club.eventName || '').trim() || 'Upcoming Campus Event'
  const eventDescription = (club.eventDescription || '').trim()
  const allTags = getPublicTags(club)
  const visibleTags = allTags.slice(0, 3)
  const extraTagCount = Math.max(0, allTags.length - visibleTags.length)

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`View event details for ${eventLabel} by ${club.clubName}`}
      onClick={() => onViewDetails(club)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onViewDetails(club)
        }
      }}
      className="group isolate min-w-0 cursor-pointer rounded-2xl border border-gray-200/80 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 dark:border-white/[0.08] dark:bg-[#141B26] dark:hover:border-[#3B82F6]/40 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17] sm:p-5"
    >
      {/* Top Row: Left Event Info + Right Square Logo */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-sf-display text-base font-semibold leading-snug tracking-[-0.015em] text-gray-900 dark:text-[#F8FAFC] sm:text-lg">
            {eventLabel}
          </h2>

          <p className="mt-1 break-words font-sf-text text-sm text-gray-600 dark:text-[#94A3B8]">
            {club.clubName} · {club.collegeName}
          </p>

          {cityLabel && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-[#94A3B8] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-500 dark:text-[#64748B]" aria-hidden="true" />
                <span>{cityLabel}</span>
              </span>
            </div>
          )}

          {visibleTags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-white/[0.06] dark:text-[#E2E8F0]"
                >
                  {tag}
                </span>
              ))}
              {extraTagCount > 0 && (
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-white/[0.06] dark:text-[#94A3B8]">
                  +{extraTagCount}
                </span>
              )}
            </div>
          )}

          {eventDescription && (
            <p className="mt-2.5 line-clamp-2 break-words font-sf-text text-xs leading-relaxed text-gray-500 dark:text-[#94A3B8] sm:text-sm">
              {eventDescription}
            </p>
          )}
        </div>

        <ClubLogoSquare
          clubName={club.clubName}
          logoUrl={club.logoUrl}
          size="card"
          lazy={index >= 6}
        />
      </div>

      {/* Bottom Footer Bar: Minimal Real Index + View Event Details */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-gray-100 pt-3 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <span className="cf-tabular-code font-sf-rounded text-xs font-medium text-gray-500 dark:text-[#64748B]">
          # {String(index + 1).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onViewDetails(club)
          }}
          className="inline-flex min-h-[42px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0A0A0A] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] group-hover:bg-[#1D4ED8] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:group-hover:bg-[#3B82F6] sm:min-h-[38px] sm:w-auto"
        >
          <span>View Event Details</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

export function PartnerCollegesScrollShowcase({
  portfolios: externalPortfolios,
  hasLoaded: externalLoaded,
  loadError: externalError = null,
  onRetry: externalRetry,
  campusFilterSlug = null,
  onClearCampusFilter,
}: PartnerCollegesScrollShowcaseProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [internalPortfolios, setInternalPortfolios] = useState<ClubPortfolio[]>(
    () => clubfolioService.getCachedPortfolios(),
  )
  const [internalLoaded, setInternalLoaded] = useState<boolean>(false)
  const [internalError, setInternalError] = useState<string | null>(null)
  const [inspectedClub, setInspectedClub] = useState<ClubPortfolio | null>(null)

  const usesExternal = externalPortfolios !== undefined

  const loadInternalPortfolios = useCallback(async (isActive?: () => boolean) => {
    try {
      const items = await clubfolioService.listPortfolios(undefined, {
        throwOnError: true,
      })
      if (isActive && !isActive()) return
      setInternalPortfolios(items)
      setInternalError(null)
    } catch {
      if (isActive && !isActive()) return
      setInternalError("Couldn't refresh live club listings. Check your connection and try again.")
    } finally {
      if (!isActive || isActive()) {
        setInternalLoaded(true)
      }
    }
  }, [])

  useEffect(() => {
    if (usesExternal) return
    let active = true
    const sync = () => {
      void loadInternalPortfolios(() => active)
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        sync()
      }
    }

    sync()
    window.addEventListener('clubfolio:portfolios-updated', sync)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', sync)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [usesExternal, loadInternalPortfolios])

  const allPortfolios = usesExternal ? externalPortfolios : internalPortfolios
  const mergedPortfolios = useMemo(
    () => mergeWithCuratedClubs(allPortfolios),
    [allPortfolios],
  )
  const isLoaded = usesExternal ? Boolean(externalLoaded) : internalLoaded
  const activeError = usesExternal ? externalError : internalError
  const handleRetry = usesExternal
    ? externalRetry
    : () => void loadInternalPortfolios()

  const scopedPortfolios = useMemo(() => {
    if (!campusFilterSlug) return mergedPortfolios
    const target = campusFilterSlug.trim().toLowerCase()
    return mergedPortfolios.filter((club) => {
      const id = (club.collegeId || '').trim().toLowerCase()
      const slug = (club.collegeSlug || '').trim().toLowerCase()
      const name = (club.collegeName || '').trim().toLowerCase()
      return id === target || slug === target || name === target
    })
  }, [mergedPortfolios, campusFilterSlug])

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredPortfolios = useMemo(() => {
    if (!normalizedQuery) return scopedPortfolios
    return scopedPortfolios.filter((club) => {
      const searchable = [
        club.collegeName,
        club.clubName,
        club.city,
        club.stream,
        club.domainTag ?? '',
        club.eventName,
        club.eventDescription ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return searchable.includes(normalizedQuery)
    })
  }, [scopedPortfolios, normalizedQuery])

  return (
    <section
      aria-label="Registered Colleges and Student Clubs"
      className="mx-auto w-full max-w-4xl"
    >
      {/* Page Heading */}
      <div className="border-b border-gray-200/80 pb-5 text-left dark:border-white/[0.08]">
        <p className="cf-mono-label text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] dark:text-[#3B82F6]">
          FOR BRANDS &amp; MARKETING TEAMS
        </p>
        <h1 className="mt-1.5 font-sf-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC]">
          Registered Colleges &amp; Student Clubs
        </h1>
        <p className="mt-1.5 text-sm text-[#525252] dark:text-[#94A3B8] md:text-base">
          Browse submitted student clubs across Mumbai &amp; Navi Mumbai and view their event portfolios.
        </p>
      </div>

      {campusFilterSlug && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
            Filtered campus:{' '}
            {scopedPortfolios[0]?.collegeName ||
              campusFilterSlug.replace(/-/g, ' ')}
          </span>
          {onClearCampusFilter && (
            <button
              type="button"
              onClick={onClearCampusFilter}
              className="cursor-pointer font-sf-rounded text-xs font-semibold text-[#0A0A0A] underline hover:text-[#1D4ED8] dark:text-[#F8FAFC] dark:hover:text-[#3B82F6]"
            >
              Show all colleges
            </button>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="mx-auto mt-6 flex max-w-4xl flex-col gap-2">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search colleges, clubs, events, or cities..."
          ariaLabel="Search colleges, clubs, events, or cities"
        />
        {normalizedQuery && scopedPortfolios.length > 0 && (
          <p
            role="status"
            aria-live="polite"
            className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-medium text-gray-500 dark:text-[#94A3B8]"
          >
            Showing {filteredPortfolios.length} of {scopedPortfolios.length}{' '}
            {scopedPortfolios.length === 1 ? 'club' : 'clubs'}
          </p>
        )}
      </div>

      {/* Stacked Horizontal Event Card Feed */}
      <div className="mx-auto mt-5 flex max-w-4xl flex-col gap-4">
        {activeError && scopedPortfolios.length > 0 && (
          <EmptyState
            tone="error"
            compact
            icon={<AlertCircle className="h-4 w-4" />}
            title="Couldn't load live clubs"
            description={activeError}
            action={
              handleRetry ? { label: 'Retry', onClick: handleRetry } : undefined
            }
          />
        )}
        {!isLoaded && mergedPortfolios.length === 0 ? (
          <ClubEventFeedSkeleton count={6} />
        ) : activeError && mergedPortfolios.length === 0 ? (
          <EmptyState
            tone="error"
            icon={<AlertCircle className="h-5 w-5" />}
            title="Couldn't load registered clubs"
            description={activeError}
            action={
              handleRetry ? { label: 'Retry', onClick: handleRetry } : undefined
            }
          />
        ) : scopedPortfolios.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-5 w-5" />}
            title={
              campusFilterSlug
                ? 'No clubs listed for this campus yet'
                : 'No college clubs listed yet'
            }
            description={
              campusFilterSlug
                ? 'Browse all registered Mumbai & Navi Mumbai colleges to discover student clubs.'
                : 'Once a student club submits their portfolio, their college, club, and event will appear here.'
            }
            action={
              campusFilterSlug && onClearCampusFilter
                ? { label: 'Show all colleges', onClick: onClearCampusFilter }
                : undefined
            }
          />
        ) : filteredPortfolios.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No matching clubs or events found"
            description={`No clubs matched "${searchQuery.trim()}". Try another keyword or reset your search.`}
            action={{
              label: 'Reset search',
              onClick: () => setSearchQuery(''),
            }}
          />
        ) : (
          filteredPortfolios.map((club, idx) => (
            <DynamicClubPortfolioCard
              key={club.id}
              club={club}
              index={idx}
              onViewDetails={(selected) => setInspectedClub(selected)}
            />
          ))
        )}
      </div>

      {inspectedClub && (
        <EventDetailsModal
          club={inspectedClub}
          onClose={() => setInspectedClub(null)}
        />
      )}
    </section>
  )
}
