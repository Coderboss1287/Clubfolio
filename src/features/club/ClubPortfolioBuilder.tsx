import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Edit3,
  ExternalLink,
  LogOut,
  Phone,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AccountSettingsModal } from '../../components/AccountSettingsModal'
import { ClubfolioLogo } from '../../components/ClubfolioLogo'
import { useToast } from '../../components/ui/toastContext'
import {
  COLLEGES,
  COLLEGE_CITIES,
  slugifyClubName,
} from '../../data/colleges'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { cn } from '../../lib/cn'
import { toSafeExternalUrl } from '../../lib/url'
import {
  CLUB_DOMAIN_TAGS,
  clubPortfolioSchema,
  normalizeUrl,
  type ClubPortfolioFormValues,
} from '../../lib/validation'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolioPrivate } from '../../types/portfolio'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const EVENT_DATE_OPTIONS: readonly string[] = (() => {
  const options: string[] = []
  for (let year = 2026; year <= 2028; year++) {
    for (const month of MONTH_NAMES) {
      options.push(`${month} ${year}`)
    }
  }
  return options
})()

const EMPTY_PORTFOLIO_VALUES: ClubPortfolioFormValues = {
  collegeSlug: '',
  clubName: '',
  domainTag: '',
  leadName: '',
  contactEmail: '',
  contactPhone: '',
  eventTitle: '',
  eventStartDate: '',
  eventEndDate: '',
  eventSchedule: '',
  expectedFootfall: 0,
  targetAudience: '',
  sponsorshipTiers: [{ tierName: '', amountInr: 0, deliverables: '' }],
  pastTrackRecord: '',
  deckUrl: '',
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

function resolveStartEndDates(portfolio: ClubPortfolioPrivate): {
  fromDate: string
  toDate: string
} {
  const explicitFrom = (portfolio.eventStartDate ?? '').trim()
  const explicitTo = (portfolio.eventEndDate ?? '').trim()
  if (explicitFrom && explicitTo) {
    return { fromDate: explicitFrom, toDate: explicitTo }
  }
  const combined = (portfolio.eventDates || portfolio.eventSchedule || '').trim()
  if (!combined) {
    return { fromDate: explicitFrom, toDate: explicitTo || explicitFrom }
  }
  const parts = combined
    .split(/\s*[–—-]\s*|\s+to\s+/i)
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    return { fromDate: explicitFrom || parts[0], toDate: explicitTo || parts[1] }
  }
  return {
    fromDate: explicitFrom || combined,
    toDate: explicitTo || combined,
  }
}

function formatDateRange(fromDate: string, toDate: string): string {
  const from = fromDate.trim()
  const to = toDate.trim()
  if (from && to) {
    return from === to ? from : `${from} – ${to}`
  }
  return from || to
}

export function ClubPortfolioBuilder() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { clubSession, signOutClub, deleteAccount } = useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false)

  const sessionEmail = (
    clubSession?.email ||
    clubSession?.studentEmail ||
    ''
  )
    .trim()
    .toLowerCase()

  const [myPortfolios, setMyPortfolios] = useState<ClubPortfolioPrivate[]>([])
  const [loadingMine, setLoadingMine] = useState<boolean>(true)
  const [selectedCopyId, setSelectedCopyId] = useState<string>('')
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(
    null,
  )
  const [publishedPreview, setPublishedPreview] =
    useState<ClubPortfolioPrivate | null>(null)
  const [duplicateNotice, setDuplicateNotice] = useState<{
    collegeName: string
    clubName: string
    ownedCopyId?: string
  } | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useDocumentMeta({
    title: 'Manage Club Portfolios — Clubfolio',
    description:
      'Register college clubs, manage multiple submitted portfolios, and publish upcoming event decks on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  const refreshMyPortfolios = useCallback(
    async (preferredCopyId?: string) => {
      if (!sessionEmail) {
        setMyPortfolios([])
        setLoadingMine(false)
        return
      }
      const mine = await clubfolioService.listMyClubPortfolios(sessionEmail)
      setMyPortfolios(mine)
      setLoadingMine(false)
      if (preferredCopyId) {
        setSelectedCopyId(preferredCopyId)
      } else {
        setSelectedCopyId((prev) =>
          prev && mine.some((m) => m.id === prev)
            ? prev
            : (mine[0]?.id ?? ''),
        )
      }
    },
    [sessionEmail],
  )

  useEffect(() => {
    let active = true
    const load = () => {
      if (!sessionEmail) {
        setMyPortfolios([])
        setLoadingMine(false)
        return
      }
      void clubfolioService.listMyClubPortfolios(sessionEmail).then((mine) => {
        if (!active) return
        setMyPortfolios(mine)
        setLoadingMine(false)
        setSelectedCopyId((prev) =>
          prev && mine.some((m) => m.id === prev)
            ? prev
            : (mine[0]?.id ?? ''),
        )
      })
    }

    load()
    window.addEventListener('clubfolio:portfolios-updated', load)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', load)
    }
  }, [sessionEmail])

  const portfolioForm = useForm<ClubPortfolioFormValues>({
    resolver: zodResolver(clubPortfolioSchema),
    mode: 'onBlur',
    defaultValues: {
      ...EMPTY_PORTFOLIO_VALUES,
      collegeSlug: clubSession?.collegeId ?? '',
      leadName: clubSession?.name || clubSession?.studentName || '',
      contactEmail: sessionEmail,
    },
  })

  const tiersArray = useFieldArray({
    control: portfolioForm.control,
    name: 'sponsorshipTiers',
  })

  useEffect(() => {
    if (editingPortfolioId) return
    const sessionLead = clubSession?.name || clubSession?.studentName || ''
    if (sessionLead && !portfolioForm.getValues('leadName')) {
      portfolioForm.setValue('leadName', sessionLead)
    }
    if (sessionEmail && !portfolioForm.getValues('contactEmail')) {
      portfolioForm.setValue('contactEmail', sessionEmail)
    }
  }, [clubSession, sessionEmail, editingPortfolioId, portfolioForm])

  const legacyDateOptions = useMemo(() => {
    const extras = new Set<string>()
    for (const item of myPortfolios) {
      const { fromDate, toDate } = resolveStartEndDates(item)
      if (fromDate && !EVENT_DATE_OPTIONS.includes(fromDate)) {
        extras.add(fromDate)
      }
      if (toDate && !EVENT_DATE_OPTIONS.includes(toDate)) {
        extras.add(toDate)
      }
    }
    return Array.from(extras)
  }, [myPortfolios])

  const getCollegeName = (slugOrId: string, fallbackName?: string) => {
    if (fallbackName && fallbackName.trim()) {
      return (
        COLLEGES.find((c) => c.id === slugOrId)?.name ?? fallbackName.trim()
      )
    }
    return COLLEGES.find((c) => c.id === slugOrId)?.name ?? slugOrId
  }

  const selectedCopy = useMemo(
    () => myPortfolios.find((item) => item.id === selectedCopyId) ?? null,
    [myPortfolios, selectedCopyId],
  )

  const startBlankCreate = () => {
    setEditingPortfolioId(null)
    setDuplicateNotice(null)
    setSubmitError(null)
    setPublishedPreview(null)
    portfolioForm.reset({
      ...EMPTY_PORTFOLIO_VALUES,
      collegeSlug: '',
      leadName: clubSession?.name || clubSession?.studentName || '',
      contactEmail: sessionEmail,
    })
    const formEl = document.getElementById('portfolio-form')
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const loadCopyIntoForm = (copy: ClubPortfolioPrivate) => {
    const resolvedCollegeId =
      copy.collegeId ||
      copy.collegeSlug ||
      COLLEGES.find(
        (c) =>
          c.name.trim().toLowerCase() ===
          (copy.collegeName ?? '').trim().toLowerCase(),
      )?.id ||
      ''
    const { fromDate, toDate } = resolveStartEndDates(copy)

    setEditingPortfolioId(copy.id)
    setDuplicateNotice(null)
    setSubmitError(null)
    setPublishedPreview(null)
    setSelectedCopyId(copy.id)

    portfolioForm.reset({
      collegeSlug: resolvedCollegeId,
      clubName: copy.clubName,
      domainTag: copy.domainTag ?? '',
      leadName: copy.leadName || copy.headName || '',
      contactEmail: copy.contactEmail || copy.headEmail || sessionEmail,
      contactPhone: copy.contactPhone || copy.headPhone || '',
      eventTitle: copy.eventTitle,
      eventStartDate: fromDate,
      eventEndDate: toDate,
      eventSchedule: formatDateRange(fromDate, toDate),
      expectedFootfall: Number(copy.expectedFootfall ?? 0),
      targetAudience: copy.targetAudience ?? '',
      sponsorshipTiers:
        Array.isArray(copy.sponsorshipTiers) && copy.sponsorshipTiers.length > 0
          ? copy.sponsorshipTiers
          : [{ tierName: '', amountInr: 0, deliverables: '' }],
      pastTrackRecord: copy.pastTrackRecord ?? copy.pastSponsors ?? '',
      deckUrl: copy.deckUrl ?? copy.brochureUrl ?? '',
    })

    const formEl = document.getElementById('portfolio-form')
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleFormSubmit = async (values: ClubPortfolioFormValues) => {
    setDuplicateNotice(null)
    setSubmitError(null)
    if (!editingPortfolioId && !eligibilityConfirmed) {
      setSubmitError('Please confirm you are 18+ and an authorized club representative.')
      return
    }
    const collegeObj = COLLEGES.find((c) => c.id === values.collegeSlug)
    const collegeId = collegeObj?.id ?? values.collegeSlug
    const collegeName = collegeObj?.name ?? getCollegeName(values.collegeSlug)
    const scheduleLabel = formatDateRange(
      values.eventStartDate,
      values.eventEndDate,
    )
    const clubSlug = slugifyClubName(values.clubName)

    if (editingPortfolioId) {
      const res = await clubfolioService.updatePortfolio({
        id: editingPortfolioId,
        collegeId,
        collegeSlug: collegeId,
        collegeName,
        clubName: values.clubName.trim(),
        domainTag: values.domainTag.trim(),
        sessionEmail,
        leadName: values.leadName.trim(),
        contactEmail: values.contactEmail.trim(),
        contactPhone: values.contactPhone.trim(),
        eventTitle: values.eventTitle.trim(),
        eventSchedule: scheduleLabel,
        eventStartDate: values.eventStartDate,
        eventEndDate: values.eventEndDate,
        expectedFootfall: values.expectedFootfall,
        targetAudience: values.targetAudience.trim(),
        sponsorshipTiers: values.sponsorshipTiers,
        pastTrackRecord: values.pastTrackRecord?.trim() || '',
        deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
        eligibilityConfirmed: true,
      })

      if (!res.ok || !res.receipt) {
        const errMsg =
          res.error ?? 'Could not save updates for this club portfolio.'
        setSubmitError(errMsg)
        showToast({
          title: 'Update blocked',
          description: errMsg,
        })
        return
      }

      const saved = res.receipt.record
      setPublishedPreview(saved)
      setEditingPortfolioId(null)
      setEligibilityConfirmed(false)
      portfolioForm.reset({
        ...EMPTY_PORTFOLIO_VALUES,
        collegeSlug: '',
        leadName: clubSession?.name || clubSession?.studentName || '',
        contactEmail: sessionEmail,
      })
      await refreshMyPortfolios(saved.id)
      showToast({
        title: 'Portfolio copy updated',
        description: res.receipt.notice,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const result = await clubfolioService.createPortfolio({
      ...values,
      collegeId,
      collegeSlug: collegeId,
      collegeName,
      clubSlug,
      committeeSlug: clubSlug,
      domainTag: values.domainTag.trim(),
      ownerEmail: sessionEmail || values.contactEmail.trim().toLowerCase(),
      eventSchedule: scheduleLabel,
      eventStartDate: values.eventStartDate,
      eventEndDate: values.eventEndDate,
      pastTrackRecord: values.pastTrackRecord?.trim() || '',
      deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
      eligibilityConfirmed: true,
    })

    if (!result.ok) {
      if (result.duplicate) {
        const ownedMatch = myPortfolios.find(
          (item) => item.id === result.duplicate?.id,
        )
        setDuplicateNotice({
          collegeName,
          clubName: result.duplicate.clubName,
          ownedCopyId: ownedMatch?.id,
        })
      } else {
        const errMsg = result.error ?? 'Could not register club portfolio.'
        setSubmitError(errMsg)
        showToast({
          title: 'Registration blocked',
          description: errMsg,
        })
      }
      return
    }

    if (result.receipt) {
      const saved = result.receipt.record
      setPublishedPreview(saved)
      setEligibilityConfirmed(false)
      portfolioForm.reset({
        ...EMPTY_PORTFOLIO_VALUES,
        collegeSlug: '',
        leadName: clubSession?.name || clubSession?.studentName || '',
        contactEmail: sessionEmail,
      })
      await refreshMyPortfolios(saved.id)
      showToast({
        title: 'Club registered & published',
        description: result.receipt.notice,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const inputClass =
    'w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#000000] transition-colors hover:border-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2'

  if (!clubSession) {
    return <Navigate to="/club/login" replace />
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      {/* Standalone Pure White Top Header with Blinking ClubfolioLogo, Google Account, Sign Out & Back */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#0047FF]">
              <span className="max-w-[220px] truncate sm:max-w-none">
                {clubSession.name || clubSession.studentName}
                {sessionEmail && ` · ${sessionEmail}`}
              </span>
            </span>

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

            <Link
              to="/club"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Offers</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
        {/* Page Heading & Quick Add CTA */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
          <div>
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#0047FF]">
              Club Portal · Portfolios &amp; Committees
            </p>
            <h1 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#000000] sm:text-4xl">
              Manage Club Portfolios
            </h1>
            <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
              Register one or more clubs and committees under your Google
              account, review each saved copy, and update details anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={startBlankCreate}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Another Club / Committee</span>
          </button>
        </div>

        {/* Live Published / Updated Confirmation Card */}
        {publishedPreview && (
          <div className="mt-8 rounded-xl border border-[#0047FF] bg-[#F8FAFC] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0047FF] text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
                    Live in Brand View ·{' '}
                    {getCollegeName(
                      publishedPreview.collegeId ||
                        publishedPreview.collegeSlug,
                      publishedPreview.collegeName,
                    )}
                    {publishedPreview.domainTag
                      ? ` · ${publishedPreview.domainTag}`
                      : ''}
                  </p>
                  <h2 className="mt-0.5 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000]">
                    {publishedPreview.clubName} — {publishedPreview.eventTitle}
                  </h2>
                </div>
              </div>

              <Link
                to={`/?role=brand&campus=${encodeURIComponent(
                  publishedPreview.collegeId || publishedPreview.collegeSlug,
                )}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#000000]"
              >
                <span>View Campus Club List</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Event Dates
                </p>
                <p className="mt-1 font-medium text-[#000000]">
                  {publishedPreview.eventDates ||
                    publishedPreview.eventSchedule}
                </p>
              </div>
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Expected Footfall
                </p>
                <p className="mt-1 font-sf-rounded font-bold tabular-nums text-[#000000]">
                  {publishedPreview.expectedFootfall.toLocaleString('en-IN')}{' '}
                  Students
                </p>
              </div>
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Club Head
                </p>
                <p className="mt-1 text-[#000000]">
                  {publishedPreview.leadName || publishedPreview.headName} (
                  {publishedPreview.contactEmail || publishedPreview.headEmail})
                </p>
              </div>
            </div>
          </div>
        )}

        {/* My Submitted Portfolios Section (Visible when user has >= 1 submitted portfolio) */}
        {!loadingMine && myPortfolios.length > 0 && (
          <section
            aria-label="My Submitted Portfolios"
            className="mt-8 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000] sm:text-2xl">
                    My Submitted Portfolios
                  </h2>
                  <span className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                    {myPortfolios.length} Submitted
                  </span>
                </div>
                <p className="mt-1 font-sf-text text-xs text-[#475569] sm:text-sm">
                  Review your submitted copies below or load any club portfolio
                  into the form to edit.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Select a saved portfolio copy"
                  value={selectedCopyId}
                  onChange={(e) => setSelectedCopyId(e.target.value)}
                  className="min-h-[40px] min-w-[230px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-text text-xs font-semibold text-[#000000] focus-visible:outline-2 focus-visible:outline-[#0047FF]"
                >
                  <option value="">Select a saved portfolio copy...</option>
                  {myPortfolios.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.clubName} —{' '}
                      {getCollegeName(
                        item.collegeId || item.collegeSlug,
                        item.collegeName,
                      )}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={startBlankCreate}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-[#000000] transition-colors hover:border-[#0047FF] hover:text-[#0047FF]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Another Club / Committee</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Scrollable List of Submitted Copies */}
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1 lg:col-span-5">
                {myPortfolios.map((item, index) => {
                  const isSelected = selectedCopy?.id === item.id
                  const collegeDisplay = getCollegeName(
                    item.collegeId || item.collegeSlug,
                    item.collegeName,
                  )
                  const phoneDisplay = item.headPhone || item.contactPhone
                  const scheduleDisplay =
                    item.eventDates || item.eventSchedule || '—'
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedCopyId(item.id)}
                      className={cn(
                        'w-full cursor-pointer rounded-xl border p-4 text-left transition-colors',
                        isSelected
                          ? 'border-[#0047FF] bg-[#FFFFFF]'
                          : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#94A3B8]',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sf-rounded text-[11px] font-bold tabular-nums text-[#0047FF]">
                          #{String(index + 1).padStart(2, '0')} ·{' '}
                          {item.domainTag || 'Campus Club'}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-[#0047FF] px-2 py-0.5 font-sf-rounded text-[10px] font-bold text-[#FFFFFF]">
                            Selected
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1.5 font-sf-display text-base font-bold text-[#000000]">
                        {item.clubName}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#475569]">
                        {collegeDisplay}
                      </p>

                      <div className="mt-3 space-y-1 border-t border-[#E2E8F0] pt-2.5 text-xs text-[#475569]">
                        <p className="truncate font-semibold text-[#0F172A]">
                          Event: {item.eventTitle}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{scheduleDisplay}</span>
                        </p>
                        {phoneDisplay && (
                          <p className="flex items-center gap-1.5 tabular-nums">
                            <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{phoneDisplay}</span>
                          </p>
                        )}
                        {item.sponsorshipTiers.length > 0 && (
                          <p className="font-sf-rounded font-semibold tabular-nums text-[#0047FF]">
                            {item.sponsorshipTiers.length} Sponsorship Tier
                            {item.sponsorshipTiers.length > 1 ? 's' : ''} (
                            {item.sponsorshipTiers
                              .map((t) =>
                                `${t.tierName}: ${formatInr(Number(t.amountInr ?? 0))}`,
                              )
                              .join(' · ')}
                            )
                          </p>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Clean Read-Only Preview of Selected Submitted Copy */}
              <div className="lg:col-span-7">
                {selectedCopy ? (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                      <div>
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                          {getCollegeName(
                            selectedCopy.collegeId || selectedCopy.collegeSlug,
                            selectedCopy.collegeName,
                          )}
                          {selectedCopy.domainTag
                            ? ` · ${selectedCopy.domainTag}`
                            : ''}
                        </p>
                        <h3 className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000]">
                          {selectedCopy.clubName}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadCopyIntoForm(selectedCopy)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0047FF] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Load Copy into Form to Edit</span>
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          Flagship Event
                        </p>
                        <p className="mt-1 font-semibold text-[#000000]">
                          {selectedCopy.eventTitle || '—'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {selectedCopy.eventDates ||
                            selectedCopy.eventSchedule ||
                            '—'}
                        </p>
                      </div>

                      <div>
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          Footfall &amp; Target Audience
                        </p>
                        <p className="mt-1 font-sf-rounded font-bold tabular-nums text-[#000000]">
                          {Number(
                            selectedCopy.expectedFootfall ?? 0,
                          ).toLocaleString('en-IN')}{' '}
                          Students
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {selectedCopy.targetAudience || '—'}
                        </p>
                      </div>

                      <div>
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          Club Head Contact
                        </p>
                        <p className="mt-1 font-semibold text-[#000000]">
                          {selectedCopy.headName ||
                            selectedCopy.leadName ||
                            '—'}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-[#475569]">
                          {selectedCopy.headEmail ||
                            selectedCopy.contactEmail ||
                            '—'}
                        </p>
                        <p className="mt-0.5 font-sf-rounded text-xs font-bold tabular-nums text-[#000000]">
                          {selectedCopy.headPhone ||
                            selectedCopy.contactPhone ||
                            '—'}
                        </p>
                      </div>

                      <div>
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          Past Sponsors &amp; Deck
                        </p>
                        <p className="mt-1 text-xs text-[#0F172A]">
                          {selectedCopy.pastSponsors ||
                            selectedCopy.pastTrackRecord ||
                            'None listed'}
                        </p>
                        {(() => {
                          const safeDeckUrl = toSafeExternalUrl(
                            selectedCopy.brochureUrl || selectedCopy.deckUrl,
                          )
                          if (!safeDeckUrl) return null
                          return (
                            <a
                              href={safeDeckUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center gap-1 font-sf-rounded text-xs font-bold text-[#0047FF] hover:underline"
                            >
                              <span>Open Brochure</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )
                        })()}
                      </div>
                    </div>

                    {selectedCopy.sponsorshipTiers.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4">
                        <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                          Sponsorship Tiers
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {selectedCopy.sponsorshipTiers.map((tier, idx) => (
                            <div
                              key={`${selectedCopy.id}-copy-tier-${idx}`}
                              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-sf-display text-xs font-bold text-[#000000]">
                                  {tier.tierName}
                                </span>
                                <span className="font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                                  {formatInr(Number(tier.amountInr ?? 0))}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#475569]">
                                {tier.deliverables}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                    Select a submitted club portfolio card or choose one from
                    the switcher dropdown to inspect its saved copy.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Unified Club Portfolio Form (Create New or Edit Loaded Copy) */}
        <form
          id="portfolio-form"
          onSubmit={portfolioForm.handleSubmit(handleFormSubmit)}
          noValidate
          className="mt-8 space-y-8 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8"
        >
          {editingPortfolioId && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0047FF] bg-[#FFFFFF] p-4">
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                  Editing Saved Portfolio Copy
                </p>
                <p className="mt-0.5 font-sf-display text-base font-bold text-[#000000]">
                  {portfolioForm.getValues('clubName') || 'Selected Club'}
                </p>
              </div>
              <button
                type="button"
                onClick={startBlankCreate}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#475569] hover:border-[#000000] hover:text-[#000000]"
              >
                <span>Cancel Edit &amp; Start Blank</span>
              </button>
            </div>
          )}

          {/* Inline Backend Error Banner */}
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626] bg-[#FEF2F2] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="font-sf-display text-sm font-bold text-[#991B1B]">
                    Could not save club portfolio
                  </p>
                  <p className="mt-1 font-sf-text text-sm text-[#991B1B]">
                    {submitError}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Duplicate Registration Blocker Banner */}
          {duplicateNotice && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="font-sf-display text-base font-bold text-[#000000]">
                    {duplicateNotice.clubName} is already registered under{' '}
                    {duplicateNotice.collegeName}.
                  </p>
                  <p className="mt-1 font-sf-text text-sm text-[#475569]">
                    Duplicate club registrations under the same campus are not
                    allowed.
                  </p>
                  {duplicateNotice.ownedCopyId && (
                    <button
                      type="button"
                      onClick={() => {
                        const copy = myPortfolios.find(
                          (item) => item.id === duplicateNotice.ownedCopyId,
                        )
                        if (copy) loadCopyIntoForm(copy)
                      }}
                      className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0047FF] px-4 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Load Existing Copy to Edit</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section 1: Campus & Club Identity */}
          <div>
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
              1. Campus &amp; Club Identity
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              Choose your college campus and enter your official club or
              committee name.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="port-collegeSlug"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Select Your College <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="port-collegeSlug"
                  aria-invalid={Boolean(portfolioForm.formState.errors.collegeSlug)}
                  {...portfolioForm.register('collegeSlug')}
                  className={inputClass}
                >
                  <option value="">Select your college campus</option>
                  {COLLEGE_CITIES.map((city) => (
                    <optgroup key={city} label={city}>
                      {COLLEGES.filter((c) => c.city === city).map(
                        (college) => (
                          <option key={college.id} value={college.id}>
                            {college.name}
                          </option>
                        ),
                      )}
                    </optgroup>
                  ))}
                </select>
                {portfolioForm.formState.errors.collegeSlug && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.collegeSlug.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-clubName"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Club / Committee Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-clubName"
                  type="text"
                  aria-invalid={Boolean(portfolioForm.formState.errors.clubName)}
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('clubName')}
                />
                {portfolioForm.formState.errors.clubName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.clubName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-domainTag"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Club Domain Tag <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="port-domainTag"
                  className={inputClass}
                  {...portfolioForm.register('domainTag')}
                >
                  <option value="">Select club domain</option>
                  {CLUB_DOMAIN_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
                {portfolioForm.formState.errors.domainTag && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.domainTag.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Current Club Head Details */}
          <div className="border-t border-[#E2E8F0] pt-6">
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
              2. Club Head Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="port-leadName"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Club Head Full Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-leadName"
                  type="text"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('leadName')}
                />
                {portfolioForm.formState.errors.leadName && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.leadName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-contactEmail"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Official Email <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-contactEmail"
                  type="email"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('contactEmail')}
                />
                {portfolioForm.formState.errors.contactEmail && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.contactEmail.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-contactPhone"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Phone / WhatsApp <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-contactPhone"
                  type="tel"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('contactPhone')}
                />
                {portfolioForm.formState.errors.contactPhone && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.contactPhone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Flagship Event & Sponsorship Portfolio */}
          <div className="border-t border-[#E2E8F0] pt-6">
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
              3. Event &amp; Sponsorship Portfolio
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <label
                  htmlFor="port-eventTitle"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Flagship Event Title <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-eventTitle"
                  type="text"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('eventTitle')}
                />
                {portfolioForm.formState.errors.eventTitle && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.eventTitle.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-eventStartDate"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Event From <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="port-eventStartDate"
                  className={inputClass}
                  {...portfolioForm.register('eventStartDate')}
                >
                  <option value="">Select start month</option>
                  {legacyDateOptions.map((option) => (
                    <option key={`from-legacy-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                  {EVENT_DATE_OPTIONS.map((option) => (
                    <option key={`from-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {portfolioForm.formState.errors.eventStartDate && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.eventStartDate.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-eventEndDate"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Event To <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="port-eventEndDate"
                  className={inputClass}
                  {...portfolioForm.register('eventEndDate')}
                >
                  <option value="">Select end month</option>
                  {legacyDateOptions.map((option) => (
                    <option key={`to-legacy-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                  {EVENT_DATE_OPTIONS.map((option) => (
                    <option key={`to-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {portfolioForm.formState.errors.eventEndDate && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.eventEndDate.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-expectedFootfall"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Expected Student Footfall{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-expectedFootfall"
                  type="number"
                  min={20}
                  step={10}
                  placeholder=""
                  className={`${inputClass} tabular-nums`}
                  {...portfolioForm.register('expectedFootfall', {
                    valueAsNumber: true,
                  })}
                />
                {portfolioForm.formState.errors.expectedFootfall && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.expectedFootfall.message}
                  </p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="port-targetAudience"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Target Audience / Departments{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="port-targetAudience"
                  type="text"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('targetAudience')}
                />
                {portfolioForm.formState.errors.targetAudience && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.targetAudience.message}
                  </p>
                )}
              </div>
            </div>

            {/* Sponsorship Tiers */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#000000]">
                    Sponsorship Tiers &amp; Deliverables{' '}
                    <span className="text-[#DC2626]">*</span>
                  </p>
                  <p className="text-xs text-[#475569]">
                    Define ₹ tiers (Title Sponsor, Associate Sponsor, Stall
                    Partner) and exact deliverables.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    tiersArray.append({
                      tierName: '',
                      amountInr: 0,
                      deliverables: '',
                    })
                  }
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#0047FF] hover:text-[#0047FF]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Tier</span>
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {tiersArray.fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor={`port-tier-name-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Tier Name
                        </label>
                        <input
                          id={`port-tier-name-${index}`}
                          type="text"
                          placeholder=""
                          className={inputClass}
                          {...portfolioForm.register(
                            `sponsorshipTiers.${index}.tierName`,
                          )}
                        />
                        {portfolioForm.formState.errors.sponsorshipTiers?.[
                          index
                        ]?.tierName && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {
                              portfolioForm.formState.errors.sponsorshipTiers[
                                index
                              ]?.tierName?.message
                            }
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`port-tier-amount-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Amount (₹ INR)
                        </label>
                        <input
                          id={`port-tier-amount-${index}`}
                          type="number"
                          min={1000}
                          step={500}
                          placeholder=""
                          className={`${inputClass} tabular-nums`}
                          {...portfolioForm.register(
                            `sponsorshipTiers.${index}.amountInr`,
                            { valueAsNumber: true },
                          )}
                        />
                        {portfolioForm.formState.errors.sponsorshipTiers?.[
                          index
                        ]?.amountInr && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {
                              portfolioForm.formState.errors.sponsorshipTiers[
                                index
                              ]?.amountInr?.message
                            }
                          </p>
                        )}
                      </div>

                      <div className="flex items-end sm:col-span-3 sm:justify-end">
                        {tiersArray.fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => tiersArray.remove(index)}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="sm:col-span-12">
                        <label
                          htmlFor={`port-tier-deliverables-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Deliverables
                        </label>
                        <input
                          id={`port-tier-deliverables-${index}`}
                          type="text"
                          placeholder=""
                          className={inputClass}
                          {...portfolioForm.register(
                            `sponsorshipTiers.${index}.deliverables`,
                          )}
                        />
                        {portfolioForm.formState.errors.sponsorshipTiers?.[
                          index
                        ]?.deliverables && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {
                              portfolioForm.formState.errors.sponsorshipTiers[
                                index
                              ]?.deliverables?.message
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="port-pastTrackRecord"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Past Sponsors / Track Record (optional)
                </label>
                <textarea
                  id="port-pastTrackRecord"
                  rows={3}
                  placeholder=""
                  className={`${inputClass} min-h-[88px] resize-y`}
                  {...portfolioForm.register('pastTrackRecord')}
                />
              </div>

              <div>
                <label
                  htmlFor="port-deckUrl"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Brochure / Deck URL (optional)
                </label>
                <input
                  id="port-deckUrl"
                  type="url"
                  aria-invalid={Boolean(portfolioForm.formState.errors.deckUrl)}
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('deckUrl')}
                />
                {portfolioForm.formState.errors.deckUrl && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#DC2626]">
                    {portfolioForm.formState.errors.deckUrl.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-xs text-[#334155]">
            <p className="font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#0047FF]">
              Pricing &amp; Fee Transparency
            </p>
            <p className="mt-1">
              Clubfolio charges <strong>₹0 platform fees</strong>. All ₹ tier
              deliverables listed above represent direct commitments between your
              student committee and sponsoring brands.
            </p>
          </div>

          {!editingPortfolioId && (
            <label
              htmlFor="port-eligibilityConfirmed"
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 text-xs text-[#334155]"
            >
              <input
                id="port-eligibilityConfirmed"
                type="checkbox"
                checked={eligibilityConfirmed}
                aria-invalid={Boolean(submitError && !eligibilityConfirmed)}
                onChange={(e) => {
                  setEligibilityConfirmed(e.target.checked)
                  if (submitError) setSubmitError(null)
                }}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0047FF]"
              />
              <span>
                I confirm I am at least <strong>18 years old</strong>, an
                authorized student office-bearer for this club, have institutional
                authority to seek sponsorships, and agree to the{' '}
                <Link
                  to="/sponsorship-policy"
                  className="font-semibold text-[#0047FF] underline"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#DC2626]">*</span>
              </span>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
            <p className="text-xs text-[#475569]">
              {editingPortfolioId
                ? 'Saving overwrites the selected portfolio copy cleanly in D1.'
                : 'Once registered, your club appears immediately inside your campus showcase for brands.'}
            </p>
            <button
              type="submit"
              disabled={portfolioForm.formState.isSubmitting}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-6 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
            >
              <span>
                {portfolioForm.formState.isSubmitting
                  ? editingPortfolioId
                    ? 'Saving Updates...'
                    : 'Registering Club...'
                  : editingPortfolioId
                    ? 'Save Portfolio Updates'
                    : 'Register & Publish Club Portfolio'}
              </span>
            </button>
          </div>
        </form>
      </main>

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={sessionEmail}
        roleLabel="Club Lead"
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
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
