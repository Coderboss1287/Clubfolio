import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react'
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

interface StagePairSpec {
  label: string
  items: CollegeItem[]
}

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
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group isolate relative flex h-full min-h-[210px] w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left select-none sm:p-6 lg:min-h-[340px]',
        isDarkText
          ? 'border-[#141414]/15 text-[#141414]'
          : 'border-white/20 text-[#FFFFFF]',
      )}
    >
      {/* Top Row: Official College Logo Badge, Index & Reach */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex shrink-0 items-center gap-2.5">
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
            'cf-tabular-code shrink-0 rounded-full border px-3 py-1 font-sf-rounded text-xs font-bold uppercase leading-snug tracking-[0.08em]',
            isDarkText
              ? 'border-[#141414]/20 bg-white/85 text-[#141414]'
              : 'border-white/30 bg-black/20 text-[#FFFFFF]',
          )}
        >
          {clubBadgeLabel}
        </span>
      </div>

      {/* Middle Row: Location, Category, Bold College Name, Description */}
      <div className="my-2.5 min-w-0 sm:my-3">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sf-rounded text-xs font-semibold uppercase tracking-[0.08em]',
              isDarkText
                ? 'border-[#141414]/20 bg-white/80 text-[#141414]'
                : 'border-white/30 bg-black/20 text-[#FFFFFF]',
            )}
          >
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{college.location}</span>
          </span>
          <span
            className={cn(
              'font-sf-rounded text-xs uppercase tracking-[0.08em]',
              isDarkText
                ? 'font-bold text-[#141414]/85'
                : 'font-semibold text-white/90',
            )}
          >
            {college.category}
          </span>
        </div>

        <h2
          className={cn(
            'break-words font-sf-display text-lg font-bold leading-tight tracking-[-0.025em] min-[375px]:text-xl lg:text-2xl',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          {college.name}
        </h2>

        <p
          className={cn(
            'mt-1.5 max-w-md text-xs leading-relaxed sm:text-sm',
            isDarkText ? 'text-[#141414]/85' : 'text-white/90',
          )}
        >
          {college.description}
        </p>
      </div>

      {/* Bottom Action Row */}
      <div
        className={cn(
          'flex min-h-[44px] items-center justify-between border-t pt-3',
          isDarkText ? 'border-[#141414]/15' : 'border-white/25',
        )}
      >
        <span
          className={cn(
            'whitespace-nowrap font-sf-rounded text-xs font-bold tracking-wide sm:text-sm',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          Explore Student Clubs →
        </span>
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 group-hover:translate-x-1',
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
  const [activeStage, setActiveStage] = useState(0)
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

  const stages = useMemo<StagePairSpec[]>(() => {
    const grouped: StagePairSpec[] = []
    for (let i = 0; i < filteredColleges.length; i += 2) {
      const slice = filteredColleges.slice(i, i + 2)
      const startNum = String(i + 1).padStart(2, '0')
      const endNum = String(i + slice.length).padStart(2, '0')
      const label = slice.length > 1 ? `${startNum}–${endNum}` : startNum
      grouped.push({ label, items: slice })
    }
    return grouped
  }, [filteredColleges])

  const totalStages = stages.length
  const safeStage =
    totalStages === 0 ? 0 : Math.min(activeStage, totalStages - 1)
  const currentPair = stages[safeStage]

  const handleChangeCity = (city: CityFilterValue) => {
    setSelectedCity(city)
    setActiveStage(0)
  }

  const handleChangeStream = (stream: CollegeStreamOption) => {
    setSelectedStream(stream)
    setActiveStage(0)
  }

  return (
    <section
      aria-label="Partner Colleges"
      className="mx-auto w-full max-w-6xl px-3 pt-24 pb-12 min-[375px]:px-4 md:px-6 lg:px-8 xl:max-w-7xl"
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
          onChange={(e) => handleChangeCity(e.target.value as CityFilterValue)}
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
            handleChangeStream(e.target.value as CollegeStreamOption)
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
            onClick={() => handleChangeCity('all')}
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
                onClick={() => handleChangeCity(city)}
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
                onClick={() => handleChangeStream(stream)}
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

      {/* Mobile & Tablet Card Grid (< 1024px) */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5 lg:hidden">
        {filteredColleges.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 text-center text-sm text-[#525252] md:col-span-2">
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

      {/* Laptop & Desktop Normal-Flow Stage Showcase (>= 1024px, zero blank vertical spacer) */}
      <div className="hidden py-6 lg:block">
        {!currentPair ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252]">
            No partner campuses match the selected city and stream.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6">
              {currentPair.items.map((college, cardIdx) => {
                const itemIndex = safeStage * 2 + cardIdx + 1
                const displayNumber = `# ${String(itemIndex).padStart(2, '0')}`
                return (
                  <CollegeShowcaseCard
                    key={college.id}
                    college={college}
                    displayNumber={displayNumber}
                    registeredClubCount={clubCountsByCollege[college.id] ?? 0}
                    onSelect={onSelectCollege}
                  />
                )
              })}
            </div>

            {totalStages > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  type="button"
                  disabled={safeStage === 0}
                  onClick={() => setActiveStage((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5">
                  {stages.map((pair, idx) => {
                    const isCurrent = safeStage === idx
                    return (
                      <button
                        key={pair.label}
                        type="button"
                        onClick={() => setActiveStage(idx)}
                        aria-label={`Show campuses ${pair.label}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={cn(
                          'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 font-sf-rounded text-xs font-bold transition-colors',
                          isCurrent
                            ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                            : 'text-[#525252] hover:bg-[#FAFAFA] hover:text-[#0A0A0A]',
                        )}
                      >
                        {pair.label}
                      </button>
                    )
                  })}
                  <span className="h-3.5 w-px shrink-0 bg-[#E5E5E5]" aria-hidden="true" />
                  <span className="cf-tabular-code shrink-0 whitespace-nowrap font-sf-rounded text-xs font-semibold text-[#525252]">
                    Stage {String(safeStage + 1).padStart(2, '0')} /{' '}
                    {String(totalStages).padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={safeStage >= totalStages - 1}
                  onClick={() =>
                    setActiveStage((prev) => Math.min(totalStages - 1, prev + 1))
                  }
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
