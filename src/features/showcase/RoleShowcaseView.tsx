import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, LogOut, Plus, Shield, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountSettingsModal } from '../../components/AccountSettingsModal'
import { BrandOfferModal } from '../../components/BrandOfferModal'
import { MobileHeaderMenu, type MobileMenuItem } from '../../components/MobileHeaderMenu'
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
    'w-full min-h-[44px] rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-base text-[#0A0A0A] placeholder:text-[#737373] sm:text-sm'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-2 min-[375px]:p-3 sm:p-4"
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
        className="isolate max-h-[90dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-[#0A0A0A] min-[375px]:w-[calc(100%-1.5rem)] min-[375px]:p-5 sm:max-w-lg md:max-w-xl md:p-6 lg:max-w-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              {collegeName}
              {club.domainTag ? ` · ${club.domainTag}` : ''}
            </p>
            <h2
              id="sponsor-modal-title"
              className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]"
            >
              Connect with {club.clubName}
            </h2>
            <span
              className={cn(
                'mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 font-sf-rounded text-xs font-bold uppercase tracking-wider',
                accountType === 'standard'
                  ? 'border-[#1D4ED8]/25 bg-[#EFF6FF] text-[#1D4ED8]'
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
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-sf-display text-2xl font-bold text-[#0A0A0A]">
              Inquiry Sent to {club.clubName}
            </h3>
            <p className="cf-wrap-anywhere mx-auto mt-2 max-w-md text-sm text-[#525252]">
              Your {verificationTier.toLowerCase()} profile ({companyName}
              {brandLink ? ` · ${brandLink}` : ''}) has been shared with{' '}
              {club.clubName} ({collegeName}).
            </p>
            <button
              type="button"
              onClick={handleCloseModal}
              className="mt-6 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {errorMsg && (
              <p
                role="alert"
                className="cf-wrap-anywhere rounded-lg border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
              >
                {errorMsg}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sc-name"
                  className="mb-1 block text-xs font-medium text-[#404040]"
                >
                  Your Name <span className="text-[#991B1B]">*</span>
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
                  className="mb-1 block text-xs font-medium text-[#404040]"
                >
                  Brand / Company Name <span className="text-[#991B1B]">*</span>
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
                  className="mb-1 block text-xs font-medium text-[#404040]"
                >
                  Email <span className="text-[#991B1B]">*</span>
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
                  className="mb-1 block text-xs font-medium text-[#404040]"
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
                  className="mb-1 block text-xs font-medium text-[#404040]"
                >
                  Phone / WhatsApp <span className="text-[#991B1B]">*</span>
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
                  className="mb-1 block text-xs font-medium text-[#404040]"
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
              <span className="mb-1.5 block text-xs font-medium text-[#404040]">
                Collaboration Format <span className="text-[#991B1B]">*</span>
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
                        'shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1 font-sf-rounded text-xs font-semibold transition-colors',
                        selected
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                          : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#404040] hover:border-[#1D4ED8]',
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
                className="mb-1 block text-xs font-medium text-[#404040]"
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
                className="mb-1 block text-xs font-medium text-[#404040]"
              >
                Sponsorship Proposal / Note <span className="text-[#991B1B]">*</span>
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

            <label
              htmlFor="sc-eligibility"
              className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3 text-xs text-[#404040]"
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
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8]"
              />
              <span>
                Action required before submission: I confirm I am at least{' '}
                <strong>18 years old</strong>, authorized to submit inquiries
                for this brand, and agree to the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline"
                >
                  Terms of Service
                </Link>
                ,{' '}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline"
                >
                  Privacy Policy
                </Link>
                , and{' '}
                <Link
                  to="/sponsorship-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#991B1B]">*</span>
              </span>
            </label>

            <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] pt-4 min-[375px]:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="min-h-[44px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] hover:text-[#0A0A0A] min-[375px]:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF] disabled:opacity-60 min-[375px]:w-auto"
              >
                <span>
                  {submitting ? 'Sending...' : 'Submit Sponsorship Inquiry'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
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
  onBackToColleges,
  onBackToSelect,
}: RoleShowcaseViewProps) {
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const { brandSession, clubSession, signOutBrand, signOutClub, deleteAccount } =
    useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const isClub = role === 'club'
  const isCollegeSelect = !isClub

  const [allPortfolios, setAllPortfolios] = useState<ClubPortfolio[]>(() =>
    clubfolioService.getCachedPortfolios(),
  )
  const [hasLoadedPortfolios, setHasLoadedPortfolios] = useState(false)
  const [sponsorTargetClub, setSponsorTargetClub] =
    useState<ClubPortfolio | null>(null)
  const [myBrandOffer, setMyBrandOffer] = useState<BrandOfferPublic | null>(
    null,
  )
  const [offerModalOpen, setOfferModalOpen] = useState(false)
  const [offerPublishedBanner, setOfferPublishedBanner] = useState(false)

  useEffect(() => {
    if (isClub) return
    let active = true

    const syncPortfolios = () => {
      void clubfolioService.listPortfolios().then((items) => {
        if (!active) return
        setAllPortfolios(items)
        setHasLoadedPortfolios(true)
      })
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPortfolios()
      }
    }

    syncPortfolios()
    window.addEventListener('clubfolio:portfolios-updated', syncPortfolios)
    window.addEventListener('focus', syncPortfolios)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', syncPortfolios)
      window.removeEventListener('focus', syncPortfolios)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [isClub])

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

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : 'Registered Colleges & Clubs — ClubFolio',
    description: isClub
      ? 'Brands funding college fests, hackathons, and campus activations on Clubfolio.'
      : 'Pick from Mumbai & Navi Mumbai student clubs and sponsor upcoming college fests on Clubfolio.',
    themeColor: isClub ? '#F6F4EF' : '#FAF9F6',
  })

  const handleBackClick =
    !isClub && selectedCollegeId && onBackToColleges
      ? onBackToColleges
      : onBackToSelect

  const backButtonLabel =
    !isClub && selectedCollegeId && onBackToColleges
      ? 'Back to All Colleges'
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

  const mobileMenuUserName = isClub
    ? (clubSession?.name || clubSession?.studentName || 'Club Lead').trim()
    : (brandSession?.companyName || brandSession?.name || 'Brand Partner').trim()

  const mobileMenuItems: MobileMenuItem[] = isClub
    ? [
        {
          label: 'Manage Club Portfolio',
          icon: <Plus className="h-4 w-4" />,
          tone: 'primary',
          onSelect: () => navigate(clubSession ? '/club/portfolio' : '/club/login'),
        },
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label: '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackClick,
        },
        ...(clubSession
          ? [
              {
                label: 'Account & Privacy',
                icon: <Shield className="h-4 w-4" />,
                onSelect: () => setAccountModalOpen(true),
              },
              {
                label: 'Sign Out',
                icon: <LogOut className="h-4 w-4" />,
                tone: 'danger' as const,
                dividerBefore: true,
                onSelect: handleSignOut,
              },
            ]
          : []),
      ]
    : [
        ...(brandSession
          ? [
              {
                label: '+ Post Brand Offer',
                icon: <Plus className="h-4 w-4" />,
                tone: 'primary' as const,
                onSelect: () => setOfferModalOpen(true),
              },
            ]
          : []),
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label:
            selectedCollegeId && onBackToColleges
              ? '← Back to All Colleges'
              : '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackClick,
        },
        ...(selectedCollegeId && onBackToColleges
          ? [
              {
                label: '← Back to Role Select',
                icon: <ArrowLeft className="h-4 w-4" />,
                onSelect: onBackToSelect,
              },
            ]
          : []),
        ...(brandSession
          ? [
              {
                label: 'Account & Privacy',
                icon: <Shield className="h-4 w-4" />,
                onSelect: () => setAccountModalOpen(true),
              },
              {
                label: 'Sign Out',
                icon: <LogOut className="h-4 w-4" />,
                tone: 'danger' as const,
                dividerBefore: true,
                onSelect: handleSignOut,
              },
            ]
          : []),
      ]

  const laptopDropdownItems: MobileMenuItem[] = mobileMenuItems.filter(
    (item) =>
      item.label !== '+ Post Brand Offer' &&
      item.label !== 'Manage Club Portfolio',
  )

  return (
    <div
      className={cn(
        'flex min-h-[100svh] flex-col overflow-x-clip transition-colors duration-300',
        isClub
          ? 'bg-[#FAFAFA] text-[#0A0A0A]'
          : 'bg-[#FFFFFF] text-[#0A0A0A]',
      )}
    >
      {/* Top Header with Logo, Session Sign Out & Context-Aware Back Button */}
      <header
        className="fixed inset-x-0 top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF] py-3"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 min-[375px]:px-4 md:px-6 lg:px-8 xl:max-w-7xl">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio home"
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-lg md:min-h-[44px]"
          >
            <Logo
              variant="light"
              size="sm"
              className="h-7 w-auto min-[375px]:h-8 lg:h-9 xl:h-11"
              decorative
            />
          </button>

          <MobileHeaderMenu
            userName={mobileMenuUserName}
            userEmail={activeAccountEmail}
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
            {isClub ? (
              <Link
                to={clubSession ? '/club/portfolio' : '/club/login'}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Manage Club Portfolio</span>
              </Link>
            ) : (
              brandSession && (
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(true)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer'}</span>
                </button>
              )
            )}

            <MobileHeaderMenu
              userName={mobileMenuUserName}
              userEmail={activeAccountEmail}
              items={laptopDropdownItems}
              triggerLabel="Account / Menu"
              containerClassName="hidden lg:block xl:hidden"
            />
          </div>

          <div className="hidden min-w-0 items-center gap-2 xl:flex">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            {activeAccountLabel && (
              <span className="hidden max-w-[200px] truncate rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#0A0A0A] md:inline-flex">
                {activeAccountLabel}
              </span>
            )}

            {(isClub ? Boolean(clubSession) : Boolean(brandSession)) && (
              <>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(true)}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Account &amp; Privacy</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Sign Out / Switch Account</span>
                </button>
              </>
            )}

            {isClub ? (
              <Link
                to={clubSession ? '/club/portfolio' : '/club/login'}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] sm:px-4"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Manage Club Portfolio</span>
              </Link>
            ) : (
              brandSession && (
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(true)}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] sm:px-4"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer'}</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={handleBackClick}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{backButtonLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {!isClub && offerPublishedBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-30 px-4 sm:px-6">
          <div
            role="status"
            className="pointer-events-auto mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#166534] shadow-sm"
          >
            <div className="flex min-w-0 items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>
                Brand offer published! Your partner card is now live in the Clubs portal.
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/club"
                className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF]"
              >
                View in Clubs Portal →
              </Link>
              <button
                type="button"
                onClick={() => setOfferPublishedBanner(false)}
                aria-label="Dismiss notification"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#166534] hover:bg-[#DCFCE7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Conditional Showcase */}
      <main
        className={cn(
          'flex w-full flex-1 flex-col',
          !isCollegeSelect &&
            'mx-auto max-w-6xl justify-start px-3 pt-24 pb-12 min-[375px]:px-4 md:px-6 md:pt-28 lg:px-8 xl:max-w-7xl',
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
              className="isolate w-full"
            >
              <PartnerCollegesScrollShowcase
                portfolios={allPortfolios}
                hasLoaded={hasLoadedPortfolios}
                campusFilterSlug={selectedCollegeId}
                onClearCampusFilter={onBackToColleges}
                onConnectClub={(club) => setSponsorTargetClub(club)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${role}-overview`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{
                duration: reduced ? 0.14 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="isolate flex w-full flex-col items-center"
            >
              {/* Page Header */}
              <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
                <p className="cf-mono-label text-xs text-[#525252]">
                  For College Clubs &amp; Organisers
                </p>

                <h1 className="mt-3 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl">
                  Partner Brands
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                  Brands funding college fests, hackathons, and campus stalls
                </p>
              </div>

              <div className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5 xl:hidden">
                {PARTNER_BRAND_PANELS.map((panel, index) => (
                  <button
                    key={panel.id ?? `club-panel-${index}`}
                    type="button"
                    onClick={() => {
                      if (panel.id) {
                        navigate(`/club?brand=${encodeURIComponent(panel.id)}#join`)
                      } else {
                        navigate('/club#join')
                      }
                    }}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-left"
                  >
                    <div className="min-w-0">
                      <p className="cf-tabular-code font-sf-rounded text-xs font-bold text-[#1D4ED8]">
                        # {panel.code ?? String(index + 1).padStart(2, '0')}
                      </p>
                      <p className="break-words font-sf-display text-lg font-bold text-[#0A0A0A]">
                        {panel.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#0A0A0A]" aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="hidden w-full xl:block">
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
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {sponsorTargetClub && (
        <SponsorConnectModal
          key={sponsorTargetClub.id}
          club={sponsorTargetClub}
          collegeName={sponsorTargetClub.collegeName}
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
            setOfferPublishedBanner(true)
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

      <footer className="mt-auto border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-6 sm:px-6">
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
