import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  COLLEGE_CITIES,
  COLLEGE_STREAMS,
  normalizeCityName,
  type CollegeCity,
  type CollegeStreamOption,
} from '../../data/colleges'
import { mergeWithCuratedClubs } from '../../data/curatedClubs'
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

function DynamicClubPortfolioCard({
  club,
  index,
}: {
  club: ClubPortfolio
  index: number
}) {
  const cityLabel = (normalizeCityName(club.city) || club.city || '').trim()
  const eventLabel = (club.eventName || '').trim()

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="isolate flex h-full w-full min-w-0 flex-col rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-5"
    >
      <div className="flex min-w-0 flex-1 flex-col">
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
        <div className="mt-auto pt-4">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5">
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#525252]">
              Event / Fest
            </p>
            <p className="cf-wrap-anywhere mt-0.5 font-sf-text text-xs font-semibold text-[#0A0A0A] sm:text-sm">
              {eventLabel || 'Campus Event Partnership'}
            </p>
          </div>
        </div>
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
  const [internalPortfolios, setInternalPortfolios] = useState<ClubPortfolio[]>(
    () => clubfolioService.getCachedPortfolios(),
  )
  const [internalLoaded, setInternalLoaded] = useState<boolean>(false)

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
            />
          ))
        )}
      </div>
    </section>
  )
}
