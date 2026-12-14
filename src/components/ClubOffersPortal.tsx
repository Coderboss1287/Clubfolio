import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LogOut,
  MapPin,
  Plus,
  Shield,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { COLLEGE_CITIES, COLLEGES, type CollegeCity } from '../data/colleges'
import { CURATED_BRAND_PARTNERS } from '../data/curatedBrands'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { cn } from '../lib/cn'
import { clubfolioService } from '../services/api'
import {
  BRAND_CATEGORIES,
  type BrandOfferPublic,
} from '../types/marketplace'
import type { ClubPortfolioPrivate } from '../types/portfolio'
import { AccountSettingsModal } from './AccountSettingsModal'
import { ClubfolioLogo } from './ClubfolioLogo'
import { useToast } from './ui/toastContext'

function resolveCollegeName(collegeSlug: string): string {
  return COLLEGES.find((c) => c.id === collegeSlug)?.name ?? collegeSlug
}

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

  return (
    <span className="flex h-12 w-12 aspect-square shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
      {showImage && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${brandName} logo`}
          width={48}
          height={48}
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

function PitchBrandModal({
  offer,
  myClubs,
  clubEmail,
  onClose,
}: {
  offer: BrandOfferPublic
  myClubs: ClubPortfolioPrivate[]
  clubEmail: string
  onClose: () => void
}) {
  const { showToast } = useToast()
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(true, onClose, dialogRef)
  const [selectedClubId, setSelectedClubId] = useState(
    () => myClubs[0]?.id ?? '',
  )
  const [message, setMessage] = useState('')
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const selectedClub =
    myClubs.find((c) => c.id === selectedClubId) ?? myClubs[0]
  const resolvedCollege = selectedClub
    ? resolveCollegeName(selectedClub.collegeSlug)
    : ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!selectedClub) {
      setErrorMsg('Select one of your registered clubs.')
      return
    }
    if (message.trim().length < 10) {
      setErrorMsg('Write a short pitch message (at least 10 characters).')
      return
    }
    if (!eligibilityConfirmed) {
      setErrorMsg('Please confirm you are 18+ and an authorized club representative.')
      return
    }

    setSubmitting(true)
    const res = await clubfolioService.submitBrandPitch({
      brandOfferId: offer.id,
      brandName: offer.brandName,
      clubId: selectedClub.id,
      clubName: selectedClub.clubName,
      collegeName: resolvedCollege,
      clubEmail,
      message: message.trim(),
      eligibilityConfirmed: true,
    })
    setSubmitting(false)

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Unable to send pitch right now.')
      return
    }

    setSubmitted(true)
    showToast({
      title: `Pitch sent to ${offer.brandName}`,
      description: 'Your club portfolio pitch has been recorded.',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pitch-modal-title"
        tabIndex={-1}
        className="isolate max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-[#0A0A0A]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <p className="cf-tabular-code font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              {offer.category} · {offer.budgetRange || offer.contributionType}
            </p>
            <h2
              id="pitch-modal-title"
              className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]"
            >
              Pitch to {offer.brandName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {myClubs.length === 0 ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 font-sf-display text-base font-bold text-[#0A0A0A]">
              Complete your Club Portfolio first before pitching to partner
              brands.
            </p>
            <p className="mt-2 text-xs text-[#525252]">
              Register your club details and upcoming event portfolio so brands
              can review your reach.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] hover:text-[#0A0A0A]"
              >
                Cancel
              </button>
              <Link
                to="/club/portfolio"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add Club Portfolio</span>
              </Link>
            </div>
          </div>
        ) : submitted ? (
          <div className="py-7 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-sf-display text-base font-bold text-[#0A0A0A]">
              Pitch Submitted
            </h3>
            <p className="mt-2 text-xs text-[#525252]">
              Your pitch from {selectedClub?.clubName} ({resolvedCollege}) has
              been sent for {offer.brandName}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {errorMsg && (
              <p
                role="alert"
                className="cf-wrap-anywhere rounded-lg border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B]"
              >
                {errorMsg}
              </p>
            )}

            {myClubs.length === 1 && selectedClub ? (
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  Pitching As
                </p>
                <p className="mt-1 font-sf-display text-base font-bold text-[#0A0A0A]">
                  {selectedClub.clubName}
                </p>
                <p className="text-xs text-[#525252]">{resolvedCollege}</p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="pitch-club-select"
                  className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
                >
                  Select Your Club <span className="text-[#991B1B]">*</span>
                </label>
                <select
                  id="pitch-club-select"
                  value={selectedClubId}
                  onChange={(e) => setSelectedClubId(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#0A0A0A] focus:border-[#1D4ED8]"
                >
                  {myClubs.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.clubName} ({resolveCollegeName(club.collegeSlug)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="pitch-message"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
              >
                Pitch Message <span className="text-[#991B1B]">*</span>
              </label>
              <textarea
                id="pitch-message"
                rows={4}
                aria-invalid={Boolean(errorMsg && message.trim().length < 10)}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  setErrorMsg(null)
                }}
                placeholder=""
                className="w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#0A0A0A] focus:border-[#1D4ED8]"
                required
              />
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 text-xs text-[#404040]">
              <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Offer Terms &amp; Fee Summary
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span>Brand Contribution ({offer.contributionType})</span>
                <span className="cf-tabular-code font-sf-rounded font-bold text-[#0A0A0A]">
                  {offer.budgetRange || offer.contributionType}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span>Clubfolio Platform Fee</span>
                <span className="cf-tabular-code font-sf-rounded font-bold text-[#15803D]">
                  ₹0 (Direct Club–Brand Partnership)
                </span>
              </div>
            </div>

            <label
              htmlFor="pitch-eligibility"
              className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3 text-xs text-[#404040]"
            >
              <input
                id="pitch-eligibility"
                type="checkbox"
                checked={eligibilityConfirmed}
                aria-invalid={Boolean(errorMsg && !eligibilityConfirmed)}
                onChange={(e) => {
                  setEligibilityConfirmed(e.target.checked)
                  setErrorMsg(null)
                }}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8]"
              />
              <span>
                Action required before submission: I confirm I am at least{' '}
                <strong>18 years old</strong>, have required college/committee
                authority, and reviewed the{' '}
                <Link
                  to="/sponsorship-policy"
                  className="font-semibold text-[#1D4ED8] underline"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#991B1B]">*</span>
              </span>
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E5E5] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] hover:text-[#0A0A0A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
              >
                <span>{submitting ? 'Sending Pitch...' : 'Send Club Pitch'}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export function ClubOffersPortal() {
  const navigate = useNavigate()
  const { clubSession, signOutClub, deleteAccount } = useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const [offers, setOffers] = useState<BrandOfferPublic[]>([])
  const [hasLoadedOffers, setHasLoadedOffers] = useState(false)
  const [myClubs, setMyClubs] = useState<ClubPortfolioPrivate[]>([])
  const [cityFilter, setCityFilter] = useState<'all' | CollegeCity>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [pitchTargetOffer, setPitchTargetOffer] =
    useState<BrandOfferPublic | null>(null)

  const userEmail = (clubSession?.email || clubSession?.studentEmail || '')
    .trim()
    .toLowerCase()
  const userName = (clubSession?.name || clubSession?.studentName || 'Club Lead').trim()

  useDocumentMeta({
    title: 'Partner Brand Offers | Clubfolio',
    description:
      'Compare live brand budgets and pitch your college club for event funding on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  const refreshData = useCallback(async () => {
    const [loadedOffers, loadedMine] = await Promise.all([
      clubfolioService.listBrandOffers(),
      userEmail
        ? clubfolioService.listMyClubPortfolios(userEmail)
        : Promise.resolve([]),
    ])
    setOffers(loadedOffers)
    setMyClubs(loadedMine)
    setHasLoadedOffers(true)
  }, [userEmail])

  useEffect(() => {
    if (!clubSession) return
    let active = true
    const sync = () => {
      void Promise.all([
        clubfolioService.listBrandOffers(),
        userEmail
          ? clubfolioService.listMyClubPortfolios(userEmail)
          : Promise.resolve([]),
      ]).then(([loadedOffers, loadedMine]) => {
        if (!active) return
        setOffers(loadedOffers)
        setMyClubs(loadedMine)
        setHasLoadedOffers(true)
      })
    }
    sync()
    window.addEventListener('clubfolio:brand-offers-updated', sync)
    window.addEventListener('clubfolio:portfolios-updated', sync)
    return () => {
      active = false
      window.removeEventListener('clubfolio:brand-offers-updated', sync)
      window.removeEventListener('clubfolio:portfolios-updated', sync)
    }
  }, [clubSession, userEmail])

  const curatedOffers = useMemo<BrandOfferPublic[]>(() => {
    return CURATED_BRAND_PARTNERS.map((partner) => ({
      id: partner.id,
      brandName: partner.brandName,
      category: partner.category,
      contributionType: partner.contributionType,
      budgetRange: '',
      targetCities: [...partner.targetCities],
      contributionDetails: partner.contributionSummary,
      deliverables: partner.deliverablesExpected,
      updatedAt: 0,
      logoUrl: partner.logoUrl,
      areaLabel: partner.areaLabel,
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
        const matchesCity =
          offer.targetCities.includes('All Cities') ||
          offer.targetCities.includes(cityFilter)
        if (!matchesCity) return false
      }
      return true
    })
  }, [mergedOffers, cityFilter, categoryFilter])

  const handleOpenPitch = async (offer: BrandOfferPublic) => {
    if (userEmail) {
      const freshMine = await clubfolioService.listMyClubPortfolios(userEmail)
      setMyClubs(freshMine)
    }
    setPitchTargetOffer(offer)
  }

  if (!clubSession) {
    return <Navigate to="/club/login" replace />
  }

  return (
    <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A]">
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8]">
              <span className="max-w-[210px] truncate sm:max-w-xs">
                {userName}
                {userEmail ? ` · ${userEmail}` : ''}
              </span>
            </span>

            <Link
              to="/club/portfolio"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Add / Manage Club Portfolio</span>
            </Link>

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
                signOutClub()
                navigate('/club/login', { replace: true })
              }}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="border-b border-[#E5E5E5] pb-6">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            For College Clubs &amp; Committees
          </p>
          <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
            Partner Brand Offers
          </h1>
          <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
            Compare brand cash budgets and goodies offers, then pitch your club
            for event funding.
          </p>
        </div>

        {/* City & Category Filters */}
        <div className="mt-6 space-y-3">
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
              All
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
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredOffers.map((offer, idx) => (
                <article
                  key={offer.id}
                  className="isolate flex min-w-0 flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-6"
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="cf-tabular-code font-sf-rounded text-xs font-bold text-[#525252]">
                        # {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span className="shrink-0 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                          {offer.category}
                        </span>
                        <span className="shrink-0 rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-0.5 font-sf-rounded text-xs font-semibold text-[#0A0A0A]">
                          {offer.contributionType}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <BrandLogoSquare
                        brandName={offer.brandName}
                        logoUrl={offer.logoUrl}
                      />
                      <div className="min-w-0">
                        <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
                          {offer.brandName}
                        </h2>
                        <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#525252]">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]"
                            aria-hidden="true"
                          />
                          <span className="cf-wrap-anywhere">
                            {offer.areaLabel || offer.targetCities.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {offer.budgetRange && (
                      <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                        <div className="min-w-0">
                          <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                            Collaboration
                          </p>
                          <p className="mt-0.5 font-sf-text text-xs font-semibold text-[#0A0A0A]">
                            {offer.contributionType}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                            Est. Budget
                          </p>
                          <p className="cf-tabular-code mt-0.5 font-sf-rounded text-xs font-bold text-[#1D4ED8]">
                            {offer.budgetRange}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 space-y-3 border-t border-[#E5E5E5] pt-3.5">
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                          What We Contribute
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#0A0A0A]">
                          {offer.contributionDetails}
                        </p>
                      </div>
                      <div>
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                          Deliverables Expected from Club
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs leading-relaxed text-[#525252]">
                          {offer.deliverables}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#E5E5E5] pt-4">
                    <button
                      type="button"
                      onClick={() => void handleOpenPitch(offer)}
                      className="inline-flex min-h-[42px] w-full shrink-0 cursor-pointer items-center justify-between whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
                    >
                      <span>Pitch Your Club</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {pitchTargetOffer && (
        <PitchBrandModal
          offer={pitchTargetOffer}
          myClubs={myClubs}
          clubEmail={userEmail}
          onClose={() => {
            setPitchTargetOffer(null)
            void refreshData()
          }}
        />
      )}

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={userEmail}
        roleLabel="Club Lead"
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between">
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
