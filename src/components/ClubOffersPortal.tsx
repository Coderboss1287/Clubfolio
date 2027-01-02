import {
  AlertCircle,
  ArrowLeft,
  Building2,
  HelpCircle,
  MapPin,
  Plus,
  SearchX,
  Shield,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CURATED_BRAND_PARTNERS } from '../data/curatedBrands'
import { useAudience } from '../hooks/useAudience'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { cn } from '../lib/cn'
import { normalizeContributionType } from '../lib/contributionTypes'
import { clubfolioService } from '../services/api'
import type { BrandOfferPublic } from '../types/marketplace'
import { AccountSettingsModal } from './AccountSettingsModal'
import { ClubfolioLogo } from './ClubfolioLogo'
import { EmptyState } from './EmptyState'
import {
  PortalSidebar,
  type PortalSidebarAction,
  type PortalSidebarNavItem,
} from './PortalSidebar'
import { SearchInput } from './SearchInput'
import { BrandOfferGridSkeleton } from './Skeletons'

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
  solidLogoBg = false,
  lazy = false,
}: {
  brandName: string
  logoUrl?: string
  solidLogoBg?: boolean
  lazy?: boolean
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(logoUrl) && failedSrc !== logoUrl
  const isAstraLogo = logoUrl === '/logos/astra-logo.svg'
  const isTrinityLogo = logoUrl === '/logos/trinity-fashion-logo.svg'
  const isMrPopMomoLogo =
    logoUrl === '/logos/mr-popmomo-logo.webp' ||
    logoUrl === '/logos/mr-popmomo-logo.png'
  const isDominosLogo =
    logoUrl === '/logos/dominos-nerul-logo.webp' ||
    logoUrl === '/logos/dominos-nerul-logo.png'
  const isAdventOutdoorLogo =
    logoUrl === '/logos/advent-outdoor-logo.webp' ||
    logoUrl === '/logos/advent-outdoor-logo.png'
  const isOatBuddyLogo =
    logoUrl === '/logos/oatbuddy-logo.webp' ||
    logoUrl === '/logos/oatbuddy-logo.png'
  const isCleanWhiteContainLogo =
    isTrinityLogo ||
    isMrPopMomoLogo ||
    isDominosLogo ||
    isAdventOutdoorLogo ||
    isOatBuddyLogo

  return (
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] dark:border-white/15 sm:h-14 sm:w-14',
        solidLogoBg
          ? 'p-0'
          : isAstraLogo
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
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
          onError={() => setFailedSrc(logoUrl)}
          className={cn(
            'h-full w-full',
            solidLogoBg
              ? 'object-cover opacity-100'
              : isAstraLogo || isCleanWhiteContainLogo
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
  const { clubSession, brandSession, isAuthenticated, isLoading, signOutClub, signOutBrand, deleteAccount } =
    useAuthSession()
  const handleBackToSelect = () => {
    clearAudience()
    navigate('/')
  }
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const [offers, setOffers] = useState<BrandOfferPublic[]>([])
  const [hasLoadedOffers, setHasLoadedOffers] = useState(false)
  const [offersError, setOffersError] = useState<string | null>(null)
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

  const fetchOffers = useCallback(async (isActive?: () => boolean) => {
    try {
      const loadedOffers = await clubfolioService.listBrandOffers({
        throwOnError: true,
      })
      if (isActive && !isActive()) return
      setOffers(loadedOffers)
      setOffersError(null)
    } catch {
      if (isActive && !isActive()) return
      setOffersError("Couldn't refresh live partner offers. Check your connection and try again.")
    } finally {
      if (!isActive || isActive()) {
        setHasLoadedOffers(true)
      }
    }
  }, [])

  useEffect(() => {
    if (!clubSession && !brandSession) return
    let active = true
    const sync = () => {
      void fetchOffers(() => active)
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
  }, [clubSession, brandSession, fetchOffers])

  const curatedOffers = useMemo<BrandOfferPublic[]>(() => {
    return CURATED_BRAND_PARTNERS.map((partner) => ({
      id: partner.id,
      brandName: partner.brandName,
      ...(partner.founder?.trim() ? { founder: partner.founder.trim() } : {}),
      ...(partner.location?.trim() ? { location: partner.location.trim() } : {}),
      category: partner.category,
      contributionType: normalizeContributionType(partner.contributionType),
      targetCities: [...partner.targetCities],
      contributionSummary: partner.contributionSummary,
      deliverablesExpected: partner.deliverablesExpected,
      contributionDetails: partner.contributionSummary,
      deliverables: partner.deliverablesExpected,
      createdAt: 0,
      updatedAt: 0,
      logoUrl: partner.logoUrl,
      ...(partner.solidLogoBg ? { solidLogoBg: true } : {}),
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
      'oatbuddy',
      'mrpopmomo',
      'sipeatup',
      'townofmomos',
      'trinityfashion',
      'icypopps',
    ]
    const priorityRank = new Map(
      BRAND_PRIORITY_ORDER.map((key, index) => [key, index]),
    )

    const normalizeLiveOffer = (offer: BrandOfferPublic): BrandOfferPublic => {
      const normalizedContributionType = normalizeContributionType(
        offer.contributionType,
      )
      const baseOffer: BrandOfferPublic = {
        ...offer,
        contributionType: normalizedContributionType,
      }
      const key = resolveCanonicalBrandKey(offer.brandName)
      if (key === 'dominospizzanerul') {
        return {
          ...baseOffer,
          brandName: "Domino's Pizza",
          location: 'Nerul, Navi Mumbai',
          logoUrl: '/logos/dominos-nerul-logo.webp',
        }
      }
      if (key === 'wowmomobelapurfranchise') {
        return {
          ...baseOffer,
          brandName: 'Wow! Momo',
          location: 'Belapur, Navi Mumbai',
          logoUrl: '/logos/wow-momo-logo.webp',
        }
      }
      if (key === 'wowchinabelapurfranchise') {
        return {
          ...baseOffer,
          brandName: 'WOW! China',
          location: 'Belapur, Navi Mumbai',
          logoUrl: '/logos/wow-china-logo.webp',
        }
      }
      if (key === 'adventoutdoor') {
        return {
          ...baseOffer,
          brandName: 'Advent Outdoor',
          logoUrl: '/logos/advent-outdoor-logo.webp',
        }
      }
      if (key === 'curioventors') {
        return {
          ...baseOffer,
          contributionType: normalizeContributionType(
            baseOffer.contributionType || 'Workshop / Internship',
          ),
          logoUrl: '/brands/curioventors.svg',
        }
      }
      if (key === 'oatbuddy') {
        return {
          ...baseOffer,
          brandName: 'OatBuddy',
          logoUrl: '/logos/oatbuddy-logo.webp',
        }
      }
      if (key === 'mrpopmomo') {
        return {
          ...baseOffer,
          logoUrl: '/logos/mr-popmomo-logo.webp',
        }
      }
      if (key === 'trinityfashion') {
        return {
          ...baseOffer,
          logoUrl: '/logos/trinity-fashion-logo.svg',
        }
      }
      return baseOffer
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
      'oatbuddy',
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

  const filteredOffers = useMemo(() => {
    if (!normalizedQuery) return mergedOffers
    return mergedOffers.filter((offer) => {
      const searchable = [
        offer.brandName,
        offer.category,
        offer.location?.trim() || '',
        ...(Array.isArray(offer.targetCities) ? offer.targetCities : []),
        offer.contributionType,
        offer.contributionSummary ?? offer.contributionDetails ?? '',
        offer.deliverablesExpected ?? offer.deliverables ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return searchable.includes(normalizedQuery)
    })
  }, [mergedOffers, normalizedQuery])

  if (isLoading && !isAuthenticated) {
    return <div className="min-h-[100svh] bg-[#FFFFFF] dark:bg-[#0B0F17]" aria-busy="true" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/club/login" replace />
  }

  const primaryAction: PortalSidebarAction = isBrandPreview
    ? {
        label: 'Back to Brand Portal',
        icon: <ArrowLeft className="h-4 w-4" />,
        to: '/?role=brand',
      }
    : {
        label: 'Add / Manage Club Portfolio',
        icon: <Plus className="h-4 w-4" />,
        to: '/club/portfolio',
      }

  const navItems: PortalSidebarNavItem[] = [
    {
      label: 'Back to Role Select',
      icon: <ArrowLeft className="h-4 w-4" />,
      onClick: handleBackToSelect,
    },
    {
      label: 'FAQs',
      icon: <HelpCircle className="h-4 w-4" />,
      to: '/faq',
    },
    {
      label: 'Account & Privacy',
      icon: <Shield className="h-4 w-4" />,
      onClick: () => setAccountModalOpen(true),
    },
  ]

  const footer = (
    <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-[#525252] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
        <p className="cf-wrap-anywhere min-w-0">
          ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
          <a
            href="mailto:contact@clubfolio.in"
            className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
          >
            contact@clubfolio.in
          </a>
        </p>
        <nav aria-label="Footer policies" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
          <Link to="/faq" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            FAQs
          </Link>
          <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            Privacy Policy
          </Link>
          <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            Terms of Service
          </Link>
          <Link
            to="/sponsorship-policy"
            className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
          >
            Sponsorship Policy
          </Link>
        </nav>
      </div>
    </footer>
  )

  return (
    <>
      <PortalSidebar
        logo={
          <ClubfolioLogo
            className="h-7 w-auto min-[375px]:h-8 lg:h-9"
            decorative
          />
        }
        logoTo="/"
        logoAriaLabel="Clubfolio Home"
        primaryAction={primaryAction}
        navItems={navItems}
        userName={userName}
        userEmail={userEmail}
        signOut={{
          label: 'Sign Out / Switch Account',
          onClick: () => {
            if (isBrandPreview) {
              signOutBrand()
              navigate('/brand/login', { replace: true })
            } else {
              signOutClub()
              navigate('/club/login', { replace: true })
            }
          },
        }}
        shellClassName="bg-[#FFFFFF] dark:bg-[#0B0F17]"
        footer={footer}
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="border-b border-[#E5E5E5] pb-6 dark:border-white/[0.08]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#60A5FA]">
              For College Clubs &amp; Committees
            </p>
            <h1 className="mt-2 font-sf-display text-[clamp(1.5rem,4vw,2.25rem)] font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              Partner Brand Offers
            </h1>
            <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8] sm:text-base">
              Compare brand cash budgets and goodies offers, then pitch your club
              for event funding.
            </p>
          </div>

        {/* Search Bar */}
        <div className="mt-6 flex flex-col gap-2">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search brands, categories, or offers..."
            ariaLabel="Search partner brand offers"
          />
          {normalizedQuery && mergedOffers.length > 0 && (
            <p
              role="status"
              aria-live="polite"
              className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-medium text-[#525252] dark:text-[#94A3B8]"
            >
              Showing {filteredOffers.length} of {mergedOffers.length}{' '}
              {mergedOffers.length === 1 ? 'brand' : 'brands'}
            </p>
          )}
        </div>

        {/* Brand Offers Grid or Clean Empty / Error State */}
        <section className="mt-6 space-y-4">
          {offersError && mergedOffers.length > 0 && (
            <EmptyState
              tone="error"
              compact
              icon={<AlertCircle className="h-4 w-4" />}
              title="Couldn't load live partner offers"
              description={offersError}
              action={{ label: 'Retry', onClick: () => void fetchOffers() }}
            />
          )}
          {!hasLoadedOffers && mergedOffers.length === 0 ? (
            <BrandOfferGridSkeleton count={6} />
          ) : offersError && mergedOffers.length === 0 ? (
            <EmptyState
              tone="error"
              icon={<AlertCircle className="h-5 w-5" />}
              title="Couldn't load partner offers"
              description={offersError}
              action={{ label: 'Retry', onClick: () => void fetchOffers() }}
            />
          ) : mergedOffers.length === 0 ? (
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="No partner brand offers are live yet"
              description="List your club portfolio now so visiting brands can fund and sponsor your upcoming campus events."
              action={{
                label: 'Add / Manage Club Portfolio',
                to: '/club/portfolio',
              }}
              className="max-w-2xl"
            />
          ) : filteredOffers.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-5 w-5" />}
              title="No matching brands found"
              description={`No partner offers matched "${searchQuery.trim()}". Try another keyword or reset your search.`}
              action={{
                label: 'Reset search',
                onClick: () => setSearchQuery(''),
              }}
              className="max-w-lg"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3 xl:gap-6">
              {filteredOffers.map((offer, idx) => (
                <article
                  key={offer.id}
                  className="isolate flex h-full min-w-0 flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="cf-tabular-code shrink-0 whitespace-nowrap font-sf-rounded text-xs font-bold text-[#525252] dark:text-[#94A3B8]">
                        # {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="max-w-full truncate rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#1E293B] dark:text-[#60A5FA] sm:text-[11px]">
                        {offer.category}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <BrandLogoSquare
                        brandName={offer.brandName}
                        logoUrl={offer.logoUrl}
                        solidLogoBg={offer.solidLogoBg}
                        lazy={idx >= 6}
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-sf-display text-base font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-lg">
                          {offer.brandName}
                        </h2>
                        {offer.founder?.trim() ? (
                          <p className="mt-0.5 text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
                            Founded by {offer.founder.trim()}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {offer.location?.trim() ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[#525252] dark:text-[#94A3B8]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate">
                          {offer.location.trim()}
                        </span>
                      </p>
                    ) : null}

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="max-w-full break-words whitespace-normal rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-0.5 font-sf-rounded text-[10px] font-semibold leading-snug text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#0D121B] dark:text-[#E2E8F0] sm:text-[11px]">
                        {normalizeContributionType(offer.contributionType)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-[#E5E5E5] pt-3.5 dark:border-white/[0.08]">
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                          What We Contribute
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                          {offer.contributionSummary ?? offer.contributionDetails}
                        </p>
                      </div>
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                          Deliverables Expected from Club
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#525252] dark:text-[#94A3B8]">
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
        </div>
      </PortalSidebar>

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={userEmail}
        roleLabel={isBrandPreview ? 'Brand Partner' : 'Club Lead'}
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />
    </>
  )
}
