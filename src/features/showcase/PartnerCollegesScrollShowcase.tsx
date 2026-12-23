import { motion } from 'framer-motion'
import { ArrowRight, MapPin, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  COLLEGE_CITIES,
  COLLEGE_STREAMS,
  normalizeCityName,
  type CollegeCity,
  type CollegeStreamOption,
} from '../../data/colleges'
import { mergeWithCuratedClubs } from '../../data/curatedClubs'
import { SearchInput } from '../../components/SearchInput'
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'

export interface PartnerCollegesScrollShowcaseProps {
  portfolios?: ClubPortfolio[]
  hasLoaded?: boolean
  campusFilterSlug?: string | null
  onClearCampusFilter?: () => void
}

type CityFilterValue = 'all' | CollegeCity

function ClubLogoSquare({
  clubName,
  logoUrl,
}: {
  clubName: string
  logoUrl?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  if (!logoUrl || failedSrc === logoUrl) return null

  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-1 sm:h-14 sm:w-14">
      <img
        src={logoUrl}
        alt={`${clubName} logo`}
        width={56}
        height={56}
        decoding="async"
        onError={() => setFailedSrc(logoUrl)}
        className="h-full w-full object-contain"
      />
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

  const eventTitle = (club.eventName || '').trim()
  const eventDescription = (club.eventDescription || '').trim()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6"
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
        className="isolate flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] shadow-xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E5E5] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <ClubLogoSquare clubName={club.clubName} logoUrl={club.logoUrl} />
            <div className="min-w-0">
              <h2
                id="event-details-modal-title"
                className="cf-wrap-anywhere font-sf-display text-lg font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] sm:text-xl"
              >
                {club.collegeName}
              </h2>
              <p className="cf-wrap-anywhere mt-0.5 font-sf-rounded text-sm font-semibold text-[#1D4ED8]">
                {club.clubName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3">
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#525252]">
              Event / Fest Name
            </p>
            <p className="cf-wrap-anywhere mt-1 font-sf-display text-base font-bold text-[#0A0A0A]">
              {eventTitle || 'Upcoming Campus Event'}
            </p>
          </div>

          <div>
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#525252]">
              Event Description
            </p>
            <p
              className={cn(
                'cf-wrap-anywhere mt-1.5 whitespace-pre-line font-sf-text text-sm leading-relaxed',
                eventDescription ? 'text-[#0A0A0A]' : 'text-[#737373]',
              )}
            >
              {eventDescription || 'Event description will be updated soon.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-[#E5E5E5] px-4 py-3 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] sm:w-auto"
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
  const eventLabel = (club.eventName || '').trim()

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="isolate flex h-full w-full min-w-0 flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-5"
    >
      <div className="min-w-0">
        {/* 1. City Pill + Stream Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {cityLabel && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{cityLabel.toUpperCase()}</span>
              </span>
            )}
            {club.stream && (
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold text-[#525252]">
                {club.stream}
              </span>
            )}
          </div>
          <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#525252]">
            # {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* 2. College + Club Header with Optional Logo */}
        <div className="mt-3.5 flex items-start gap-3">
          <ClubLogoSquare clubName={club.clubName} logoUrl={club.logoUrl} />
          <div className="min-w-0 flex-1">
            <h2 className="cf-wrap-anywhere font-sf-display text-lg font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A]">
              {club.collegeName}
            </h2>
            <p className="cf-wrap-anywhere mt-1 font-sf-rounded text-sm font-semibold text-[#1D4ED8]">
              {club.clubName}
            </p>
            {club.domainTag && (
              <span className="mt-1.5 inline-block rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold text-[#404040]">
                {club.domainTag}
              </span>
            )}
          </div>
        </div>

        {/* 3. Event / Fest Name */}
        <div className="mt-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5">
          <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#525252]">
            Event / Fest
          </p>
          <p className="cf-wrap-anywhere mt-0.5 font-sf-text text-xs font-semibold text-[#0A0A0A] sm:text-sm">
            {eventLabel || 'Campus Event Partnership'}
          </p>
        </div>
      </div>

      {/* 4. Compact View Event Details Button */}
      <div className="mt-4 border-t border-[#E5E5E5] pt-3.5">
        <button
          type="button"
          onClick={() => onViewDetails(club)}
          className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl bg-[#0A0A0A] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] sm:text-sm"
        >
          <span>View Event Details →</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  )
}

export function PartnerCollegesScrollShowcase({
  portfolios: externalPortfolios,
  hasLoaded: externalLoaded,
  campusFilterSlug = null,
  onClearCampusFilter,
}: PartnerCollegesScrollShowcaseProps) {
  const [selectedCity, setSelectedCity] = useState<CityFilterValue>('all')
  const [selectedStream, setSelectedStream] =
    useState<CollegeStreamOption>('All Streams')
  const [searchQuery, setSearchQuery] = useState('')
  const [internalPortfolios, setInternalPortfolios] = useState<ClubPortfolio[]>(
    () => clubfolioService.getCachedPortfolios(),
  )
  const [internalLoaded, setInternalLoaded] = useState<boolean>(false)
  const [inspectedClub, setInspectedClub] = useState<ClubPortfolio | null>(null)

  const usesExternal = externalPortfolios !== undefined

  useEffect(() => {
    if (usesExternal) return
    let active = true
    const sync = () => {
      void clubfolioService.listPortfolios().then((items) => {
        if (!active) return
        setInternalPortfolios(items)
        setInternalLoaded(true)
      })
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
  }, [usesExternal])

  const allPortfolios = usesExternal ? externalPortfolios : internalPortfolios
  const mergedPortfolios = useMemo(
    () => mergeWithCuratedClubs(allPortfolios),
    [allPortfolios],
  )
  const isLoaded = usesExternal ? Boolean(externalLoaded) : internalLoaded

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

  const cityCounts = useMemo<Record<CollegeCity, number>>(
    () => ({
      Mumbai: scopedPortfolios.filter(
        (c) => normalizeCityName(c.city) === 'Mumbai',
      ).length,
      'Navi Mumbai': scopedPortfolios.filter(
        (c) => normalizeCityName(c.city) === 'Navi Mumbai',
      ).length,
    }),
    [scopedPortfolios],
  )

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const hasActiveFilters =
    Boolean(normalizedQuery) ||
    selectedCity !== 'all' ||
    selectedStream !== 'All Streams'

  const filteredPortfolios = useMemo(
    () =>
      scopedPortfolios.filter((club) => {
        if (
          selectedCity !== 'all' &&
          normalizeCityName(club.city) !== selectedCity
        ) {
          return false
        }
        if (
          selectedStream !== 'All Streams' &&
          (club.stream || '').trim().toLowerCase() !==
            selectedStream.toLowerCase()
        ) {
          return false
        }
        if (normalizedQuery) {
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
          if (!searchable.includes(normalizedQuery)) return false
        }
        return true
      }),
    [scopedPortfolios, selectedCity, selectedStream, normalizedQuery],
  )

  const resetSearchAndFilters = () => {
    setSearchQuery('')
    setSelectedCity('all')
    setSelectedStream('All Streams')
  }

  return (
    <section
      aria-label="Registered Colleges and Student Clubs"
      className="mx-auto w-full max-w-[1400px] px-4 pt-24 pb-12 sm:px-6 lg:px-8"
    >
      {/* Page Heading */}
      <div className="text-center">
        <p className="cf-mono-label text-xs font-semibold tracking-[0.16em] text-[#1D4ED8]">
          FOR BRANDS &amp; MARKETING TEAMS
        </p>
        <h1 className="mt-1.5 font-sf-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A]">
          Registered Colleges &amp; Student Clubs
        </h1>
        <p className="mt-1.5 text-sm text-[#525252] md:text-base">
          Browse submitted student clubs across Mumbai &amp; Navi Mumbai and view their event portfolios.
        </p>
      </div>

      {campusFilterSlug && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#1D4ED8]">
            Filtered campus:{' '}
            {scopedPortfolios[0]?.collegeName ||
              campusFilterSlug.replace(/-/g, ' ')}
          </span>
          {onClearCampusFilter && (
            <button
              type="button"
              onClick={onClearCampusFilter}
              className="cursor-pointer font-sf-rounded text-xs font-semibold text-[#0A0A0A] underline hover:text-[#1D4ED8]"
            >
              Show all colleges
            </button>
          )}
        </div>
      )}

      {/* Search Bar (above filter pills) */}
      <div className="mx-auto mt-5 flex max-w-2xl flex-col items-center gap-2">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search colleges, clubs, events, or cities..."
          ariaLabel="Search colleges, clubs, events, or cities"
          className="w-full max-w-md"
        />
        {hasActiveFilters && scopedPortfolios.length > 0 && (
          <p
            role="status"
            aria-live="polite"
            className="cf-tabular-code font-sf-rounded text-xs font-medium text-[#525252]"
          >
            Showing {filteredPortfolios.length} of {scopedPortfolios.length}{' '}
            {scopedPortfolios.length === 1 ? 'club' : 'clubs'}
          </p>
        )}
      </div>

      {/* Mobile Filter Pills (< 768px): clean single-row horizontal scroll strips with fade cue */}
      <div className="mt-3 space-y-2 md:hidden">
        <div
          role="tablist"
          aria-label="Filter clubs by city"
          className="cf-no-scrollbar cf-filter-scroll-mask flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 pr-6 snap-x"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCity === 'all'}
            onClick={() => setSelectedCity('all')}
            className={cn(
              'cf-tabular-code min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
              selectedCity === 'all'
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF]'
                : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252]',
            )}
          >
            All Cities ({scopedPortfolios.length})
          </button>
          {COLLEGE_CITIES.map((city) => {
            const active = selectedCity === city
            return (
              <button
                key={city}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCity(city)}
                className={cn(
                  'cf-tabular-code min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
                  active
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252]',
                )}
              >
                {city} ({cityCounts[city]})
              </button>
            )
          })}
        </div>

        <div
          role="tablist"
          aria-label="Filter clubs by stream"
          className="cf-no-scrollbar cf-filter-scroll-mask flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 pr-6 snap-x"
        >
          {COLLEGE_STREAMS.map((stream) => {
            const active = selectedStream === stream
            return (
              <button
                key={stream}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedStream(stream)}
                className={cn(
                  'min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
                  active
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]',
                )}
              >
                {stream}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tablet & Desktop Horizontal Filter Pills (>= 768px) */}
      <div className="mt-3.5 hidden flex-col items-center gap-2.5 md:flex">
        <div
          role="tablist"
          aria-label="Filter clubs by city"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCity === 'all'}
            onClick={() => setSelectedCity('all')}
            className={cn(
              'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
              selectedCity === 'all'
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
            )}
          >
            All Cities ({scopedPortfolios.length})
          </button>

          {COLLEGE_CITIES.map((city) => {
            const active = selectedCity === city
            return (
              <button
                key={city}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCity(city)}
                className={cn(
                  'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
                  active
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                    : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
                )}
              >
                {city} ({cityCounts[city]})
              </button>
            )
          })}
        </div>

        <div
          role="tablist"
          aria-label="Filter clubs by stream"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {COLLEGE_STREAMS.map((stream) => {
            const active = selectedStream === stream
            return (
              <button
                key={stream}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedStream(stream)}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1 font-sf-rounded text-xs font-semibold transition-colors duration-150',
                  active
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]',
                )}
              >
                {stream}
              </button>
            )
          })}
        </div>
      </div>

      {/* Dynamic Submitted Colleges & Clubs 3-Column Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {!isLoaded && mergedPortfolios.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252] sm:col-span-2 lg:col-span-3">
            Loading submitted college club portfolios...
          </div>
        ) : scopedPortfolios.length === 0 ? (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center sm:col-span-2 sm:p-10 lg:col-span-3">
            <p className="font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
              No college clubs listed yet in Mumbai &amp; Navi Mumbai. Once a
              student club submits their portfolio, their college, club, and
              event will appear here.
            </p>
          </div>
        ) : filteredPortfolios.length === 0 ? (
          <div className="mx-auto w-full max-w-lg rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center sm:col-span-2 lg:col-span-3">
            <p className="font-sf-display text-base font-bold text-[#0A0A0A]">
              No matching clubs or events found
            </p>
            <p className="mt-1.5 font-sf-text text-xs leading-relaxed text-[#525252] sm:text-sm">
              Try a different keyword or clear your active filters to browse all registered clubs.
            </p>
            <button
              type="button"
              onClick={resetSearchAndFilters}
              className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              Reset search &amp; filters
            </button>
          </div>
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
