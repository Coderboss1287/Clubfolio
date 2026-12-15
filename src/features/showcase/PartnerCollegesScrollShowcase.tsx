import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CollegeLogoBadge } from '../../components/showcase/CollegeLogoBadge'
import {
  COLLEGE_CITIES,
  COLLEGE_STREAMS,
  collegeMatchesStream,
  type CollegeCity,
  type CollegeItem,
  type CollegeStreamOption,
} from '../../data/colleges'
import { useReducedMotion } from '../../hooks/useReducedMotion'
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

interface StageKeyframes {
  scaleInput: number[]
  scaleOutput: number[]
  rotateXOutput: number[]
  zOutput: number[]
  yOutput: number[]
  opacityInput: number[]
  opacityOutput: number[]
  blurInput: number[]
  blurOutput: number[]
  tiltLeftOutput: number[]
  tiltRightOutput: number[]
}

function buildStageKeyframes(
  stageIndex: number,
  totalStages: number,
  reduced: boolean,
): StageKeyframes {
  if (totalStages <= 1) {
    return {
      scaleInput: [0, 1],
      scaleOutput: [1, 1],
      rotateXOutput: [0, 0],
      zOutput: [0, 0],
      yOutput: [0, 0],
      opacityInput: [0, 1],
      opacityOutput: [1, 1],
      blurInput: [0, 1],
      blurOutput: [0, 0],
      tiltLeftOutput: [0, 0],
      tiltRightOutput: [0, 0],
    }
  }

  const step = 1 / (totalStages - 1)
  const center = stageIndex * step
  const dwell = step * 0.16
  const lead = step * 0.82

  if (stageIndex === 0) {
    const exitStart = dwell
    const exitEnd = lead
    const fadeMid = dwell + (exitEnd - exitStart) * 0.72
    return {
      scaleInput: [0, exitStart, exitEnd],
      scaleOutput: [1, 1, 0.86],
      rotateXOutput: reduced ? [0, 0, 0] : [0, 0, 14],
      zOutput: reduced ? [0, 0, 0] : [0, 0, -120],
      yOutput: reduced ? [0, 0, 0] : [0, 0, -90],
      opacityInput: [0, exitStart, fadeMid, Math.min(1, exitEnd + step * 0.03)],
      opacityOutput: [1, 1, 0.3, 0],
      blurInput: [0, exitStart, exitEnd],
      blurOutput: reduced ? [0, 0, 0] : [0, 0, 6],
      tiltLeftOutput: [0, 0, 0],
      tiltRightOutput: [0, 0, 0],
    }
  }

  if (stageIndex === totalStages - 1) {
    const enterStart = Math.max(0, 1 - lead)
    const enterSettle = Math.max(enterStart + 0.001, 1 - dwell)
    const fadeMid = enterStart + (enterSettle - enterStart) * 0.65
    return {
      scaleInput: [enterStart, enterSettle, 1],
      scaleOutput: [0.9, 1, 1],
      rotateXOutput: reduced ? [0, 0, 0] : [-6, 0, 0],
      zOutput: reduced ? [0, 0, 0] : [-60, 0, 0],
      yOutput: reduced ? [0, 0, 0] : [120, 0, 0],
      opacityInput: [Math.max(0, enterStart - step * 0.03), fadeMid, enterSettle, 1],
      opacityOutput: [0, 0.9, 1, 1],
      blurInput: [enterStart, fadeMid + step * 0.05, 1],
      blurOutput: reduced ? [0, 0, 0] : [5, 0, 0],
      tiltLeftOutput: reduced ? [0, 0, 0] : [-8, 0, 0],
      tiltRightOutput: reduced ? [0, 0, 0] : [8, 0, 0],
    }
  }

  const enterStart = Math.max(0, center - lead)
  const enterSettle = center - dwell
  const exitStart = center + dwell
  const exitEnd = Math.min(1, center + lead)
  const enterMid = enterStart + (enterSettle - enterStart) * 0.65
  const exitMid = exitStart + (exitEnd - exitStart) * 0.72

  return {
    scaleInput: [enterStart, enterSettle, exitStart, exitEnd],
    scaleOutput: [0.9, 1, 1, 0.86],
    rotateXOutput: reduced ? [0, 0, 0, 0] : [-6, 0, 0, 14],
    zOutput: reduced ? [0, 0, 0, 0] : [-60, 0, 0, -120],
    yOutput: reduced ? [0, 0, 0, 0] : [120, 0, 0, -90],
    opacityInput: [
      Math.max(0, enterStart - step * 0.02),
      enterMid,
      enterSettle,
      exitStart,
      exitMid,
      Math.min(1, exitEnd + step * 0.02),
    ],
    opacityOutput: [0, 0.9, 1, 1, 0.3, 0],
    blurInput: [enterStart, enterMid + step * 0.04, exitStart, exitEnd],
    blurOutput: reduced ? [0, 0, 0, 0] : [5, 0, 0, 6],
    tiltLeftOutput: reduced ? [0, 0, 0, 0] : [-8, 0, 0, 0],
    tiltRightOutput: reduced ? [0, 0, 0, 0] : [8, 0, 0, 0],
  }
}

function CollegeShowcaseCard({
  college,
  displayNumber,
  registeredClubCount,
  onSelect,
  rotateY = 0,
}: {
  college: CollegeItem
  displayNumber: string
  registeredClubCount: number
  onSelect: (collegeId: string) => void
  rotateY?: MotionValue<number> | number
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
      style={{ rotateY, background: college.gradientStyle }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group isolate relative flex h-full min-h-[205px] w-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left select-none sm:p-6 md:min-h-[315px] lg:min-h-[355px]',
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
            'break-words font-sf-display text-lg font-bold leading-tight tracking-[-0.025em] min-[375px]:text-xl xl:text-2xl',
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

function StagePairLayer({
  stageIndex,
  totalStages,
  pair,
  clubCountsByCollege,
  progress,
  isActive,
  isNearActive,
  reduced,
  onSelectCollege,
}: {
  stageIndex: number
  totalStages: number
  pair: StagePairSpec
  clubCountsByCollege: Record<string, number>
  progress: MotionValue<number>
  isActive: boolean
  isNearActive: boolean
  reduced: boolean
  onSelectCollege: (collegeId: string) => void
}) {
  const kf = buildStageKeyframes(stageIndex, totalStages, reduced)

  const scale = useTransform(progress, kf.scaleInput, kf.scaleOutput)
  const rotateX = useTransform(progress, kf.scaleInput, kf.rotateXOutput)
  const z = useTransform(progress, kf.scaleInput, kf.zOutput)
  const y = useTransform(progress, kf.scaleInput, kf.yOutput)
  const opacity = useTransform(progress, kf.opacityInput, kf.opacityOutput)
  const leftRotateY = useTransform(progress, kf.scaleInput, kf.tiltLeftOutput)
  const rightRotateY = useTransform(progress, kf.scaleInput, kf.tiltRightOutput)

  return (
    <motion.div
      aria-hidden={!isActive}
      style={{
        scale: reduced ? 1 : scale,
        rotateX,
        z,
        y,
        opacity,
        transformStyle: 'preserve-3d',
        visibility: isNearActive ? 'visible' : 'hidden',
      }}
      className={cn(
        'isolate absolute inset-0 flex items-center justify-center',
        isActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10',
      )}
    >
      <div className="grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-8">
        {pair.items.map((college, cardIdx) => {
          const itemIndex = stageIndex * 2 + cardIdx + 1
          const displayNumber = `# ${String(itemIndex).padStart(2, '0')}`
          return (
            <CollegeShowcaseCard
              key={college.id}
              college={college}
              displayNumber={displayNumber}
              registeredClubCount={clubCountsByCollege[college.id] ?? 0}
              onSelect={onSelectCollege}
              rotateY={cardIdx === 0 ? leftRotateY : rightRotateY}
            />
          )
        })}
      </div>
    </motion.div>
  )
}

function CityScrollStagesDeck({
  stages,
  clubCountsByCollege,
  selectedCity,
  onChangeCity,
  selectedStream,
  onChangeStream,
  cityCounts,
  totalCount,
  reduced,
  onSelectCollege,
}: {
  stages: StagePairSpec[]
  clubCountsByCollege: Record<string, number>
  selectedCity: CityFilterValue
  onChangeCity: (city: CityFilterValue) => void
  selectedStream: CollegeStreamOption
  onChangeStream: (stream: CollegeStreamOption) => void
  cityCounts: Record<CollegeCity, number>
  totalCount: number
  reduced: boolean
  onSelectCollege: (collegeId: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeStage, setActiveStage] = useState(0)
  const totalStages = stages.length

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const springProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.4,
  })
  const progress = reduced ? scrollYProgress : springProgress

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextStage =
      totalStages <= 1
        ? 0
        : Math.min(
            totalStages - 1,
            Math.max(0, Math.round(latest * (totalStages - 1))),
          )
    setActiveStage((prev) => (prev === nextStage ? prev : nextStage))
  })

  const jumpToStage = (stageIdx: number) => {
    const el = containerRef.current
    if (!el) return
    const maxTravel = el.offsetHeight - window.innerHeight
    const targetProgress = totalStages <= 1 ? 0 : stageIdx / (totalStages - 1)
    const targetTop = el.offsetTop + maxTravel * targetProgress
    window.scrollTo({
      top: targetTop,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      ref={containerRef}
      aria-label="Partner Colleges 3D Scroll Showcase"
      style={{ height: `${Math.max(150, totalStages * 105)}vh` }}
      className="relative w-full"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-20 pb-4 sm:pt-24 sm:pb-6">
        {/* Top Context Title + City & Stream Filter Pills (Wide Desktop >= 1280px) */}
        <div className="mx-auto w-full max-w-7xl px-6 text-center lg:px-8">
          <p className="cf-mono-label text-xs font-semibold tracking-[0.16em] text-[#1D4ED8]">
            FOR BRANDS &amp; MARKETING TEAMS
          </p>
          <h1 className="mt-1.5 font-sf-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] xl:text-4xl">
            Partner Colleges
          </h1>
          <p className="mt-1.5 text-sm text-[#525252] sm:text-base">
            Pick a college to see registered student clubs and sponsor their next fest.
          </p>

          {/* City Filter Tabs (Desktop) */}
          <div
            role="tablist"
            aria-label="Filter campuses by city"
            className="mt-3 hidden flex-wrap items-center justify-center gap-2 lg:flex"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCity === 'all'}
              onClick={() => onChangeCity('all')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors duration-150',
                selectedCity === 'all'
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                  : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
              )}
            >
              All Cities ({totalCount})
            </button>

            {COLLEGE_CITIES.filter((city) => cityCounts[city] > 0).map(
              (city) => {
                const active = selectedCity === city
                return (
                  <button
                    key={city}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeCity(city)}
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
              },
            )}
          </div>

          {/* Stream / Category Filter Tabs (Desktop, unified with mobile dropdown) */}
          <div
            role="tablist"
            aria-label="Filter campuses by stream"
            className="mt-2 hidden flex-wrap items-center justify-center gap-1.5 md:flex"
          >
            {COLLEGE_STREAMS.map((stream) => {
              const active = selectedStream === stream
              return (
                <button
                  key={stream}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeStream(stream)}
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

        {/* Center 3D Perspective Pair Stage */}
        <div
          className="relative mx-auto min-h-0 w-full max-w-7xl flex-1 px-6 lg:px-8"
          style={{ perspective: 1200 }}
        >
          {stages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252]">
                No partner campuses match the selected city and stream.
              </div>
            </div>
          ) : (
            stages.map((pair, idx) => (
              <StagePairLayer
                key={pair.label}
                stageIndex={idx}
                totalStages={totalStages}
                pair={pair}
                clubCountsByCollege={clubCountsByCollege}
                progress={progress}
                isActive={activeStage === idx}
                isNearActive={Math.abs(activeStage - idx) <= 2}
                reduced={reduced}
                onSelectCollege={onSelectCollege}
              />
            ))
          )}
        </div>

        {/* Bottom Progress Indicator + Scroll Prompt (Wide Desktop >= 1280px) */}
        <div className="mx-auto hidden w-full max-w-7xl flex-col items-center justify-between gap-2 px-6 sm:flex-row lg:px-8 xl:flex">
          <div className="flex max-w-full items-center gap-2.5 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5">
            <div className="flex max-w-[62vw] items-center gap-1 overflow-x-auto sm:max-w-[46vw] md:max-w-none">
              {stages.map((pair, idx) => {
                const isCurrent = activeStage === idx
                return (
                  <button
                    key={pair.label}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    aria-label={`Jump to campuses ${pair.label}`}
                    className={cn(
                      'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2 py-1 font-sf-rounded text-xs font-bold transition-all duration-200',
                      isCurrent
                        ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                        : 'text-[#525252] hover:bg-[#FAFAFA] hover:text-[#0A0A0A]',
                    )}
                  >
                    {pair.label}
                  </button>
                )
              })}
            </div>
            <span className="h-3.5 w-px shrink-0 bg-[#E5E5E5]" aria-hidden="true" />
            <span className="cf-tabular-code shrink-0 whitespace-nowrap font-sf-rounded text-xs font-semibold text-[#525252]">
              Stage {String(activeStage + 1).padStart(2, '0')} /{' '}
              {String(totalStages).padStart(2, '0')}
            </span>
          </div>

          <div
            className={cn(
              'flex items-center gap-1.5 font-sf-rounded text-xs font-medium text-[#525252] transition-opacity duration-300',
              activeStage === 0 && totalStages > 1
                ? 'opacity-100'
                : 'pointer-events-none opacity-0',
            )}
          >
            <span>Scroll to explore more campuses</span>
            <ArrowDown
              className="h-3.5 w-3.5 animate-bounce text-[#1D4ED8]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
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
  const reduced = useReducedMotion()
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

  const handleChangeCity = (city: CityFilterValue) => {
    setSelectedCity(city)
    window.scrollTo({
      top: 0,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  const handleChangeStream = (stream: CollegeStreamOption) => {
    setSelectedStream(stream)
    window.scrollTo({
      top: 0,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <>
      {/* Mobile S/M/L (1-col), Tablet (2-col), & Laptop 1024px (spacious 2-col) Showcase (< 1280px) */}
      <section
        aria-label="Partner Colleges"
        className="mx-auto w-full max-w-6xl px-3 pt-24 pb-10 min-[375px]:px-4 md:px-6 lg:px-8 xl:hidden"
      >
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

        {/* Mobile S stacks 1-col; Mobile M/L & Tablet render 2-col <select> dropdowns */}
        <div className="mt-4 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:hidden">
          <select
            aria-label="Filter campuses by city"
            value={selectedCity}
            onChange={(e) =>
              setSelectedCity(e.target.value as CityFilterValue)
            }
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

        {/* Laptop (1024px - 1279px): Horizontal Filter Pills unified with COLLEGE_STREAMS */}
        <div className="mt-4 hidden flex-col items-center gap-2 lg:flex">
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

        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5 lg:gap-6">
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
      </section>

      {/* Wide Desktop / Laptop L 3D Scroll Stages Deck (>= 1280px) */}
      <div className="hidden xl:block">
        <CityScrollStagesDeck
          key={`${selectedCity}-${selectedStream}`}
          stages={stages}
          clubCountsByCollege={clubCountsByCollege}
          selectedCity={selectedCity}
          onChangeCity={handleChangeCity}
          selectedStream={selectedStream}
          onChangeStream={handleChangeStream}
          cityCounts={cityCounts}
          totalCount={colleges.length}
          reduced={reduced}
          onSelectCollege={onSelectCollege}
        />
      </div>
    </>
  )
}
