import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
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
  readonly solidLogoBg?: boolean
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
  'icypopps',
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
  ['icypopps', '/logos/icy-popps.png'],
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
      return [
        {
          id: partner.id,
          name: partner.brandName,
          logo,
          ...(partner.solidLogoBg ? { solidLogoBg: true } : {}),
        },
      ]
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
            projected.push({
              id: offer.id,
              name,
              logo,
              ...(key === 'icypopps' || offer.solidLogoBg
                ? { solidLogoBg: true }
                : {}),
            })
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

  const baseLogos = useMemo(() => {
    return mergeBrandLogos(liveBrands).filter(
      (item) => !failedLogos.has(item.logo),
    )
  }, [liveBrands, failedLogos])

  if (baseLogos.length === 0) {
    return null
  }

  // Repeat baseLogos as an exact multiple when < 5 so each half fills the 5-logo frame
  const repeatCount =
    baseLogos.length < 5 ? Math.ceil(5 / baseLogos.length) : 1
  const halfLogos: MarqueeBrandLogo[] = []
  for (let rep = 0; rep < repeatCount; rep += 1) {
    for (const item of baseLogos) {
      halfLogos.push(item)
    }
  }

  const durationSeconds = Math.max(18, halfLogos.length * 3.5)
  const trackStyle = {
    '--cf-marquee-count': String(halfLogos.length),
    animationDuration: `${durationSeconds}s`,
  } as CSSProperties

  return (
    <section
      aria-label="Brands on Clubfolio"
      className="cf-marquee relative z-10 w-full border-t border-neutral-100 bg-[#FFFFFF] py-10 sm:py-14"
    >
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden xl:max-w-7xl">
        {/* Thin left/right pure gradient edge fades matching exact band background (#FFFFFF) */}
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-[#FFFFFF] to-transparent sm:w-8"
        />
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-[#FFFFFF] to-transparent sm:w-8"
        />

        {/* Track keeps width: 100% (never w-max) so 20% / 33.3333% child widths stay exact */}
        <div style={trackStyle} className="cf-marquee-track">
          {halfLogos.map((brand, index) => {
            const isRepeatedBase = index >= baseLogos.length
            return (
              <div
                key={`a-${index}-${brand.id}`}
                aria-hidden={isRepeatedBase ? true : undefined}
                className={cn(
                  'cf-marquee-slot flex items-center justify-center px-4 sm:px-6',
                  isRepeatedBase && 'cf-marquee-dup',
                )}
              >
                <span className="flex h-14 w-full max-w-[clamp(96px,14vw,176px)] select-none items-center justify-center sm:h-16 lg:h-20">
                  <img
                    src={brand.logo}
                    alt={isRepeatedBase ? '' : brand.name}
                    decoding="async"
                    draggable={false}
                    onError={() => handleLogoError(brand.logo)}
                    className={cn(
                      'pointer-events-none h-auto max-h-full w-auto max-w-full select-none object-contain opacity-100',
                      brand.solidLogoBg
                        ? 'rounded-xl sm:rounded-2xl'
                        : 'mix-blend-multiply',
                    )}
                  />
                </span>
              </div>
            )
          })}
          {halfLogos.map((brand, index) => (
            <div
              key={`b-${index}-${brand.id}`}
              aria-hidden="true"
              className="cf-marquee-slot cf-marquee-dup flex items-center justify-center px-4 sm:px-6"
            >
              <span className="flex h-14 w-full max-w-[clamp(96px,14vw,176px)] select-none items-center justify-center sm:h-16 lg:h-20">
                <img
                  src={brand.logo}
                  alt=""
                  decoding="async"
                  draggable={false}
                  onError={() => handleLogoError(brand.logo)}
                  className={cn(
                    'pointer-events-none h-auto max-h-full w-auto max-w-full select-none object-contain opacity-100',
                    brand.solidLogoBg
                      ? 'rounded-xl sm:rounded-2xl'
                      : 'mix-blend-multiply',
                  )}
                />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
