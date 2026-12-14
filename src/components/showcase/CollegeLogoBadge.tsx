import { useEffect, useState } from 'react'
import type { CollegeItem } from '../../data/colleges'
import { cn } from '../../lib/cn'

export interface CollegeLogoBadgeProps {
  college: Pick<CollegeItem, 'name' | 'shortName' | 'domain' | 'logoUrl'>
  className?: string
}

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
  const cacheKey = `${college.logoUrl}|${college.domain}`
  const [resolved, setResolved] = useState<{ key: string; src: string | null }>({
    key: cacheKey,
    src: null,
  })

  useEffect(() => {
    let cancelled = false
    const candidates = [
      college.logoUrl,
      `https://unavatar.io/${college.domain}?fallback=false`,
    ].filter(Boolean)

    const tryCandidate = (index: number) => {
      if (cancelled) return
      if (index >= candidates.length) {
        setResolved({ key: cacheKey, src: '' })
        return
      }
      const candidateUrl = candidates[index]
      const probe = new Image()
      probe.decoding = 'async'
      probe.onload = () => {
        const commit = () => {
          if (!cancelled) setResolved({ key: cacheKey, src: candidateUrl })
        }
        if (typeof probe.decode === 'function') {
          void probe.decode().then(commit, commit)
        } else {
          commit()
        }
      }
      probe.onerror = () => {
        tryCandidate(index + 1)
      }
      probe.src = candidateUrl
    }

    tryCandidate(0)

    return () => {
      cancelled = true
    }
  }, [cacheKey, college.logoUrl, college.domain])

  const loadedSrc = resolved.key === cacheKey ? resolved.src : null

  return (
    <div
      className={cn(
        'inline-flex shrink-0 items-center gap-2 rounded-xl border border-black/10 bg-[#FFFFFF] px-2.5 py-1.5 text-[#0A0A0A] shadow-[0_2px_6px_rgba(10,10,10,0.12)]',
        className,
      )}
    >
      <span className="flex h-6 w-6 aspect-square shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#FFFFFF]">
        {loadedSrc ? (
          <img
            src={loadedSrc}
            alt={`${college.name} official logo`}
            width={24}
            height={24}
            decoding="async"
            className="h-6 w-6 object-contain"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#1D4ED8] font-sf-display text-xs font-bold tracking-tight text-[#FFFFFF]"
          >
            {getMonogram(college.shortName)}
          </span>
        )}
      </span>
      <span className="whitespace-nowrap font-sf-rounded text-xs font-bold uppercase tracking-[0.04em] text-[#0A0A0A]">
        {college.shortName}
      </span>
    </div>
  )
}
