import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  COLLEGE_CITIES,
  COLLEGE_STREAMS,
  normalizeCityName,
  type CollegeCity,
  type CollegeStreamOption,
} from '../../data/colleges'
import { mergeWithCuratedClubs } from '../../data/curatedClubs'
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap'
import { cn } from '../../lib/cn'
import { toSafeExternalUrl } from '../../lib/url'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'
import { formatMiddleTruncate } from '../../utils/formatMiddleTruncate'

export interface PartnerCollegesScrollShowcaseProps {
  portfolios?: ClubPortfolio[]
  hasLoaded?: boolean
  campusFilterSlug?: string | null
  onClearCampusFilter?: () => void
  onConnectClub?: (club: ClubPortfolio) => void
}

type CityFilterValue = 'all' | CollegeCity

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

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

function ClubDetailsModal({
  club,
  onClose,
  onApplyToSponsor,
}: {
  club: ClubPortfolio
  onClose: () => void
  onApplyToSponsor?: (club: ClubPortfolio) => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(true, onClose, dialogRef)

  const cityLabel = (normalizeCityName(club.city) || club.city || '').trim()
  const eventTitle = (club.eventName || club.eventTitle || '').trim()
  const footfall = Number(club.footfall ?? club.expectedFootfall ?? 0)
  const brochureUrl = toSafeExternalUrl(club.brochureUrl || club.deckUrl)
  const tiers = Array.isArray(club.sponsorshipTiers) ? club.sponsorshipTiers : []

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-2 min-[375px]:p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="club-details-modal-title"
        tabIndex={-1}
        className="isolate max-h-[90dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-[#0A0A0A] min-[375px]:w-[calc(100%-1.5rem)] min-[375px]:p-5 sm:max-w-lg md:max-w-2xl md:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {cityLabel && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{cityLabel.toUpperCase()}</span>
                </span>
              )}
              {club.stream && (
                <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold text-[#404040]">
                  {club.stream}
                </span>
              )}
              {club.domainTag && (
                <span className="rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold text-[#525252]">
                  {club.domainTag}
                </span>
              )}
            </div>

            <h2
              id="club-details-modal-title"
              className="cf-wrap-anywhere mt-2.5 font-sf-display text-xl font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] sm:text-2xl"
            >
              {club.collegeName}
            </h2>
            <div className="mt-2 flex items-center gap-3">
              <ClubLogoSquare clubName={club.clubName} logoUrl={club.logoUrl} />
              <p className="cf-wrap-anywhere font-sf-rounded text-sm font-semibold text-[#1D4ED8]">
                {club.clubName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                Event / Fest Name
              </p>
              <p className="cf-wrap-anywhere mt-1 font-sf-display text-base font-bold text-[#0A0A0A]">
                {eventTitle || 'Upcoming Campus Event'}
              </p>
              {club.eventSchedule && (
                <p className="cf-tabular-code mt-1 flex items-center gap-1.5 text-xs text-[#525252]">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{club.eventSchedule}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                Expected Footfall &amp; Audience
              </p>
              <p className="cf-tabular-code mt-1 flex items-center gap-1.5 font-sf-rounded text-base font-bold text-[#0A0A0A]">
                <Users className="h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                <span>
                  {footfall > 0
                    ? `${footfall.toLocaleString('en-IN')} Students`
                    : 'Campus Audience'}
                </span>
              </p>
              {club.targetAudience && (
                <p className="cf-wrap-anywhere mt-1 text-xs text-[#525252]">
                  {club.targetAudience}
                </p>
              )}
            </div>
          </div>

          {club.description && (
            <div>
              <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                Event Overview
              </p>
              <p className="cf-wrap-anywhere mt-1.5 font-sf-text text-sm leading-relaxed text-[#0A0A0A]">
                {club.description}
              </p>
            </div>
          )}

          {(tiers.length > 0 || club.deliverables) && (
            <div>
              <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                {tiers.length > 0
                  ? 'Sponsorship Tiers & Deliverables'
                  : 'Collaboration & Sponsorship Opportunities'}
              </p>
              {tiers.length > 0 ? (
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {tiers.map((tier, idx) => (
                    <div
                      key={`${club.id}-tier-${idx}`}
                      className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-sf-display text-sm font-bold text-[#0A0A0A]">
                          {tier.tierName}
                        </span>
                        {Number(tier.amountInr ?? 0) > 0 && (
                          <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#1D4ED8]">
                            {formatInr(Number(tier.amountInr))}
                          </span>
                        )}
                      </div>
                      <p className="cf-wrap-anywhere mt-1.5 font-sf-text text-xs leading-relaxed text-[#525252]">
                        {tier.deliverables}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="cf-wrap-anywhere mt-1.5 font-sf-text text-sm leading-relaxed text-[#0A0A0A]">
                  {club.deliverables}
                </p>
              )}
            </div>
          )}

          {(club.pastTrackRecord || brochureUrl) && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E5E5] pt-4 sm:grid-cols-2">
              {club.pastTrackRecord && (
                <div className="min-w-0">
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                    Past Sponsors / Track Record
                  </p>
                  <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#0A0A0A]">
                    {club.pastTrackRecord}
                  </p>
                </div>
              )}

              {brochureUrl && (
                <div className="min-w-0">
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                    Brochure / Deck
                  </p>
                  <a
                    href={brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={brochureUrl}
                    className="mt-1 inline-flex max-w-full items-center gap-1.5 font-sf-rounded text-xs font-bold text-[#1D4ED8] hover:underline"
                  >
                    <span className="truncate">
                      {formatMiddleTruncate(brochureUrl, 34)}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] pt-4 min-[375px]:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] hover:text-[#0A0A0A] min-[375px]:w-auto"
          >
            Close
          </button>
          {onApplyToSponsor && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onApplyToSponsor(club)
              }}
              className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] min-[375px]:w-auto sm:text-sm"
            >
              <span>Connect / Apply to Sponsor</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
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
  const eventLabel = (club.eventName || club.eventTitle || '').trim()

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

        {/* 2. College + Club Header with Optional Transparent SVG Logo */}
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

        {/* 4. Event / Fest Name */}
        <div className="mt-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2.5">
          <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#525252]">
            Event / Fest
          </p>
          <p className="cf-wrap-anywhere mt-0.5 font-sf-text text-xs font-semibold text-[#0A0A0A] sm:text-sm">
            {eventLabel || 'Campus Event Partnership'}
          </p>
        </div>
      </div>

      {/* 5. Bottom View Club & Event Details Action */}
      <div className="mt-4 border-t border-[#E5E5E5] pt-3.5">
        <button
          type="button"
          onClick={() => onViewDetails(club)}
          className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl bg-[#0A0A0A] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] sm:text-sm"
        >
          <span>View Club &amp; Event Details →</span>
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
  onConnectClub,
}: PartnerCollegesScrollShowcaseProps) {
  const [selectedCity, setSelectedCity] = useState<CityFilterValue>('all')
  const [selectedStream, setSelectedStream] =
    useState<CollegeStreamOption>('All Streams')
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
        return true
      }),
    [scopedPortfolios, selectedCity, selectedStream],
  )

  return (
    <section
      aria-label="Registered Colleges and Student Clubs"
      className="mx-auto w-full max-w-7xl px-3 pt-24 pb-12 min-[375px]:px-4 md:px-6 lg:px-8"
    >
      {/* Page Heading */}
      <div className="text-center">
        <p className="cf-mono-label text-xs font-semibold tracking-[0.16em] text-[#1D4ED8]">
          FOR BRANDS &amp; MARKETING TEAMS
        </p>
        <h1 className="mt-1.5 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl">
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

      {/* Mobile & Tablet Filter Dropdowns (< 1024px) */}
      <div className="mt-5 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:hidden">
        <select
          aria-label="Filter clubs by city"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value as CityFilterValue)}
          className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-text text-base text-[#0A0A0A] sm:text-sm"
        >
          <option value="all">All Cities ({scopedPortfolios.length})</option>
          {COLLEGE_CITIES.map((city) => (
            <option key={city} value={city}>
              {city} ({cityCounts[city]})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter clubs by stream"
          value={selectedStream}
          onChange={(e) =>
            setSelectedStream(e.target.value as CollegeStreamOption)
          }
          className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-text text-base text-[#0A0A0A] sm:text-sm"
        >
          {COLLEGE_STREAMS.map((stream) => (
            <option key={stream} value={stream}>
              {stream}
            </option>
          ))}
        </select>
      </div>

      {/* Laptop & Desktop Horizontal Filter Pills (>= 1024px) */}
      <div className="mt-5 hidden flex-col items-center gap-2.5 lg:flex">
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
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {!isLoaded && mergedPortfolios.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252] md:col-span-2 lg:col-span-3">
            Loading submitted college club portfolios...
          </div>
        ) : scopedPortfolios.length === 0 ? (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center md:col-span-2 lg:col-span-3 sm:p-10">
            <p className="font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
              No college clubs listed yet in Mumbai &amp; Navi Mumbai. Once a
              student club submits their portfolio, their college, club, and
              event will appear here.
            </p>
          </div>
        ) : filteredPortfolios.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252] md:col-span-2 lg:col-span-3">
            No submitted clubs match the selected city and stream.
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
        <ClubDetailsModal
          club={inspectedClub}
          onClose={() => setInspectedClub(null)}
          onApplyToSponsor={onConnectClub}
        />
      )}
    </section>
  )
}
