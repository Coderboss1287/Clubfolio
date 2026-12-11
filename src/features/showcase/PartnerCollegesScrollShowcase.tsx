import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import { useRef, useState } from 'react'
import { ShowcaseLogoBadge } from '../../components/showcase/ShowcaseLogos'
import type { ShowcasePanelItem } from '../../data/showcase'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

export interface PartnerCollegesScrollShowcaseProps {
  colleges: ShowcasePanelItem[]
  onSelectCollege: (collegeId: string) => void
}

interface StagePairSpec {
  label: string
  items: ShowcasePanelItem[]
}

interface CollegePairCardProps {
  college: ShowcasePanelItem
  onSelect: (collegeId: string) => void
  rotateY?: MotionValue<number> | number
}

function CollegeShowcaseCard({
  college,
  onSelect,
  rotateY = 0,
}: CollegePairCardProps) {
  const isDarkText = college.textTone === 'dark'

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(college.id)}
      style={{ rotateY, background: college.gradientStyle }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative flex h-full min-h-[215px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left select-none focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2 sm:p-7 md:min-h-[340px] lg:min-h-[390px]',
        isDarkText
          ? 'border-[#141414]/15 text-[#141414]'
          : 'border-white/20 text-[#FFFFFF]',
      )}
    >
      {/* Top Row: Official Crest/Logo Badge, Index & Reach */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex shrink-0 items-center gap-3">
          {college.logoId && <ShowcaseLogoBadge logoId={college.logoId} />}
          <span
            className={cn(
              'whitespace-nowrap font-sf-rounded text-xs font-bold tabular-nums tracking-wider',
              isDarkText ? 'text-[#141414]/85' : 'text-white/90',
            )}
          >
            {college.code}
          </span>
        </div>

        {college.tierOrReach && (
          <span
            className={cn(
              'rounded-full border px-3 py-1 font-sf-rounded text-[10px] font-bold uppercase leading-snug tracking-[0.08em] tabular-nums',
              isDarkText
                ? 'border-[#141414]/20 bg-white/85 text-[#141414]'
                : 'border-white/30 bg-black/20 text-[#FFFFFF]',
            )}
          >
            {college.tierOrReach}
          </span>
        )}
      </div>

      {/* Middle Row: Location, Campus Type, Bold Title, Summary */}
      <div className="my-3 sm:my-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {college.location && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sf-rounded text-[10px] font-semibold uppercase tracking-[0.08em]',
                isDarkText
                  ? 'border-[#141414]/20 bg-white/80 text-[#141414]'
                  : 'border-white/30 bg-black/20 text-[#FFFFFF]',
              )}
            >
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{college.location}</span>
            </span>
          )}
          <span
            className={cn(
              'font-sf-rounded text-[11px] uppercase tracking-[0.08em]',
              isDarkText
                ? 'font-bold text-[#141414]/85'
                : 'font-semibold text-white/90',
            )}
          >
            {college.subtitle}
          </span>
        </div>

        <h2
          className={cn(
            'font-sf-display text-2xl font-bold leading-tight tracking-[-0.025em] sm:text-3xl lg:text-[34px]',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          {college.title}
        </h2>

        <p
          className={cn(
            'mt-2 max-w-md text-xs leading-relaxed sm:text-sm',
            isDarkText ? 'text-[#141414]/85' : 'text-white/90',
          )}
        >
          {college.detail}
        </p>
      </div>

      {/* Bottom Action Row */}
      <div
        className={cn(
          'flex items-center justify-between border-t pt-3.5',
          isDarkText ? 'border-[#141414]/15' : 'border-white/25',
        )}
      >
        <span
          className={cn(
            'font-sf-rounded text-xs font-bold tracking-wide sm:text-sm',
            isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
          )}
        >
          Explore Student Clubs →
        </span>
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-200 group-hover:translate-x-1',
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
  pair,
  progress,
  isActive,
  reduced,
  onSelectCollege,
}: {
  stageIndex: number
  pair: StagePairSpec
  progress: MotionValue<number>
  isActive: boolean
  reduced: boolean
  onSelectCollege: (collegeId: string) => void
}) {
  // Keyframe choreography for Stage 0 (0.00-0.33), Stage 1 (0.33-0.67), Stage 2 (0.67-1.00)
  const scaleInput =
    stageIndex === 0
      ? [0, 0.16, 0.42]
      : stageIndex === 1
        ? [0.16, 0.42, 0.58, 0.84]
        : [0.58, 0.84, 1]
  const scaleOutput =
    stageIndex === 0
      ? [1, 1, 0.86]
      : stageIndex === 1
        ? [0.9, 1, 1, 0.86]
        : [0.9, 1, 1]

  const rotateXInput = scaleInput
  const rotateXOutput = reduced
    ? scaleOutput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, 14]
      : stageIndex === 1
        ? [-6, 0, 0, 14]
        : [-6, 0, 0]

  const zInput = scaleInput
  const zOutput = reduced
    ? scaleOutput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, -120]
      : stageIndex === 1
        ? [-60, 0, 0, -120]
        : [-60, 0, 0]

  const yInput = scaleInput
  const yOutput = reduced
    ? scaleOutput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, -90]
      : stageIndex === 1
        ? [120, 0, 0, -90]
        : [120, 0, 0]

  const opacityInput =
    stageIndex === 0
      ? [0, 0.16, 0.35, 0.43]
      : stageIndex === 1
        ? [0.15, 0.34, 0.43, 0.58, 0.77, 0.85]
        : [0.57, 0.76, 0.85, 1]
  const opacityOutput =
    stageIndex === 0
      ? [1, 1, 0.3, 0]
      : stageIndex === 1
        ? [0, 0.9, 1, 1, 0.3, 0]
        : [0, 0.9, 1, 1]

  const blurInput =
    stageIndex === 0
      ? [0, 0.16, 0.42]
      : stageIndex === 1
        ? [0.16, 0.38, 0.58, 0.84]
        : [0.58, 0.8, 1]
  const blurOutput = reduced
    ? blurInput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, 6]
      : stageIndex === 1
        ? [5, 0, 0, 6]
        : [5, 0, 0]

  const tiltLeftOutput = reduced
    ? scaleOutput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, 0]
      : stageIndex === 1
        ? [-8, 0, 0, 0]
        : [-8, 0, 0]
  const tiltRightOutput = reduced
    ? scaleOutput.map(() => 0)
    : stageIndex === 0
      ? [0, 0, 0]
      : stageIndex === 1
        ? [8, 0, 0, 0]
        : [8, 0, 0]

  const scale = useTransform(progress, scaleInput, scaleOutput)
  const rotateX = useTransform(progress, rotateXInput, rotateXOutput)
  const z = useTransform(progress, zInput, zOutput)
  const y = useTransform(progress, yInput, yOutput)
  const opacity = useTransform(progress, opacityInput, opacityOutput)
  const blurPx = useTransform(progress, blurInput, blurOutput)
  const filter = useMotionTemplate`blur(${blurPx}px)`
  const leftRotateY = useTransform(progress, scaleInput, tiltLeftOutput)
  const rightRotateY = useTransform(progress, scaleInput, tiltRightOutput)

  return (
    <motion.div
      aria-hidden={!isActive}
      style={{
        scale: reduced ? 1 : scale,
        rotateX,
        z,
        y,
        opacity,
        filter,
        transformStyle: 'preserve-3d',
      }}
      className={cn(
        'absolute inset-0 flex items-center justify-center',
        isActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10',
      )}
    >
      <div className="grid w-full max-w-6xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
        {pair.items.map((college, cardIdx) => (
          <CollegeShowcaseCard
            key={college.id}
            college={college}
            onSelect={onSelectCollege}
            rotateY={cardIdx === 0 ? leftRotateY : rightRotateY}
          />
        ))}
      </div>
    </motion.div>
  )
}

export function PartnerCollegesScrollShowcase({
  colleges,
  onSelectCollege,
}: PartnerCollegesScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [activeStage, setActiveStage] = useState(0)

  const pairs: StagePairSpec[] = [
    { label: '01–02', items: colleges.slice(0, 2) },
    { label: '03–04', items: colleges.slice(2, 4) },
    { label: '05–06', items: colleges.slice(4, 6) },
  ]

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
    const nextStage = latest < 0.33 ? 0 : latest < 0.67 ? 1 : 2
    setActiveStage((prev) => (prev === nextStage ? prev : nextStage))
  })

  const jumpToStage = (stageIdx: number) => {
    const el = containerRef.current
    if (!el) return
    const maxTravel = el.offsetHeight - window.innerHeight
    const targets = [0, 0.5, 1]
    const targetTop = el.offsetTop + maxTravel * (targets[stageIdx] ?? 0)
    window.scrollTo({
      top: targetTop,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      ref={containerRef}
      aria-label="Partner Colleges 3D Scroll Showcase"
      className="relative h-[320vh] w-full"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-20 pb-5 sm:pt-24 sm:pb-7">
        {/* Top Context Title */}
        <div className="mx-auto w-full max-w-2xl px-4 text-center">
          <p className="cf-mono-label text-[11px] font-semibold tracking-[0.16em] text-[#0047FF]">
            FOR BRANDS &amp; MARKETING TEAMS
          </p>
          <h1 className="mt-2 font-sf-display text-3xl font-bold leading-tight tracking-[-0.03em] text-[#0F172A] sm:text-5xl">
            Partner Colleges
          </h1>
          <p className="mt-2 text-sm text-[#475569] sm:text-base">
            Select a campus network to explore verified student clubs
          </p>
        </div>

        {/* Center 3D Perspective Pair Stage */}
        <div
          className="relative mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6"
          style={{ perspective: 1200 }}
        >
          {pairs.map((pair, idx) => (
            <StagePairLayer
              key={pair.label}
              stageIndex={idx}
              pair={pair}
              progress={progress}
              isActive={activeStage === idx}
              reduced={reduced}
              onSelectCollege={onSelectCollege}
            />
          ))}
        </div>

        {/* Bottom Progress Indicator + Scroll Prompt */}
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2.5 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5">
            <div className="flex items-center gap-2">
              {pairs.map((pair, idx) => {
                const isCurrent = activeStage === idx
                return (
                  <button
                    key={pair.label}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    aria-label={`Jump to campuses ${pair.label}`}
                    className={cn(
                      'cursor-pointer rounded-full px-2.5 py-1 font-sf-rounded text-[11px] font-bold tabular-nums transition-all duration-200',
                      isCurrent
                        ? 'bg-[#0047FF] text-[#FFFFFF]'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]',
                    )}
                  >
                    {pair.label}
                  </button>
                )
              })}
            </div>
            <span className="h-3.5 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <span className="font-sf-rounded text-[11px] font-semibold text-[#475569] tabular-nums">
              Stage 0{activeStage + 1} / 03
            </span>
          </div>

          <div
            className={cn(
              'flex items-center gap-1.5 font-sf-rounded text-xs font-medium text-[#475569] transition-opacity duration-300',
              activeStage === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none',
            )}
          >
            <span>Scroll to explore more campuses</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#0047FF]" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
