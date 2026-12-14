import { useState } from 'react'
import type { CollegeItem } from '../../data/colleges'
import { cn } from '../../lib/cn'

export interface CollegeLogoBadgeProps {
  college: Pick<CollegeItem, 'name' | 'shortName' | 'domain' | 'logoUrl'>
  className?: string
}

type LogoSourceStage = 'clearbit' | 'unavatar' | 'monogram'

function getMonogram(shortName: string): string {
  const words = shortName
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] ?? 'CF').slice(0, 2).toUpperCase()
}

export function CollegeLogoBadge({ college, className }: CollegeLogoBadgeProps) {
  const [stage, setStage] = useState<LogoSourceStage>('clearbit')

  const src =
    stage === 'clearbit'
      ? college.logoUrl
      : stage === 'unavatar'
        ? `https://unavatar.io/${college.domain}?fallback=false`
        : ''

  const handleImageError = () => {
    setStage((prev) => (prev === 'clearbit' ? 'unavatar' : 'monogram'))
  }

  return (
    <div
      className={cn(
        'inline-flex shrink-0 items-center gap-2 rounded-xl border border-black/10 bg-white px-2.5 py-1.5 text-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.12)]',
        className,
      )}
    >
      {stage === 'monogram' ? (
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#0047FF] font-sf-display text-[10px] font-bold tracking-tight text-white"
        >
          {getMonogram(college.shortName)}
        </span>
      ) : (
        <img
          src={src}
          alt={`${college.name} official logo`}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="h-6 w-6 shrink-0 rounded-sm bg-white object-contain"
        />
      )}
      <span className="whitespace-nowrap font-sf-rounded text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111]">
        {college.shortName}
      </span>
    </div>
  )
}
