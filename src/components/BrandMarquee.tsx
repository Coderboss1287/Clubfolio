import { useCallback, useEffect, useMemo, useState } from 'react'
import { CURATED_BRAND_PARTNERS } from '../data/curatedBrands'
import { cn } from '../lib/cn'
import { clubfolioService } from '../services/api'

/**
 * Privacy invariant: inside the marquee state and DOM, retain ONLY
 * { id, name, logo }. Never store or render offers, descriptions,
 * pricing, locations, founders, emails, phones, or external URLs.
 */
interface MarqueeBrandLogo {
  readonly id: string
  readonly name: string
  readonly logo: string
}

const BRAND_PRIORITY_ORDER: readonly string[] = [
  'dominospizzanerul',
  'wowmomobelapurfranchise',
  'wowchinabelapurfranchise',
  'astra',
  'adventoutdoor',
  'curioventors',
  'mrpopmomo',
  'sipeatup',
  'townofmomos',
  'trinityfashion',
]

const PRIORITY_RANK = new Map(
  BRAND_PRIORITY_ORDER.map((key, index) => [key, index]),
)

// Mirrors /club (ClubOffersPortal.tsx) preferLiveCanonicalKeys + canonical logos
const PREFER_LIVE_CANONICAL_KEYS = new Set([
  'dominospizzanerul',
  'wowmomobelapurfranchise',
  'wowchinabelapurfranchise',
  'mrpopmomo',
])

const CANONICAL_LOGO_BY_KEY = new Map<string, string>([
  ['dominospizzanerul', '/logos/dominos-nerul-logo.png'],
  ['wowmomobelapurfranchise', '/logos/wow-momo-logo.png'],
  ['wowchinabelapurfranchise', '/logos/wow-china-logo.png'],
  ['adventoutdoor', '/logos/advent-outdoor-logo.png'],
  ['curioventors', '/brands/curioventors.svg'],
  ['mrpopmomo', '/logos/mr-popmomo-logo.png'],
  ['trinityfashion', '/logos/trinity-fashion-logo.svg'],
])

const CANONICAL_DISPLAY_NAME_BY_KEY = new Map<string, string>([
  ['dominospizzanerul', "Domino's Pizza"],
  ['wowmomobelapurfranchise', 'Wow! Momo'],
  ['wowchinabelapurfranchise', 'WOW! China'],
  ['adventoutdoor', 'Advent Outdoor'],
])

const DATA_IMAGE_RE = /^data:image\/[a-z0-9.+-]+(?:;[a-z0-9=+-]+)*,/i

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function resolveCanonicalBrandKey(value: string): string {
  const key = normalizeKey(value)
  if (
    key === 'dominos' ||
    key === 'dominospizza' ||
    key === 'dominosnerul' ||
    key === 'dominospizzanerul'
  ) {
    return 'dominospizzanerul'
  }
  if (key === 'wowmomo' || key === 'wowmomobelapurfranchise') {
    return 'wowmomobelapurfranchise'
  }
  if (key === 'wowchina' || key === 'wowchinabelapurfranchise') {
    return 'wowchinabelapurfranchise'
  }
  return key
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code <= 0x1f || code === 0x7f) return true
  }
  return false
}

function sanitizeLogoSrc(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed || hasControlChar(trimmed)) return null
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? null : trimmed
  }
  if (DATA_IMAGE_RE.test(trimmed)) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href
    }
  } catch {
    return null
  }
  return null
}

function mergeBrandLogos(
  liveBrands: readonly MarqueeBrandLogo[],
): MarqueeBrandLogo[] {
  const curatedLogos: MarqueeBrandLogo[] = CURATED_BRAND_PARTNERS.flatMap(
    (partner) => {
      const logo = sanitizeLogoSrc(partner.logoUrl)
      if (!logo) return []
      return [{ id: partner.id, name: partner.brandName, logo }]
    },
  )

  const curatedByKey = new Map(
    curatedLogos.map((item) => [resolveCanonicalBrandKey(item.name), item]),
  )

  const byId = new Set<string>()
  const byKey = new Set<string>()
  const combined: MarqueeBrandLogo[] = []

  for (const live of liveBrands) {
    const key = resolveCanonicalBrandKey(live.name)
    if (byId.has(live.id) || byKey.has(key)) continue
    if (PREFER_LIVE_CANONICAL_KEYS.has(key) || !curatedByKey.has(key)) {
      byId.add(live.id)
      byKey.add(key)
      combined.push(live)
    }
  }

  for (const curated of curatedLogos) {
    const key = resolveCanonicalBrandKey(curated.name)
    if (byId.has(curated.id) || byKey.has(key)) continue
    byId.add(curated.id)
    byKey.add(key)
    combined.push(curated)
  }

  return combined
    .map((item, originalIndex) => ({
      item,
      originalIndex,
      rank:
        PRIORITY_RANK.get(resolveCanonicalBrandKey(item.name)) ??
        BRAND_PRIORITY_ORDER.length,
    }))
    .sort((a, b) => a.rank - b.rank || a.originalIndex - b.originalIndex)
    .map((entry) => entry.item)
}

function BrandLogoGroup({
  brands,
  ariaHidden,
  extraClassName,
  onLogoError,
}: {
  brands: readonly MarqueeBrandLogo[]
  ariaHidden?: boolean
  extraClassName?: string
  onLogoError: (logoSrc: string) => void
}) {
  return (
    <div
      aria-hidden={ariaHidden ? true : undefined}
      className={cn(
        'cf-marquee-group flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14',
        extraClassName,
      )}
    >
      {brands.map((brand) => (
        <span
          key={brand.id}
          className="group/logo inline-flex shrink-0 select-none items-center justify-center"
        >
          <img
            src={brand.logo}
            alt={ariaHidden ? '' : brand.name}
            decoding="async"
            draggable={false}
            onError={() => onLogoError(brand.logo)}
            className="pointer-events-none h-7 w-auto max-w-[110px] shrink-0 select-none object-contain grayscale opacity-70 mix-blend-multiply transition duration-300 group-hover/logo:grayscale-0 group-hover/logo:opacity-100 sm:h-9 sm:max-w-[140px]"
          />
        </span>
      ))}
    </div>
  )
}

export function BrandMarquee() {
  const [liveBrands, setLiveBrands] = useState<MarqueeBrandLogo[]>([])
  const [failedLogos, setFailedLogos] = useState<ReadonlySet<string>>(
    () => new Set(),
  )

  useEffect(() => {
    let active = true
    const sync = () => {
      void clubfolioService
        .listBrandOffers()
        .then((loadedOffers) => {
          if (!active) return
          const projected: MarqueeBrandLogo[] = []
          for (const offer of loadedOffers) {
            const key = resolveCanonicalBrandKey(offer.brandName)
            const name =
              CANONICAL_DISPLAY_NAME_BY_KEY.get(key) ?? offer.brandName
            const logo = sanitizeLogoSrc(
              CANONICAL_LOGO_BY_KEY.get(key) ?? offer.logoUrl,
            )
            if (!logo) continue
            projected.push({ id: offer.id, name, logo })
          }
          setLiveBrands(projected)
        })
        .catch(() => {
          // Keep static curated logos rendered cleanly on network errors
        })
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        sync()
      }
    }

    sync()
    window.addEventListener('clubfolio:brand-offers-updated', sync)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('clubfolio:brand-offers-updated', sync)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  const handleLogoError = useCallback((logoSrc: string) => {
    setFailedLogos((prev) => {
      if (prev.has(logoSrc)) return prev
      const next = new Set(prev)
      next.add(logoSrc)
      return next
    })
  }, [])

  const visibleLogos = useMemo(() => {
    return mergeBrandLogos(liveBrands).filter(
      (item) => !failedLogos.has(item.logo),
    )
  }, [liveBrands, failedLogos])

  if (visibleLogos.length === 0) {
    return null
  }

  // Ensure each 50% half spans wider than 2560px ultrawide screens (conservative ~92px min slot)
  const copiesPerHalf = Math.min(
    16,
    Math.max(1, Math.ceil(2600 / (visibleLogos.length * 92))),
  )
  const durationSeconds = copiesPerHalf * Math.max(24, visibleLogos.length * 3)
  const halfIndices = Array.from({ length: copiesPerHalf }, (_, idx) => idx)

  return (
    <div
      role="region"
      aria-label="Brands on Clubfolio"
      className="cf-marquee relative z-20 w-full shrink-0 bg-[#FFFFFF] py-2.5 sm:py-3"
    >
      <div className="relative w-full overflow-hidden">
        {/* Left & right pure gradient edge fades matching exact hero background (#FFFFFF) */}
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FFFFFF] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FFFFFF] to-transparent sm:w-24"
        />

        {/* Two identical 50% halves translating 0 -> -50% for a zero-gap seamless loop */}
        <div
          style={{ animationDuration: `${durationSeconds}s` }}
          className="cf-marquee-track flex w-max items-center will-change-transform"
        >
          <div className="cf-marquee-half flex shrink-0 items-center">
            {halfIndices.map((copyIndex) => (
              <BrandLogoGroup
                key={`a-${copyIndex}`}
                brands={visibleLogos}
                ariaHidden={copyIndex > 0}
                extraClassName={copyIndex > 0 ? 'cf-marquee-dup' : undefined}
                onLogoError={handleLogoError}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="cf-marquee-half cf-marquee-dup flex shrink-0 items-center"
          >
            {halfIndices.map((copyIndex) => (
              <BrandLogoGroup
                key={`b-${copyIndex}`}
                brands={visibleLogos}
                ariaHidden
                onLogoError={handleLogoError}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
