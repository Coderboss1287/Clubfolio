import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, LogOut, Plus, Shield, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountSettingsModal } from '../../components/AccountSettingsModal'
import { BrandOfferModal } from '../../components/BrandOfferModal'
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap'
import { Logo } from '../../components/ui/Logo'
import { HoverExpand_001 } from '../../components/ui/skiper-ui/skiper52'
import { useToast } from '../../components/ui/toastContext'
import {
  COLLABORATION_INTERESTS,
  type CollaborationInterest,
} from '../../data/categories'

const SPONSOR_MODAL_INDUSTRIES = [
  'Technology & SaaS',
  'Food & Beverage',
  'EdTech & Learning',
  'Fintech & Payments',
  'Apparel & Lifestyle',
  'Consumer Goods',
  'Media & Entertainment',
  'Other',
] as const
import {
  COLLEGE_PALETTES,
  COLLEGES,
  PALETTE_ROTATION,
} from '../../data/colleges'
import { PARTNER_BRAND_PANELS } from '../../data/showcase'
import type { AudienceSide } from '../../hooks/useAudience'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'
import type { BrandSession } from '../../types/auth'
import type { BrandOfferPublic } from '../../types/marketplace'
import type { ClubPortfolio } from '../../types/portfolio'
import { PartnerCollegesScrollShowcase } from './PartnerCollegesScrollShowcase'

export interface RoleShowcaseViewProps {
  role: AudienceSide
  selectedCollegeId?: string | null
  onSelectCollege?: (collegeId: string) => void
  onBackToColleges?: () => void
  onBackToSelect: () => void
}

function SponsorConnectModal({
  club,
  collegeName,
  brandSession,
  onClose,
}: {
  club: ClubPortfolio
  collegeName: string
  brandSession: BrandSession | null
  onClose: () => void
}) {
  const { showToast } = useToast()
  const accountType = brandSession?.accountType ?? 'corporate'
  const verificationTier = !brandSession?.verified
    ? 'Unverified Guest Session'
    : accountType === 'standard'
      ? 'Google-Verified Standard Email'
      : 'Google-Verified Corporate Domain'

  const [contactName, setContactName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [workEmail, setWorkEmail] = useState('')
  const [brandLink, setBrandLink] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [industry, setIndustry] = useState('')
  const [selectedInterests, setSelectedInterests] = useState<
    CollaborationInterest[]
  >([])
  const [budget, setBudget] = useState('')
  const [message, setMessage] = useState('')
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleCloseModal = () => {
    setContactName('')
    setCompanyName('')
    setWorkEmail('')
    setBrandLink('')
    setPhoneNumber('')
    setIndustry('')
    setSelectedInterests([])
    setBudget('')
    setMessage('')
    setEligibilityConfirmed(false)
    setErrorMsg(null)
    setSubmitted(false)
    onClose()
  }

  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(true, handleCloseModal, dialogRef)

  const toggleInterest = (item: CollaborationInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (contactName.trim().length < 2 || companyName.trim().length < 2) {
      setErrorMsg('Please confirm your name and company name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setErrorMsg('Enter a valid email address.')
      return
    }
    if (!/^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(phoneNumber.replace(/[\s()-]/g, ''))) {
      setErrorMsg('Enter a valid 10-digit Indian phone number.')
      return
    }
    if (selectedInterests.length === 0) {
      setErrorMsg('Select at least one collaboration format.')
      return
    }
    if (message.trim().length < 12) {
      setErrorMsg('Enter a short sponsorship note (at least 12 characters).')
      return
    }
    if (!eligibilityConfirmed) {
      setErrorMsg('Please confirm you are 18+ and an authorized brand representative.')
      return
    }

    setSubmitting(true)
    try {
      const cleanLink = brandLink.trim()
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          clubId: club.id,
          clubName: club.clubName,
          collegeName,
          brandContactName: contactName.trim(),
          brandName: companyName.trim(),
          brandEmail: workEmail.trim(),
          brandWebsite: cleanLink,
          brandPhone: phoneNumber.trim(),
          industry,
          collaborationFormat: selectedInterests.join(', '),
          budgetRange: budget.trim(),
          proposalNote: message.trim(),
          eligibilityConfirmed: true,
        }),
      })

      const contentType = res.headers.get('content-type') ?? ''
      let data: { ok?: boolean; error?: string } | null = null
      if (contentType.includes('application/json')) {
        data = (await res.json()) as { ok?: boolean; error?: string }
      }

      if (!res.ok || data?.ok === false) {
        setErrorMsg(
          data?.error ||
            `Failed to submit sponsorship inquiry (HTTP ${res.status}).`,
        )
        setSubmitting(false)
        return
      }

      setSubmitting(false)
      setSubmitted(true)
      showToast({
        title: 'Sponsorship inquiry sent',
        description: `Your application for ${club.clubName} has been saved.`,
      })
    } catch (err) {
      setSubmitting(false)
      setErrorMsg(
        err instanceof Error
          ? `Network error submitting inquiry: ${err.message}`
          : 'Network error submitting sponsorship inquiry.',
      )
    }
  }

  const inputClass =
    'w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#000000] placeholder:text-[#94A3B8] focus-visible:outline-2 focus-visible:outline-[#0047FF]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseModal()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sponsor-modal-title"
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-[#000000] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
              {collegeName}
              {club.domainTag ? ` · ${club.domainTag}` : ''}
            </p>
            <h2
              id="sponsor-modal-title"
              className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#000000]"
            >
              Connect with {club.clubName}
            </h2>
            <span
              className={cn(
                'mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 font-sf-rounded text-[10px] font-bold uppercase tracking-wider',
                accountType === 'standard'
                  ? 'border-[#0047FF]/25 bg-[#EDF2FF] text-[#0047FF]'
                  : 'border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D]',
              )}
            >
              {verificationTier}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:border-[#000000] hover:text-[#000000]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-sf-display text-xl font-bold text-[#000000]">
              Inquiry Sent to {club.clubName}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
              Your {verificationTier.toLowerCase()} profile ({companyName}
              {brandLink ? ` · ${brandLink}` : ''}) has been shared with{' '}
              {club.clubName} ({collegeName}).
            </p>
            <button
              type="button"
              onClick={handleCloseModal}
              className="mt-6 inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-sm font-bold text-white hover:bg-[#0039CC]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {errorMsg && (
              <p
                role="alert"
                className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
              >
                {errorMsg}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sc-name"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Your Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="sc-name"
                  type="text"
                  aria-invalid={Boolean(errorMsg && contactName.trim().length < 2)}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder=""
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="sc-company"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Brand / Company Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="sc-company"
                  type="text"
                  aria-invalid={Boolean(errorMsg && companyName.trim().length < 2)}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder=""
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="sc-email"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Email <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="sc-email"
                  type="email"
                  aria-invalid={Boolean(errorMsg && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim()))}
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder=""
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="sc-website"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Website / Social URL
                </label>
                <input
                  id="sc-website"
                  type="text"
                  value={brandLink}
                  onChange={(e) => setBrandLink(e.target.value)}
                  placeholder=""
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="sc-phone"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Phone / WhatsApp <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="sc-phone"
                  type="tel"
                  aria-invalid={Boolean(errorMsg && phoneNumber.replace(/[\s()-]/g, '').length < 10)}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder=""
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="sc-industry"
                  className="mb-1 block text-xs font-medium text-[#334155]"
                >
                  Industry
                </label>
                <select
                  id="sc-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className={inputClass}
                >
                  <option value="">None</option>
                  {SPONSOR_MODAL_INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#334155]">
                Collaboration Format <span className="text-[#DC2626]">*</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COLLABORATION_INTERESTS.map((item) => {
                  const selected = selectedInterests.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleInterest(item)}
                      className={cn(
                        'cursor-pointer rounded-full border px-3 py-1 font-sf-rounded text-xs font-semibold transition-colors',
                        selected
                          ? 'border-[#0047FF] bg-[#0047FF] text-white'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#0047FF]',
                      )}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="sc-budget"
                className="mb-1 block text-xs font-medium text-[#334155]"
              >
                Estimated Budget Range (optional)
              </label>
              <input
                id="sc-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder=""
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="sc-note"
                className="mb-1 block text-xs font-medium text-[#334155]"
              >
                Sponsorship Proposal / Note <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="sc-note"
                rows={3}
                aria-invalid={Boolean(errorMsg && message.trim().length < 12)}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder=""
                className={`${inputClass} min-h-[84px] resize-y`}
                required
              />
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#334155]">
              <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#0047FF]">
                Fee &amp; Partnership Transparency
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span>Proposed Budget</span>
                <span className="font-sf-rounded font-bold tabular-nums text-[#0F172A]">
                  {budget.trim() || 'To be discussed with club'}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span>Clubfolio Platform Fee</span>
                <span className="font-sf-rounded font-bold tabular-nums text-[#15803D]">
                  ₹0 (Direct Brand–Club Introduction)
                </span>
              </div>
            </div>

            <label
              htmlFor="sc-eligibility"
              className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3 text-xs text-[#334155]"
            >
              <input
                id="sc-eligibility"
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
                I confirm I am at least <strong>18 years old</strong>, authorized to
                submit inquiries for this brand, and agree to the{' '}
                <Link
                  to="/sponsorship-policy"
                  className="font-semibold text-[#0047FF] underline"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#DC2626]">*</span>
              </span>
            </label>

            <div className="flex justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                className="min-h-[42px] cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#000000]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-sm font-bold text-white hover:bg-[#0039CC] disabled:opacity-60"
              >
                <span>
                  {submitting ? 'Sending...' : 'Submit Sponsorship Inquiry'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export function RoleShowcaseView({
  role,
  selectedCollegeId = null,
  onSelectCollege,
  onBackToColleges,
  onBackToSelect,
}: RoleShowcaseViewProps) {
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const { brandSession, clubSession, signOutBrand, signOutClub, deleteAccount } =
    useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const isClub = role === 'club'
  const selectedCollege =
    !isClub && selectedCollegeId
      ? (COLLEGES.find((c) => c.id === selectedCollegeId) ?? null)
      : null
  const isCollegeSelect = !isClub && !selectedCollege
  const activeCollegeId = selectedCollege?.id ?? null

  const [allPortfolios, setAllPortfolios] = useState<ClubPortfolio[]>(() =>
    clubfolioService.getCachedPortfolios(),
  )
  const [sponsorTargetClub, setSponsorTargetClub] =
    useState<ClubPortfolio | null>(null)
  const [myBrandOffer, setMyBrandOffer] = useState<BrandOfferPublic | null>(
    null,
  )
  const [offerModalOpen, setOfferModalOpen] = useState(false)

  useEffect(() => {
    if (isClub) return
    let active = true

    const syncPortfolios = () => {
      void clubfolioService.listPortfolios().then((items) => {
        if (!active) return
        setAllPortfolios(items)
      })
    }

    syncPortfolios()
    window.addEventListener('clubfolio:portfolios-updated', syncPortfolios)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', syncPortfolios)
    }
  }, [isClub, activeCollegeId])

  useEffect(() => {
    if (isClub || !brandSession?.email) return
    let active = true

    void clubfolioService.getMyBrandOffer(brandSession.email).then((offer) => {
      if (!active) return
      setMyBrandOffer(offer)
    })

    return () => {
      active = false
    }
  }, [isClub, brandSession?.email])

  const campusPortfolios = useMemo(() => {
    if (!selectedCollege) return []
    const targetId = selectedCollege.id.trim().toLowerCase()
    const targetName = selectedCollege.name.trim().toLowerCase()
    return allPortfolios.filter((club) => {
      const clubId = (club.collegeId || '').trim().toLowerCase()
      const clubSlug = (club.collegeSlug || '').trim().toLowerCase()
      const clubName = (club.collegeName || '').trim().toLowerCase()
      return (
        clubId === targetId ||
        clubSlug === targetId ||
        (Boolean(clubName) && clubName === targetName)
      )
    })
  }, [allPortfolios, selectedCollege])

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : selectedCollege
        ? `${selectedCollege.shortName} Registered Clubs — ClubFolio`
        : 'Registered Colleges — ClubFolio',
    description: isClub
      ? 'Brands funding college fests, hackathons, and campus activations on Clubfolio.'
      : selectedCollege
        ? `Sponsor student clubs and committees at ${selectedCollege.name} on Clubfolio.`
        : 'Pick from Navi Mumbai, Mumbai & Pune campuses to view registered student clubs and send sponsorship offers.',
    themeColor: isClub ? '#F6F4EF' : '#FAF9F6',
  })

  const handleBackClick =
    !isClub && selectedCollege && onBackToColleges
      ? onBackToColleges
      : onBackToSelect

  const backButtonLabel =
    !isClub && selectedCollege && onBackToColleges
      ? 'Back to Registered Colleges'
      : 'Back to Role Select'

  const handleSignOut = () => {
    if (isClub) {
      signOutClub()
      navigate('/club/login')
      return
    }
    signOutBrand()
    navigate('/brand/login')
  }

  const activeAccountLabel = isClub
    ? clubSession?.collegeName
    : brandSession?.companyName

  const activeAccountEmail = isClub
    ? clubSession?.email || clubSession?.studentEmail || ''
    : brandSession?.email || ''

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] flex-col transition-colors duration-300',
        isClub
          ? 'bg-[#F6F4EF] text-[#101426]'
          : 'bg-[#FAF9F6] text-[#111111]',
      )}
    >
      {/* Top Header with Logo, Session Sign Out & Context-Aware Back Button */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b px-4 py-3 sm:px-8',
          isClub
            ? 'border-[rgba(16,20,38,0.1)] bg-[#F6F4EF]/95'
            : 'border-[rgba(17,17,17,0.09)] bg-[#FAF9F6]/95 backdrop-blur-sm',
        )}
      >
        <div className="mx-auto flex max-w-[min(1260px,90vw)] items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio home"
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[8px]"
          >
            <Logo variant="light" size="sm" decorative />
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeAccountLabel && (
              <span className="hidden rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 font-sf-rounded text-[11px] font-semibold text-[#0F172A] md:inline-flex">
                {activeAccountLabel}
              </span>
            )}

            {(isClub ? Boolean(clubSession) : Boolean(brandSession)) && (
              <>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0047FF] hover:text-[#0047FF]"
                >
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Account &amp; Privacy</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#475569] transition-colors hover:border-[#000000] hover:text-[#000000]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out / Switch Account</span>
                </button>
              </>
            )}

            {isClub ? (
              <Link
                to={clubSession ? '/club/portfolio' : '/club/login'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-[#0047FF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-white transition-colors hover:bg-[#0039CC] sm:px-4"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manage Club Portfolio</span>
              </Link>
            ) : (
              brandSession && (
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#0047FF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-white transition-colors hover:bg-[#0039CC] sm:px-4"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer'}</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={handleBackClick}
              className={cn(
                'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[8px] border px-3.5 py-2 font-sf-rounded text-xs font-semibold transition-colors sm:px-4',
                isClub
                  ? 'border-[rgba(16,20,38,0.16)] text-[#101426] hover:bg-[#ECE8DF]'
                  : 'border-[#111111]/25 bg-[#FAF9F6] text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6]',
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backButtonLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Conditional Showcase */}
      <main
        className={cn(
          'flex w-full flex-1 flex-col',
          !isCollegeSelect &&
            'mx-auto max-w-[min(1280px,92vw)] justify-start px-4 pt-24 pb-12 sm:px-6 md:pt-28',
        )}
      >
        <AnimatePresence mode="wait">
          {isCollegeSelect ? (
            <motion.div
              key="brand-partner-colleges-3d"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{
                duration: reduced ? 0.14 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="w-full"
            >
              <PartnerCollegesScrollShowcase
                colleges={COLLEGES}
                onSelectCollege={(collegeId) => {
                  onSelectCollege?.(collegeId)
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${role}-${selectedCollege?.id ?? 'overview'}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{
                duration: reduced ? 0.14 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex w-full flex-col items-center"
            >
              {/* Page Header */}
              <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
                <p className="cf-mono-label text-[11px] text-[#4A4E62]">
                  {isClub
                    ? 'For College Clubs & Organisers'
                    : selectedCollege
                      ? `Registered Campus · ${selectedCollege.name}`
                      : 'For Brands & Marketing Teams'}
                </p>

                <h1
                  className={cn(
                    'mt-3 font-sf-display text-4xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl md:text-6xl',
                    isClub ? 'text-[#101426]' : 'text-[#111111]',
                  )}
                >
                  {isClub ? 'Partner Brands' : 'Registered Clubs'}
                </h1>

                <p
                  className={cn(
                    'mt-3 text-base leading-relaxed sm:text-lg',
                    isClub ? 'text-[#4A4E62]' : 'text-[#111111]/75',
                  )}
                >
                  {isClub
                    ? 'Brands funding college fests, hackathons, and campus stalls'
                    : `Student clubs at ${selectedCollege?.name ?? ''}${selectedCollege?.location ? ` (${selectedCollege.location})` : ''} open for event funding`}
                </p>
              </div>

              {isClub ? (
                <HoverExpand_001
                  key={`gallery-club-${PARTNER_BRAND_PANELS.length}`}
                  images={PARTNER_BRAND_PANELS}
                  theme="dark"
                  expandedLayout
                  onPanelSelect={(panel) => {
                    if (panel.id) {
                      navigate(`/club?brand=${encodeURIComponent(panel.id)}#join`)
                    } else {
                      navigate('/club#join')
                    }
                  }}
                  className="px-0"
                />
              ) : selectedCollege && campusPortfolios.length === 0 ? (
                <div className="mt-2 w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 text-center sm:p-10">
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
                    {selectedCollege.name} · {selectedCollege.location}
                  </p>
                  <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
                    No student clubs from {selectedCollege.name} have joined
                    yet.
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
                    Clubs and committees are added directly by student leads.
                    Once a club from {selectedCollege.name} registers, it will
                    appear here.
                  </p>
                </div>
              ) : (
                /* Rule 2: Show ONLY Registered Club Name, Domain Tag & College Name (hide full internal portfolios) */
                <div className="grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {campusPortfolios.map((club, index) => {
                    const palette =
                      COLLEGE_PALETTES[
                        PALETTE_ROTATION[index % PALETTE_ROTATION.length]
                      ]
                    const isDarkText = palette.textTone === 'dark'

                    return (
                      <article
                        key={club.id}
                        style={{ background: palette.gradientStyle }}
                        className={cn(
                          'flex min-h-[250px] flex-col justify-between rounded-2xl border p-6 select-none',
                          isDarkText
                            ? 'border-[#141414]/15 text-[#141414]'
                            : 'border-white/20 text-[#FFFFFF]',
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              'font-sf-rounded text-xs font-bold tabular-nums tracking-wider',
                              isDarkText ? 'text-[#141414]/85' : 'text-white/90',
                            )}
                          >
                            # {String(index + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={cn(
                              'rounded-full border px-3 py-1 font-sf-rounded text-[10px] font-bold uppercase tracking-[0.08em]',
                              isDarkText
                                ? 'border-[#141414]/20 bg-white/85 text-[#141414]'
                                : 'border-white/30 bg-black/20 text-[#FFFFFF]',
                            )}
                          >
                            {club.domainTag || 'Campus Club'}
                          </span>
                        </div>

                        <div className="my-4">
                          <p
                            className={cn(
                              'font-sf-rounded text-[11px] font-semibold uppercase tracking-[0.08em]',
                              isDarkText ? 'text-[#141414]/80' : 'text-white/85',
                            )}
                          >
                            {selectedCollege?.name}
                          </p>
                          <h2
                            className={cn(
                              'mt-1.5 font-sf-display text-2xl font-bold leading-snug tracking-[-0.02em]',
                              isDarkText ? 'text-[#141414]' : 'text-[#FFFFFF]',
                            )}
                          >
                            {club.clubName}
                          </h2>
                        </div>

                        <div
                          className={cn(
                            'border-t pt-4',
                            isDarkText ? 'border-[#141414]/15' : 'border-white/25',
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => setSponsorTargetClub(club)}
                            className={cn(
                              'inline-flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                              isDarkText
                                ? 'bg-[#141414] text-[#FFFFFF] hover:bg-[#000000]'
                                : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F8FAFC]',
                            )}
                          >
                            <span>Connect / Apply to Sponsor</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {sponsorTargetClub && selectedCollege && (
        <SponsorConnectModal
          key={sponsorTargetClub.id}
          club={sponsorTargetClub}
          collegeName={selectedCollege.name}
          brandSession={brandSession}
          onClose={() => setSponsorTargetClub(null)}
        />
      )}

      {offerModalOpen && brandSession && (
        <BrandOfferModal
          brandSession={brandSession}
          existingOffer={myBrandOffer}
          onSaved={(savedOffer) => {
            setMyBrandOffer(savedOffer)
            setOfferModalOpen(false)
          }}
          onClose={() => setOfferModalOpen(false)}
        />
      )}

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={activeAccountEmail}
        roleLabel={isClub ? 'Club Lead' : 'Brand Partner'}
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <footer className="mt-auto border-t border-[#E2E8F0] bg-[#FFFFFF] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-[min(1260px,90vw)] flex-col gap-3 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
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
