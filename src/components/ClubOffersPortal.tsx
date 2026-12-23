import {
  ArrowLeft,
  HelpCircle,
  LogOut,
  MapPin,
  Plus,
  Shield,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { COLLEGE_CITIES, type CollegeCity } from '../data/colleges'
import { CURATED_BRAND_PARTNERS } from '../data/curatedBrands'
import { useAudience } from '../hooks/useAudience'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { cn } from '../lib/cn'
import { clubfolioService } from '../services/api'
import {
  BRAND_CATEGORIES,
  type BrandOfferPublic,
} from '../types/marketplace'
import { AccountSettingsModal } from './AccountSettingsModal'
import { ClubfolioLogo } from './ClubfolioLogo'
import { MobileHeaderMenu, type MobileMenuItem } from './MobileHeaderMenu'
import { SearchInput } from './SearchInput'

function getBrandInitials(brandName: string): string {
  const words = brandName
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0] ?? 'CF').slice(0, 2).toUpperCase()
}

function BrandLogoSquare({
  brandName,
  logoUrl,
}: {
  brandName: string
  logoUrl?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(logoUrl) && failedSrc !== logoUrl
  const isAstraLogo = logoUrl === '/logos/astra-logo.svg'
  const isTrinityLogo = logoUrl === '/logos/trinity-fashion-logo.svg'
  const isMrPopMomoLogo = logoUrl === '/logos/mr-popmomo-logo.png'
  const isDominosLogo = logoUrl === '/logos/dominos-nerul-logo.png'
  const isAdventOutdoorLogo = logoUrl === '/logos/advent-outdoor-logo.png'
  const isCleanWhiteContainLogo =
    isTrinityLogo || isMrPopMomoLogo || isDominosLogo || isAdventOutdoorLogo

  return (
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] sm:h-14 sm:w-14',
        isAstraLogo
          ? 'bg-[#F7F3EA]'
          : isCleanWhiteContainLogo
            ? 'bg-[#FFFFFF] p-1'
            : 'bg-[#FAFAFA]',
      )}
    >
      {showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${brandName} logo`}
          width={56}
          height={56}
          decoding="async"
          onError={() => setFailedSrc(logoUrl)}
          className={cn(
            'h-full w-full',
            isAstraLogo || isCleanWhiteContainLogo
              ? 'object-contain'
              : 'object-cover',
          )}
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-sf-display text-sm font-bold tracking-tight text-[#0A0A0A]"
        >
          {getBrandInitials(brandName)}
        </span>
      )}
    </span>
  )
}

export function ClubOffersPortal() {
  const navigate = useNavigate()
  const { clearAudience } = useAudience()
  const { clubSession, brandSession, signOutClub, signOutBrand, deleteAccount } =
    useAuthSession()
  const handleBackToSelect = () => {
    clearAudience()
    navigate('/')
  }
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const [offers, setOffers] = useState<BrandOfferPublic[]>([])
  const [hasLoadedOffers, setHasLoadedOffers] = useState(false)
  const [cityFilter, setCityFilter] = useState<'all' | CollegeCity>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const isBrandPreview = !clubSession && Boolean(brandSession)
  const userEmail = (
    clubSession?.email ||
    clubSession?.studentEmail ||
    brandSession?.email ||
    ''
  )
    .trim()
    .toLowerCase()
  const userName = (
    clubSession?.name ||
    clubSession?.studentName ||
    brandSession?.companyName ||
    brandSession?.name ||
    'Club Lead'
  ).trim()

  useDocumentMeta({
    title: 'Partner Brand Offers | Clubfolio',
    description:
      'Compare active brand sponsorship offers and publish your Club Portfolio to match with campus sponsors on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (!clubSession && !brandSession) return
    let active = true
    const sync = () => {
      void clubfolioService.listBrandOffers().then((loadedOffers) => {
        if (!active) return
        setOffers(loadedOffers)
        setHasLoadedOffers(true)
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
  }, [clubSession, brandSession])

  const curatedOffers = useMemo<BrandOfferPublic[]>(() => {
    return CURATED_BRAND_PARTNERS.map((partner) => ({
      id: partner.id,
      brandName: partner.brandName,
      ...(partner.founder?.trim() ? { founder: partner.founder.trim() } : {}),
      ...(partner.location?.trim() ? { location: partner.location.trim() } : {}),
      category: partner.category,
      contributionType: partner.contributionType,
      targetCities: [...partner.targetCities],
      contributionSummary: partner.contributionSummary,
      deliverablesExpected: partner.deliverablesExpected,
      contributionDetails: partner.contributionSummary,
      deliverables: partner.deliverablesExpected,
      createdAt: 0,
      updatedAt: 0,
      logoUrl: partner.logoUrl,
      isCurated: true,
    }))
  }, [])

  const mergedOffers = useMemo(() => {
    const normalizeKey = (value: string) =>
      value.toLowerCase().replace(/[^a-z0-9]+/g, '')

    const resolveCanonicalBrandKey = (value: string): string => {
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
    const priorityRank = new Map(
      BRAND_PRIORITY_ORDER.map((key, index) => [key, index]),
    )

    const normalizeLiveOffer = (offer: BrandOfferPublic): BrandOfferPublic => {
      const key = resolveCanonicalBrandKey(offer.brandName)
      if (key === 'dominospizzanerul') {
        return {
          ...offer,
          brandName: "Domino's Pizza",
          location: 'Nerul, Navi Mumbai',
          logoUrl: '/logos/dominos-nerul-logo.png',
        }
      }
      if (key === 'wowmomobelapurfranchise') {
        return {
          ...offer,
          brandName: 'Wow! Momo',
          location: 'Belapur, Navi Mumbai',
          logoUrl: '/logos/wow-momo-logo.png',
        }
      }
      if (key === 'wowchinabelapurfranchise') {
        return {
          ...offer,
          brandName: 'WOW! China',
          location: 'Belapur, Navi Mumbai',
          logoUrl: '/logos/wow-china-logo.png',
        }
      }
      if (key === 'adventoutdoor') {
        return {
          ...offer,
          brandName: 'Advent Outdoor',
          logoUrl: '/logos/advent-outdoor-logo.png',
        }
      }
      if (key === 'curioventors') {
        return {
          ...offer,
          contributionType: 'Workshops',
          logoUrl: '/brands/curioventors.svg',
        }
      }
      if (key === 'mrpopmomo') {
        return {
          ...offer,
          logoUrl: '/logos/mr-popmomo-logo.png',
        }
      }
      if (key === 'trinityfashion') {
        return {
          ...offer,
          logoUrl: '/logos/trinity-fashion-logo.svg',
        }
      }
      return offer
    }

    const normalizedLive = offers.map(normalizeLiveOffer)
    const byId = new Set<string>()
    const byKey = new Set<string>()
    const combined: BrandOfferPublic[] = []

    // Prefer dynamic KV/D1 records when a curated partner also exists dynamically,
    // preventing duplicate cards while normalizing official names and logos above.
    const preferLiveCanonicalKeys = new Set([
      'dominospizzanerul',
      'wowmomobelapurfranchise',
      'wowchinabelapurfranchise',
      'mrpopmomo',
    ])

    const curatedByKey = new Map(
      curatedOffers.map((item) => [resolveCanonicalBrandKey(item.brandName), item]),
    )

    for (const offer of normalizedLive) {
      const key = resolveCanonicalBrandKey(offer.brandName)
      if (byId.has(offer.id) || byKey.has(key)) continue
      if (preferLiveCanonicalKeys.has(key) || !curatedByKey.has(key)) {
        byId.add(offer.id)
        byKey.add(key)
        combined.push(offer)
      }
    }

    for (const curated of curatedOffers) {
      const key = resolveCanonicalBrandKey(curated.brandName)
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
          priorityRank.get(resolveCanonicalBrandKey(item.brandName)) ??
          BRAND_PRIORITY_ORDER.length,
      }))
      .sort((a, b) => a.rank - b.rank || a.originalIndex - b.originalIndex)
      .map((entry) => entry.item)
  }, [curatedOffers, offers])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const hasActiveFilters =
    Boolean(normalizedQuery) || cityFilter !== 'all' || categoryFilter !== 'all'

  const filteredOffers = useMemo(() => {
    return mergedOffers.filter((offer) => {
      if (categoryFilter !== 'all' && offer.category !== categoryFilter) {
        return false
      }
      if (cityFilter !== 'all') {
        const targetLower = cityFilter.toLowerCase()
        const cities = Array.isArray(offer.targetCities) ? offer.targetCities : []
        const matchesCity = cities.some((city) => {
          const normalized = city.trim().toLowerCase()
          return normalized === 'all cities' || normalized === targetLower
        })
        if (!matchesCity) return false
      }
      if (normalizedQuery) {
        const searchable = [
          offer.brandName,
          offer.category,
          offer.location?.trim() || '',
          offer.contributionType,
          offer.contributionSummary ?? offer.contributionDetails ?? '',
          offer.deliverablesExpected ?? offer.deliverables ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!searchable.includes(normalizedQuery)) return false
      }
      return true
    })
  }, [mergedOffers, cityFilter, categoryFilter, normalizedQuery])

  const resetSearchAndFilters = () => {
    setSearchQuery('')
    setCityFilter('all')
    setCategoryFilter('all')
  }

  if (!clubSession && !brandSession) {
    return <Navigate to="/club/login" replace />
  }

  const mobileMenuItems: MobileMenuItem[] = isBrandPreview
    ? [
        {
          label: '← Back to Brand Portal',
          icon: <ArrowLeft className="h-4 w-4" />,
          tone: 'primary',
          onSelect: () => navigate('/?role=brand'),
        },
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label: '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackToSelect,
        },
        {
          label: 'Account & Privacy',
          icon: <Shield className="h-4 w-4" />,
          onSelect: () => setAccountModalOpen(true),
        },
        {
          label: 'Sign Out',
          icon: <LogOut className="h-4 w-4" />,
          tone: 'danger',
          dividerBefore: true,
          onSelect: () => {
            signOutBrand()
            navigate('/brand/login', { replace: true })
          },
        },
      ]
    : [
        {
          label: '+ Add / Manage Club Portfolio',
          icon: <Plus className="h-4 w-4" />,
          tone: 'primary',
          onSelect: () => navigate('/club/portfolio'),
        },
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label: '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackToSelect,
        },
        {
          label: 'Account & Privacy',
          icon: <Shield className="h-4 w-4" />,
          onSelect: () => setAccountModalOpen(true),
        },
        {
          label: 'Sign Out',
          icon: <LogOut className="h-4 w-4" />,
          tone: 'danger',
          dividerBefore: true,
          onSelect: () => {
            signOutClub()
            navigate('/club/login', { replace: true })
          },
        },
      ]

  const laptopDropdownItems: MobileMenuItem[] = mobileMenuItems.filter(
    (item) =>
      item.label !== '+ Add / Manage Club Portfolio' &&
      item.label !== '← Back to Brand Portal',
  )

  return (
    <div className="min-h-[100svh] overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A]">
      <header className="cf-safe-top sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[40px] shrink-0 items-center rounded-lg md:min-h-[44px]"
          >
            <ClubfolioLogo
              className="h-7 w-auto min-[375px]:h-8 lg:h-9 xl:h-11"
              decorative
            />
          </Link>

          <MobileHeaderMenu
            userName={userName}
            userEmail={userEmail}
            items={mobileMenuItems}
            triggerLabel="Menu"
            containerClassName="lg:hidden"
          />

          {/* Laptop header (1024px - 1279px): compact FAQs link + primary role CTA + Account / Menu dropdown */}
          <div className="hidden items-center gap-2.5 lg:flex xl:hidden">
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            {isBrandPreview ? (
              <Link
                to="/?role=brand"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <span>Back to Brand Portal</span>
              </Link>
            ) : (
              <Link
                to="/club/portfolio"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add / Manage Club Portfolio</span>
              </Link>
            )}

            <MobileHeaderMenu
              userName={userName}
              userEmail={userEmail}
              items={laptopDropdownItems}
              triggerLabel="Account / Menu"
              containerClassName="hidden lg:block xl:hidden"
            />
          </div>

          <div className="hidden min-w-0 items-center gap-2 xl:flex">
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            <span className="inline-flex min-w-0 max-w-[160px] items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] 2xl:max-w-[280px]">
              <span className="truncate">
                {userName}
                {userEmail ? (
                  <span className="hidden 2xl:inline">{` · ${userEmail}`}</span>
                ) : null}
              </span>
            </span>

            {isBrandPreview ? (
              <Link
                to="/?role=brand"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <span>Back to Brand Portal</span>
              </Link>
            ) : (
              <Link
                to="/club/portfolio"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add / Manage Club Portfolio</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Account &amp; Privacy</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isBrandPreview) {
                  signOutBrand()
                  navigate('/brand/login', { replace: true })
                } else {
                  signOutClub()
                  navigate('/club/login', { replace: true })
                }
              }}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={handleBackToSelect}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Role Select</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-8 lg:py-12">
        <div className="border-b border-[#E5E5E5] pb-6">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            For College Clubs &amp; Committees
          </p>
          <h1 className="mt-2 font-sf-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A]">
            Partner Brand Offers
          </h1>
          <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
            Compare brand cash budgets and goodies offers, then pitch your club
            for event funding.
          </p>
        </div>

        {/* City & Category Filters */}
        <div className="mt-6">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search brands, categories, or offers..."
              ariaLabel="Search partner brand offers"
              className="sm:max-w-md"
            />
            {hasActiveFilters && mergedOffers.length > 0 && (
              <p
                role="status"
                aria-live="polite"
                className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-medium text-[#525252]"
              >
                Showing {filteredOffers.length} of {mergedOffers.length}{' '}
                {mergedOffers.length === 1 ? 'brand' : 'brands'}
              </p>
            )}
          </div>

          {/* Mobile (< 768px): clean single-row horizontal scroll strips with fade cue */}
          <div className="space-y-2 md:hidden">
            <div
              role="tablist"
              aria-label="Filter offers by city"
              className="cf-no-scrollbar cf-filter-scroll-mask flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 pr-6 snap-x"
            >
              <button
                type="button"
                role="tab"
                aria-selected={cityFilter === 'all'}
                onClick={() => setCityFilter('all')}
                className={cn(
                  'min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                  cityFilter === 'all'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252]',
                )}
              >
                All Cities
              </button>
              {COLLEGE_CITIES.map((city) => {
                const active = cityFilter === city
                return (
                  <button
                    key={city}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCityFilter(city)}
                    className={cn(
                      'min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF]'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252]',
                    )}
                  >
                    {city}
                  </button>
                )
              })}
            </div>

            <div
              role="tablist"
              aria-label="Filter offers by brand category"
              className="cf-no-scrollbar cf-filter-scroll-mask flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 pr-6 snap-x"
            >
              <button
                type="button"
                role="tab"
                aria-selected={categoryFilter === 'all'}
                onClick={() => setCategoryFilter('all')}
                className={cn(
                  'min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                  categoryFilter === 'all'
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]',
                )}
              >
                All Categories
              </button>
              {BRAND_CATEGORIES.map((category) => {
                const active = categoryFilter === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(category)}
                    className={cn(
                      'min-h-[36px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                        : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]',
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="hidden space-y-3 md:flex md:flex-col">
            <div
              role="tablist"
              aria-label="Filter offers by city"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={cityFilter === 'all'}
                onClick={() => setCityFilter('all')}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border font-sf-rounded text-xs font-semibold transition-colors',
                  cityFilter === 'all'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] px-3.5 py-1.5 text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                    : 'border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
                )}
              >
                All Cities
              </button>
              {COLLEGE_CITIES.map((city) => {
                const active = cityFilter === city
                return (
                  <button
                    key={city}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCityFilter(city)}
                    className={cn(
                      'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
                    )}
                  >
                    {city}
                  </button>
                )
              })}
            </div>

            <div
              role="tablist"
              aria-label="Filter offers by brand category"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={categoryFilter === 'all'}
                onClick={() => setCategoryFilter('all')}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1 font-sf-rounded text-xs font-semibold transition-colors',
                  categoryFilter === 'all'
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]',
                )}
              >
                All Categories
              </button>
              {BRAND_CATEGORIES.map((category) => {
                const active = categoryFilter === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(category)}
                    className={cn(
                      'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                        : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]',
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Brand Offers Grid or Clean Empty State */}
        <section className="mt-8">
          {!hasLoadedOffers && mergedOffers.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252]">
              Loading active brand sponsorship offers...
            </div>
          ) : mergedOffers.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center sm:p-10">
              <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
                No partner brand offers are live yet.
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg font-sf-text text-sm leading-relaxed text-[#525252]">
                List your club portfolio now so visiting brands can fund and
                sponsor your upcoming campus events.
              </p>
              <Link
                to="/club/portfolio"
                className="mt-6 inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add / Manage Club Portfolio</span>
              </Link>
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center">
              <p className="font-sf-display text-base font-bold text-[#0A0A0A]">
                No matching brands found
              </p>
              <p className="mt-1.5 font-sf-text text-xs leading-relaxed text-[#525252] sm:text-sm">
                Try a different keyword or clear your active filters to see all partner brand offers.
              </p>
              <button
                type="button"
                onClick={resetSearchAndFilters}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
              >
                Reset search &amp; filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {filteredOffers.map((offer, idx) => (
                <article
                  key={offer.id}
                  className="isolate flex h-full min-w-0 flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#525252]">
                        # {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span className="shrink-0 whitespace-nowrap rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] sm:text-[11px]">
                          {offer.category}
                        </span>
                        <span className="shrink-0 whitespace-nowrap rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-0.5 font-sf-rounded text-[10px] font-semibold text-[#0A0A0A] sm:text-[11px]">
                          {offer.contributionType}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <BrandLogoSquare
                        brandName={offer.brandName}
                        logoUrl={offer.logoUrl}
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-sf-display text-base font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] sm:text-lg">
                          {offer.brandName}
                        </h2>
                        {offer.founder?.trim() ? (
                          <p className="mt-0.5 text-xs font-medium text-[#525252]">
                            Founded by {offer.founder.trim()}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {offer.location?.trim() ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#525252]">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[#525252]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate">
                          {offer.location.trim()}
                        </span>
                      </p>
                    ) : null}

                    <div className="mt-4 space-y-3 border-t border-[#E5E5E5] pt-3.5">
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                          What We Contribute
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#0A0A0A]">
                          {offer.contributionSummary ?? offer.contributionDetails}
                        </p>
                      </div>
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                          Deliverables Expected from Club
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#525252]">
                          {offer.deliverablesExpected ?? offer.deliverables}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={userEmail}
        roleLabel={isBrandPreview ? 'Brand Partner' : 'Club Lead'}
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <footer className="cf-safe-bottom border-t border-[#E5E5E5] bg-[#FAFAFA]">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-3 px-4 py-6 text-center text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
          <p className="cf-wrap-anywhere min-w-0">
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:contact@clubfolio.in"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              contact@clubfolio.in
            </a>
          </p>
          <nav aria-label="Footer policies" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
            <Link to="/faq" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              FAQs
            </Link>
            <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
