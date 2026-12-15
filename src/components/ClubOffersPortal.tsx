import {
  ArrowLeft,
  HelpCircle,
  LogOut,
  Plus,
  Shield,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { COLLEGE_CITIES, type CollegeCity } from '../data/colleges'
import { CURATED_BRAND_PARTNERS } from '../data/curatedBrands'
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

function AstraEmblemSvg({ brandName }: { brandName: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${brandName} logo`}
      className="h-full w-full"
    >
      <rect width="64" height="64" fill="#F6F1E7" />
      {/* Curved necklace arcs meeting the pendant bail */}
      <path
        d="M8 6 C14 15, 22 19.5, 32 19.5 C42 19.5, 50 15, 56 6"
        fill="none"
        stroke="#231A14"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M15 6 C20 13, 25.5 16.5, 32 16.5 C38.5 16.5, 44 13, 49 6"
        fill="none"
        stroke="#231A14"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <circle cx="32" cy="19.5" r="1.75" fill="#231A14" />

      {/* Geometric 5-petal lotus pendant */}
      <path
        d="M32 21.5 C34.6 25.4, 34.8 30.8, 32 34.4 C29.2 30.8, 29.4 25.4, 32 21.5 Z"
        fill="#231A14"
      />
      <path
        d="M29.4 33.8 C25.2 31.3, 23.2 26.8, 24.4 23.2 C27.8 25.2, 29.9 29.2, 29.4 33.8 Z"
        fill="#231A14"
      />
      <path
        d="M34.6 33.8 C38.8 31.3, 40.8 26.8, 39.6 23.2 C36.2 25.2, 34.1 29.2, 34.6 33.8 Z"
        fill="#231A14"
      />
      <path
        d="M27.8 35.1 C22.5 34.5, 18.6 31.4, 18.2 27.6 C22.2 28.2, 26.1 31.1, 27.8 35.1 Z"
        fill="#231A14"
      />
      <path
        d="M36.2 35.1 C41.5 34.5, 45.4 31.4, 45.8 27.6 C41.8 28.2, 37.9 31.1, 36.2 35.1 Z"
        fill="#231A14"
      />
      <path
        d="M26.5 36.5 Q32 38.8 37.5 36.5 Q34.5 39.8 32 40.2 Q29.5 39.8 26.5 36.5 Z"
        fill="#231A14"
      />

      {/* Clean serif ASTRA wordmark */}
      <text
        x="32"
        y="53.5"
        textAnchor="middle"
        fill="#231A14"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="10.2"
        fontWeight="700"
        letterSpacing="1.7"
      >
        ASTRA
      </text>
    </svg>
  )
}

function BrandLogoSquare({
  brandId,
  brandName,
  logoUrl,
}: {
  brandId?: string
  brandName: string
  logoUrl?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(logoUrl) && failedSrc !== logoUrl

  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] sm:h-14 sm:w-14">
      {brandId === 'brand-astra' ? (
        <AstraEmblemSvg brandName={brandName} />
      ) : showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${brandName} logo`}
          width={56}
          height={56}
          decoding="async"
          onError={() => setFailedSrc(logoUrl)}
          className="h-full w-full object-cover"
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
  const { clubSession, brandSession, signOutClub, signOutBrand, deleteAccount } =
    useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const [offers, setOffers] = useState<BrandOfferPublic[]>([])
  const [hasLoadedOffers, setHasLoadedOffers] = useState(false)
  const [cityFilter, setCityFilter] = useState<'all' | CollegeCity>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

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
      websiteUrl: partner.websiteUrl,
      instagramUrl: partner.instagramUrl,
      isCurated: true,
    }))
  }, [])

  const mergedOffers = useMemo(() => {
    const seenIds = new Set(curatedOffers.map((item) => item.id))
    const liveOnly = offers.filter((offer) => !seenIds.has(offer.id))
    return [...curatedOffers, ...liveOnly]
  }, [curatedOffers, offers])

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
      return true
    })
  }, [mergedOffers, cityFilter, categoryFilter])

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
          onSelect: () => navigate('/'),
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
          onSelect: () => navigate('/'),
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
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 min-[375px]:px-4 md:px-6 lg:px-8">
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
            <span className="inline-flex max-w-full items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8]">
              <span className="max-w-[210px] truncate sm:max-w-xs">
                {userName}
                {userEmail ? ` · ${userEmail}` : ''}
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
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-8 min-[375px]:px-4 md:px-6 md:py-10 lg:px-8 lg:py-12">
        <div className="border-b border-[#E5E5E5] pb-6">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            For College Clubs &amp; Committees
          </p>
          <h1 className="mt-2 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl">
            Partner Brand Offers
          </h1>
          <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
            Compare brand cash budgets and goodies offers, then pitch your club
            for event funding.
          </p>
        </div>

        {/* City & Category Filters */}
        <div className="mt-6">
          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:hidden">
            <select
              aria-label="Filter offers by city"
              value={cityFilter}
              onChange={(e) =>
                setCityFilter(e.target.value as 'all' | CollegeCity)
              }
              className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-text text-base text-[#0A0A0A] sm:text-sm"
            >
              <option value="all">All Cities</option>
              {COLLEGE_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter offers by brand category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-text text-base text-[#0A0A0A] sm:text-sm"
            >
              <option value="all">All Categories</option>
              {BRAND_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden space-y-3 lg:flex lg:flex-col">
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
            <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-center text-sm text-[#525252]">
              No brand offers match the selected city or category filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4 lg:grid-cols-3 lg:gap-5">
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
                        brandId={offer.id}
                        brandName={offer.brandName}
                        logoUrl={offer.logoUrl}
                      />
                      <div className="min-w-0">
                        {(() => {
                          const targetUrl =
                            offer.websiteUrl &&
                            offer.websiteUrl.startsWith('https://')
                              ? offer.websiteUrl
                              : offer.instagramUrl &&
                                  offer.instagramUrl.startsWith('https://')
                                ? offer.instagramUrl
                                : undefined
                          return (
                            <h2 className="break-words font-sf-display text-base font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] sm:text-lg">
                              {targetUrl ? (
                                <a
                                  href={targetUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="transition-colors hover:text-[#1D4ED8] hover:underline underline-offset-4"
                                >
                                  {offer.brandName}
                                </a>
                              ) : (
                                offer.brandName
                              )}
                            </h2>
                          )
                        })()}
                      </div>
                    </div>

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

      <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-3 py-6 min-[375px]:px-4 md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between">
          <p className="cf-wrap-anywhere min-w-0">
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:clubfolio01@gmail.com"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              clubfolio01@gmail.com
            </a>
          </p>
          <nav aria-label="Footer policies" className="flex flex-wrap items-center gap-4">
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
