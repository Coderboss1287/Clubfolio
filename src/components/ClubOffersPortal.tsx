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
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-[#000000]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
              {offer.category} · {offer.budgetRange}
            </p>
            <h2
              id="pitch-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000]"
            >
              Pitch to {offer.brandName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:border-[#000000] hover:text-[#000000]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {myClubs.length === 0 ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0047FF]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 font-sf-display text-lg font-bold text-[#000000]">
              Complete your Club Portfolio first before pitching to partner
              brands.
            </p>
            <p className="mt-2 text-xs text-[#475569]">
              Register your club details and upcoming event portfolio so brands
              can review your reach.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#000000]"
              >
                Cancel
              </button>
              <Link
                to="/club/portfolio"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] hover:bg-[#0039CC]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Club Portfolio</span>
              </Link>
            </div>
          </div>
        ) : submitted ? (
          <div className="py-7 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-sf-display text-lg font-bold text-[#000000]">
              Pitch Submitted
            </h3>
            <p className="mt-2 text-xs text-[#475569]">
              Your pitch from {selectedClub?.clubName} ({resolvedCollege}) has
              been sent for {offer.brandName}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] hover:bg-[#0039CC]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {errorMsg && (
              <p
                role="alert"
                className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B]"
              >
                {errorMsg}
              </p>
            )}

            {myClubs.length === 1 && selectedClub ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                  Pitching As
                </p>
                <p className="mt-1 font-sf-display text-base font-bold text-[#000000]">
                  {selectedClub.clubName}
                </p>
                <p className="text-xs text-[#475569]">{resolvedCollege}</p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="pitch-club-select"
                  className="mb-1 block text-xs font-semibold text-[#000000]"
                >
                  Select Your Club <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="pitch-club-select"
                  value={selectedClubId}
                  onChange={(e) => setSelectedClubId(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#000000] focus:border-[#0047FF] focus:outline-none"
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
                className="mb-1 block text-xs font-semibold text-[#000000]"
              >
                Pitch Message <span className="text-[#DC2626]">*</span>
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
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#000000] focus:border-[#0047FF] focus:outline-none"
                required
              />
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#334155]">
              <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#0047FF]">
                Offer Terms &amp; Fee Summary
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span>Brand Contribution ({offer.contributionType})</span>
                <span className="font-sf-rounded font-bold tabular-nums text-[#0F172A]">
                  {offer.budgetRange}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span>Clubfolio Platform Fee</span>
                <span className="font-sf-rounded font-bold tabular-nums text-[#15803D]">
                  ₹0 (Direct Club–Brand Partnership)
                </span>
              </div>
            </div>

            <label
              htmlFor="pitch-eligibility"
              className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3 text-xs text-[#334155]"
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
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0047FF]"
              />
              <span>
                I confirm I am at least <strong>18 years old</strong>, have
                required college/committee authority, and reviewed the{' '}
                <Link
                  to="/sponsorship-policy"
                  className="font-semibold text-[#0047FF] underline"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#DC2626]">*</span>
              </span>
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#000000]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
              >
                <span>{submitting ? 'Sending Pitch...' : 'Send Club Pitch'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

  const filteredOffers = useMemo(() => {
    return offers.filter((offer) => {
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
  }, [offers, cityFilter, categoryFilter])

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
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#0047FF]">
              <span className="max-w-[210px] truncate sm:max-w-none">
                {userName}
                {userEmail ? ` · ${userEmail}` : ''}
              </span>
            </span>

            <Link
              to="/club/portfolio"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0047FF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add / Manage Club Portfolio</span>
            </Link>

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0047FF] hover:text-[#0047FF]"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Account &amp; Privacy</span>
            </button>

            <button
              type="button"
              onClick={() => {
                signOutClub()
                navigate('/club/login', { replace: true })
              }}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#475569] transition-colors hover:border-[#000000] hover:text-[#000000]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="border-b border-[#E2E8F0] pb-6">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#0047FF]">
            For College Clubs &amp; Committees
          </p>
          <h1 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#000000] sm:text-4xl">
            Partner Brand Offers
          </h1>
          <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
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
                'cursor-pointer rounded-full border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                cityFilter === 'all'
                  ? 'border-[#0047FF] bg-[#0047FF] text-[#FFFFFF]'
                  : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:border-[#0047FF] hover:text-[#000000]',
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
                    'cursor-pointer rounded-full border px-3.5 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                    active
                      ? 'border-[#0047FF] bg-[#0047FF] text-[#FFFFFF]'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:border-[#0047FF] hover:text-[#000000]',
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
                'cursor-pointer rounded-full border px-3 py-1 font-sf-rounded text-[11px] font-semibold transition-colors',
                categoryFilter === 'all'
                  ? 'border-[#0F172A] bg-[#0F172A] text-[#FFFFFF]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#0F172A] hover:text-[#000000]',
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
                    'cursor-pointer rounded-full border px-3 py-1 font-sf-rounded text-[11px] font-semibold transition-colors',
                    active
                      ? 'border-[#0F172A] bg-[#0F172A] text-[#FFFFFF]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#0F172A] hover:text-[#000000]',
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
          {!hasLoadedOffers ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center text-sm text-[#475569]">
              Loading active brand sponsorship offers...
            </div>
          ) : offers.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center sm:p-10">
              <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
                No partner brand offers are live yet.
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg font-sf-text text-sm leading-relaxed text-[#475569]">
                List your club portfolio now so visiting brands can fund and
                sponsor your upcoming campus events.
              </p>
              <Link
                to="/club/portfolio"
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add / Manage Club Portfolio</span>
              </Link>
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center text-sm text-[#475569]">
              No brand offers match the selected city or category filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredOffers.map((offer, idx) => (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-sf-rounded text-xs font-bold tabular-nums text-[#475569]">
                        # {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#0047FF]">
                        {offer.category}
                      </span>
                    </div>

                    <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
                      {offer.brandName}
                    </h2>

                    <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <div>
                        <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                          Contribution
                        </p>
                        <p className="mt-0.5 font-sf-text text-xs font-semibold text-[#000000]">
                          {offer.contributionType}
                        </p>
                      </div>
                      <div>
                        <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                          Est. Budget
                        </p>
                        <p className="mt-0.5 font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                          {offer.budgetRange}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-xs text-[#475569]">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[#0047FF]"
                        aria-hidden="true"
                      />
                      <span>{offer.targetCities.join(', ')}</span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-3.5">
                      <div>
                        <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                          What We Contribute
                        </p>
                        <p className="mt-1 font-sf-text text-xs leading-relaxed text-[#000000]">
                          {offer.contributionDetails}
                        </p>
                      </div>
                      <div>
                        <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                          Deliverables Expected from Club
                        </p>
                        <p className="mt-1 font-sf-text text-xs leading-relaxed text-[#475569]">
                          {offer.deliverables}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                    <button
                      type="button"
                      onClick={() => void handleOpenPitch(offer)}
                      className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-lg bg-[#0047FF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
                    >
                      <span>Pitch Our Club</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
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

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
          <p>
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:clubfolio01@gmail.com"
              className="font-semibold text-[#0047FF] hover:underline"
            >
              clubfolio01@gmail.com
            </a>
          </p>
          <nav aria-label="Footer policies" className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="font-medium text-[#0F172A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="font-medium text-[#0F172A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="font-medium text-[#0F172A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
