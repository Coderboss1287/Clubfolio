import { motion } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CollegeLogoBadge } from '../../components/showcase/CollegeLogoBadge'
import {
  COLLEGE_CITIES,
  COLLEGE_STREAMS,
  collegeMatchesStream,
  type CollegeCity,
  type CollegeItem,
  type CollegeStreamOption,
} from '../../data/colleges'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'

export interface PartnerCollegesScrollShowcaseProps {
  colleges: CollegeItem[]
  onSelectCollege: (collegeId: string) => void
}

type CityFilterValue = 'all' | CollegeCity

function CollegeShowcaseCard({
  college,
  displayNumber,
  registeredClubCount,
  onSelect,
}: {
  college: CollegeItem
  displayNumber: string
  registeredClubCount: number
  onSelect: (collegeId: string) => void
}) {
  const isDarkText = college.textTone === 'dark'
  const clubBadgeLabel =
    registeredClubCount === 0
      ? '0 REGISTERED CLUBS'
      : registeredClubCount === 1
        ? '1 REGISTERED CLUB'
        : `${registeredClubCount} REGISTERED CLUBS`

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(college.id)}
      style={{ background: college.gradientStyle }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group isolate relative flex h-full w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left select-none sm:p-5',
        isDarkText
          ? 'border-[#141414]/15 text-[#141414]'
          : 'border-white/20 text-[#FFFFFF]',
      )}
    >
      {/* 1. Top Row: White College Logo Pill, Zero-Padded Index & Clubs Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex shrink-0 items-center gap-2">
          <CollegeLogoBadge college={college} />
          <span
            className={cn(
              'cf-tabular-code whitespace-nowrap font-sf-rounded text-xs font-bold tracking-wider',
              isDarkText ? 'text-[#141414]/85' : 'text-white/90',
            )}
          >
            {displayNumber}
          </span>
        </div>

        <span
          className={cn(
            'cf-tabular-code shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-sf-rounded text-[11px] font-bold uppercase leading-snug tracking-[0.06em]',
            isDarkText
              ? 'border-[#141414]/20 bg-white/85 text-[#141414]'
              : 'border-white/30 bg-black/20 text-[#FFFFFF]',
          )}
        >
          {clubBadgeLabel}
        </span>
      </div>

      {/* 2 & 3. City Location Pill + Clean College Name */}
      <div className="mt-4 min-w-0">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold uppercase tracking-[0.08em]',
            isDarkText
              ? 'border-[#141414]/20 bg-white/80 text-[#141414]'
              : 'border-white/30 bg-black/20 text-[#FFFFFF]',
          )}
        >
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{college.location}</span>
        </span>

        <h2
          className={cn(
            'mt-2.5 break-words font-sf-display text-base font-bold leading-snug tracking-[-0.02em] sm:text-lg',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          {college.name}
        </h2>
      </div>

      {/* 4. Compact Bottom CTA Row */}
      <div
        className={cn(
          'mt-4 flex items-center justify-between border-t pt-3 text-sm font-medium',
          isDarkText ? 'border-[#141414]/15' : 'border-white/15',
        )}
      >
        <span
          className={cn(
            'whitespace-nowrap font-sf-rounded',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          Explore Student Clubs →
        </span>
        <span
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 group-hover:translate-x-1',
            isDarkText
              ? 'border-[#141414]/25 bg-white/85 text-[#141414]'
              : 'border-white/35 bg-black/20 text-[#FFFFFF]',
          )}
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </motion.button>
  )
}

function clubMatchesCollege(
  club: { collegeId?: string; collegeSlug: string; collegeName?: string },
  college: CollegeItem,
): boolean {
  const targetId = college.id.trim().toLowerCase()
  const targetName = college.name.trim().toLowerCase()
  const clubId = (club.collegeId || '').trim().toLowerCase()
  const clubSlug = (club.collegeSlug || '').trim().toLowerCase()
  const clubName = (club.collegeName || '').trim().toLowerCase()
  return (
    clubId === targetId ||
    clubSlug === targetId ||
    (Boolean(clubName) && clubName === targetName)
  )
}

export function PartnerCollegesScrollShowcase({
  colleges,
  onSelectCollege,
}: PartnerCollegesScrollShowcaseProps) {
  const [selectedCity, setSelectedCity] = useState<CityFilterValue>('all')
  const [selectedStream, setSelectedStream] =
    useState<CollegeStreamOption>('All Streams')
  const [clubCountsByCollege, setClubCountsByCollege] = useState<
    Record<string, number>
  >(() => {
    const cached = clubfolioService.getCachedPortfolios()
    const counts: Record<string, number> = {}
    for (const college of colleges) {
      counts[college.id] = cached.filter((item) =>
        clubMatchesCollege(item, college),
      ).length
    }
    return counts
  })

  useEffect(() => {
    let active = true
    const syncCounts = () => {
      void clubfolioService.listPortfolios().then((items) => {
        if (!active) return
        const counts: Record<string, number> = {}
        for (const college of colleges) {
          counts[college.id] = items.filter((item) =>
            clubMatchesCollege(item, college),
          ).length
        }
        setClubCountsByCollege(counts)
      })
    }

    syncCounts()
    window.addEventListener('clubfolio:portfolios-updated', syncCounts)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', syncCounts)
    }
  }, [colleges])

  const cityCounts = useMemo<Record<CollegeCity, number>>(
    () => ({
      'Navi Mumbai': colleges.filter((c) => c.city === 'Navi Mumbai').length,
      Mumbai: colleges.filter((c) => c.city === 'Mumbai').length,
      Pune: colleges.filter((c) => c.city === 'Pune').length,
    }),
    [colleges],
  )

  const filteredColleges = useMemo(
    () =>
      colleges.filter((college) => {
        if (selectedCity !== 'all' && college.city !== selectedCity) {
          return false
        }
        return collegeMatchesStream(college, selectedStream)
      }),
    [colleges, selectedCity, selectedStream],
  )

  return (
    <section
      aria-label="Partner Colleges"
      className="mx-auto w-full max-w-7xl px-3 pt-24 pb-12 min-[375px]:px-4 md:px-6 lg:px-8"
    >
      {/* Page Heading */}
      <div className="text-center">
        <p className="cf-mono-label text-xs font-semibold tracking-[0.16em] text-[#1D4ED8]">
          FOR BRANDS &amp; MARKETING TEAMS
        </p>
        <h1 className="mt-1.5 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl">
          Partner Colleges
        </h1>
        <p className="mt-1.5 text-sm text-[#525252] md:text-base">
          Pick a college to see registered student clubs and sponsor their next fest.
        </p>
      </div>

      {/* Mobile & Tablet Filter Dropdowns (< 1024px) */}
      <div className="mt-5 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:hidden">
        <select
          aria-label="Filter campuses by city"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value as CityFilterValue)}
          className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-text text-base text-[#0A0A0A] sm:text-sm"
        >
          <option value="all">All Cities ({colleges.length})</option>
          {COLLEGE_CITIES.filter((city) => cityCounts[city] > 0).map((city) => (
            <option key={city} value={city}>
              {city} ({cityCounts[city]})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter campuses by stream"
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
          aria-label="Filter campuses by city"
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
            All Cities ({colleges.length})
          </button>

          {COLLEGE_CITIES.filter((city) => cityCounts[city] > 0).map((city) => {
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
          aria-label="Filter campuses by stream"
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

      {/* Unified Responsive College Grid (1-col mobile, 2-col tablet, 3-col laptop/desktop) */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4 lg:grid-cols-3 lg:gap-5">
        {filteredColleges.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252] md:col-span-2 lg:col-span-3">
            No partner campuses match the selected city and stream.
          </div>
        ) : (
          filteredColleges.map((college, idx) => (
            <CollegeShowcaseCard
              key={college.id}
              college={college}
              displayNumber={`# ${String(idx + 1).padStart(2, '0')}`}
              registeredClubCount={clubCountsByCollege[college.id] ?? 0}
              onSelect={onSelectCollege}
            />
          ))
        )}
      </div>
    </section>
  )
}
