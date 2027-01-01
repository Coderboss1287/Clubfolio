import { useEffect, useState } from 'react'
import { cn } from '../lib/cn'

function useShowPulse(delayMs = 130): boolean {
  const [pulsing, setPulsing] = useState(false)

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setPulsing(true)
    }, delayMs)
    return () => window.clearTimeout(timerId)
  }, [delayMs])

  return pulsing
}

function SkeletonBlock({
  pulsing,
  className,
}: {
  pulsing: boolean
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-md transition-colors duration-150',
        pulsing
          ? 'animate-pulse bg-slate-200/70 dark:bg-white/[0.08] motion-reduce:animate-none'
          : 'bg-slate-100/70 dark:bg-white/[0.05]',
        className,
      )}
    />
  )
}

export function BrandOfferGridSkeleton({ count = 6 }: { count?: number }) {
  const pulsing = useShowPulse()

  return (
    <div
      role="status"
      aria-busy="true"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3 xl:gap-6"
    >
      <span className="sr-only">Loading partner brand offers...</span>
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <SkeletonBlock pulsing={pulsing} className="h-3.5 w-8" />
              <div className="flex items-center gap-1.5">
                <SkeletonBlock pulsing={pulsing} className="h-5 w-20 rounded-full" />
                <SkeletonBlock pulsing={pulsing} className="h-5 w-16 rounded-full" />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <SkeletonBlock
                pulsing={pulsing}
                className="h-12 w-12 shrink-0 rounded-xl sm:h-14 sm:w-14"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock pulsing={pulsing} className="h-5 w-3/4" />
                <SkeletonBlock pulsing={pulsing} className="h-3 w-1/2" />
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-[#E5E5E5] pt-3.5 dark:border-white/[0.08]">
              <div className="space-y-1.5">
                <SkeletonBlock pulsing={pulsing} className="h-3 w-28" />
                <SkeletonBlock pulsing={pulsing} className="h-3 w-full" />
                <SkeletonBlock pulsing={pulsing} className="h-3 w-5/6" />
              </div>
              <div className="space-y-1.5">
                <SkeletonBlock pulsing={pulsing} className="h-3 w-36" />
                <SkeletonBlock pulsing={pulsing} className="h-3 w-full" />
                <SkeletonBlock pulsing={pulsing} className="h-3 w-2/3" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ClubEventFeedSkeleton({ count = 6 }: { count?: number }) {
  const pulsing = useShowPulse()

  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">Loading registered college clubs...</span>
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className="min-w-0 rounded-2xl border border-gray-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <SkeletonBlock pulsing={pulsing} className="h-5 w-3/5 sm:h-6" />
              <SkeletonBlock pulsing={pulsing} className="mt-2 h-4 w-2/5" />
              <SkeletonBlock pulsing={pulsing} className="mt-3 h-3.5 w-28" />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <SkeletonBlock pulsing={pulsing} className="h-6 w-28 rounded-full" />
                <SkeletonBlock pulsing={pulsing} className="h-6 w-24 rounded-full" />
              </div>
              <div className="mt-3 space-y-1.5">
                <SkeletonBlock pulsing={pulsing} className="h-3.5 w-full" />
                <SkeletonBlock pulsing={pulsing} className="h-3.5 w-4/5" />
              </div>
            </div>

            <SkeletonBlock
              pulsing={pulsing}
              className="h-12 w-12 shrink-0 rounded-xl sm:h-[68px] sm:w-[68px] lg:h-[76px] lg:w-[76px]"
            />
          </div>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-gray-100 pt-3 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <SkeletonBlock pulsing={pulsing} className="h-3.5 w-8" />
            <SkeletonBlock
              pulsing={pulsing}
              className="h-[42px] w-full rounded-lg sm:h-[38px] sm:w-40"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function AdminDirectorySkeleton({ count = 5 }: { count?: number }) {
  const pulsing = useShowPulse()

  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <span className="sr-only">Loading admin directory...</span>

      <div
        aria-hidden="true"
        className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6 dark:border-white/[0.08]"
      >
        <div className="space-y-2">
          <SkeletonBlock pulsing={pulsing} className="h-3 w-36" />
          <SkeletonBlock pulsing={pulsing} className="h-8 w-56 sm:h-10 sm:w-64" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SkeletonBlock pulsing={pulsing} className="h-10 w-36 rounded-lg" />
          <SkeletonBlock pulsing={pulsing} className="h-10 w-36 rounded-lg" />
          <SkeletonBlock pulsing={pulsing} className="h-10 w-40 rounded-lg" />
        </div>
      </div>

      {/* Summary KPI cards */}
      <div
        aria-hidden="true"
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26]"
          >
            <SkeletonBlock pulsing={pulsing} className="h-3 w-24" />
            <SkeletonBlock pulsing={pulsing} className="mt-2 h-7 w-12" />
          </div>
        ))}
      </div>

      {/* Tab strip placeholder */}
      <div aria-hidden="true" className="mt-6 flex flex-wrap gap-2">
        <SkeletonBlock pulsing={pulsing} className="h-10 w-28 rounded-xl" />
        <SkeletonBlock pulsing={pulsing} className="h-10 w-28 rounded-xl" />
        <SkeletonBlock pulsing={pulsing} className="h-10 w-28 rounded-xl" />
        <SkeletonBlock pulsing={pulsing} className="h-10 w-28 rounded-xl" />
      </div>

      {/* Directory list cards */}
      <div aria-hidden="true" className="mt-6 space-y-4">
        {Array.from({ length: count }, (_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
              <div className="space-y-2">
                <SkeletonBlock pulsing={pulsing} className="h-3 w-40" />
                <SkeletonBlock pulsing={pulsing} className="h-6 w-56" />
              </div>
              <SkeletonBlock pulsing={pulsing} className="h-8 w-24 rounded-lg" />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SkeletonBlock pulsing={pulsing} className="h-4 w-4/5" />
              <SkeletonBlock pulsing={pulsing} className="h-4 w-3/4" />
              <SkeletonBlock pulsing={pulsing} className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
