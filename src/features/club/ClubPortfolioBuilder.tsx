import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Edit3,
  ExternalLink,
  HelpCircle,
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
import { ThemeToggle } from '../../components/ThemeToggle'
import { POLICY_VERSION } from '../../lib/policyVersion'
import { MobileHeaderMenu, type MobileMenuItem } from '../../components/MobileHeaderMenu'
import { useToast } from '../../components/ui/toastContext'
import {
  COLLEGE_CITIES,
  COLLEGE_FORM_STREAMS,
  normalizeCityName,
  slugifyClubName,
} from '../../data/colleges'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { cn } from '../../lib/cn'
import { toSafeExternalUrl } from '../../lib/url'
import { formatMiddleTruncate } from '../../utils/formatMiddleTruncate'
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
  collegeName: '',
  city: 'Mumbai',
  stream: COLLEGE_FORM_STREAMS[0],
  clubName: '',
  domainTag: '',
  leadName: '',
  contactEmail: '',
  contactPhone: '',
  eventTitle: '',
  eventStartDate: '',
  eventEndDate: '',
  eventSchedule: '',
  description: '',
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
      collegeName: clubSession?.collegeName ?? '',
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
      return fallbackName.trim()
    }
    return slugOrId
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
      collegeName: '',
      leadName: clubSession?.name || clubSession?.studentName || '',
      contactEmail: sessionEmail,
    })
    const formEl = document.getElementById('portfolio-form')
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const loadCopyIntoForm = (copy: ClubPortfolioPrivate) => {
    const resolvedCollegeName =
      copy.collegeName?.trim() ||
      copy.collegeSlug?.replace(/-/g, ' ') ||
      ''
    const resolvedCity = normalizeCityName(copy.city) || 'Mumbai'
    const resolvedStream = COLLEGE_FORM_STREAMS.includes(
      copy.stream as (typeof COLLEGE_FORM_STREAMS)[number],
    )
      ? (copy.stream as (typeof COLLEGE_FORM_STREAMS)[number])
      : COLLEGE_FORM_STREAMS[0]
    const { fromDate, toDate } = resolveStartEndDates(copy)

    setEditingPortfolioId(copy.id)
    setDuplicateNotice(null)
    setSubmitError(null)
    setPublishedPreview(null)
    setSelectedCopyId(copy.id)

    portfolioForm.reset({
      collegeName: resolvedCollegeName,
      city: resolvedCity,
      stream: resolvedStream,
      clubName: copy.clubName,
      domainTag: copy.domainTag ?? '',
      leadName: copy.leadName || copy.headName || '',
      contactEmail: copy.contactEmail || copy.headEmail || sessionEmail,
      contactPhone: copy.contactPhone || copy.headPhone || '',
      eventTitle: copy.eventTitle || copy.eventName || '',
      eventStartDate: fromDate,
      eventEndDate: toDate,
      eventSchedule: formatDateRange(fromDate, toDate),
      description: copy.description ?? '',
      expectedFootfall: Number(copy.expectedFootfall ?? copy.footfall ?? 0),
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
    const cleanCollegeName = values.collegeName.trim()
    const collegeId = slugifyClubName(cleanCollegeName)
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
        collegeName: cleanCollegeName,
        city: values.city,
        stream: values.stream,
        clubName: values.clubName.trim(),
        domainTag: values.domainTag.trim(),
        sessionEmail,
        leadName: values.leadName.trim(),
        contactEmail: values.contactEmail.trim(),
        contactPhone: values.contactPhone.trim(),
        eventTitle: values.eventTitle.trim(),
        eventName: values.eventTitle.trim(),
        description: values.description?.trim() || '',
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
          tone: 'error',
        })
        return
      }

      const saved = res.receipt.record
      setPublishedPreview(saved)
      setEditingPortfolioId(null)
      setEligibilityConfirmed(false)
      portfolioForm.reset({
        ...EMPTY_PORTFOLIO_VALUES,
        collegeName: '',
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
      collegeName: cleanCollegeName,
      city: values.city,
      stream: values.stream,
      clubSlug,
      committeeSlug: clubSlug,
      domainTag: values.domainTag.trim(),
      ownerEmail: sessionEmail || values.contactEmail.trim().toLowerCase(),
      eventTitle: values.eventTitle.trim(),
      eventName: values.eventTitle.trim(),
      description: values.description?.trim() || '',
      eventSchedule: scheduleLabel,
      eventStartDate: values.eventStartDate,
      eventEndDate: values.eventEndDate,
      pastTrackRecord: values.pastTrackRecord?.trim() || '',
      deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
      eligibilityConfirmed: true,
      policyVersion: POLICY_VERSION,
    })

    if (!result.ok) {
      if (result.duplicate) {
        const ownedMatch = myPortfolios.find(
          (item) => item.id === result.duplicate?.id,
        )
        setDuplicateNotice({
          collegeName: cleanCollegeName,
          clubName: result.duplicate.clubName,
          ownedCopyId: ownedMatch?.id,
        })
      } else {
        const errMsg = result.error ?? 'Could not register club portfolio.'
        setSubmitError(errMsg)
        showToast({
          title: 'Registration blocked',
          description: errMsg,
          tone: 'error',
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
        collegeName: '',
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
    'w-full min-h-[44px] rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-base text-[#0A0A0A] transition-colors hover:border-[#D4D4D4] focus:border-[#1D4ED8] focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:hover:border-white/20 dark:focus:border-[#3B82F6] sm:text-sm'

  if (!clubSession) {
    return <Navigate to="/club/login" replace />
  }

  const builderUserName = (
    clubSession.name ||
    clubSession.studentName ||
    'Club Lead'
  ).trim()

  const mobileMenuItems: MobileMenuItem[] = [
    {
      label: '← Back to Offers',
      icon: <ArrowLeft className="h-4 w-4" />,
      tone: 'primary',
      onSelect: () => navigate('/club'),
    },
    {
      label: 'FAQs',
      icon: <HelpCircle className="h-4 w-4" />,
      onSelect: () => navigate('/faq'),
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
    (item) => item.label !== '← Back to Offers',
  )

  return (
    <div className="min-h-[100svh] overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-200 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      {/* Standalone Pure White Top Header with Blinking ClubfolioLogo, Google Account, Sign Out & Back */}
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0D121B]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 min-[375px]:px-4 md:px-6 lg:px-8 xl:max-w-7xl">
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

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <MobileHeaderMenu
              userName={builderUserName}
              userEmail={sessionEmail}
              items={mobileMenuItems}
              triggerLabel="Menu"
              containerClassName="lg:hidden"
            />
          </div>

          {/* Laptop header (1024px - 1279px): compact FAQs link + primary role CTA + Account / Menu dropdown */}
          <div className="hidden items-center gap-2.5 lg:flex xl:hidden">
            <ThemeToggle />
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              FAQs
            </Link>
            <Link
              to="/club"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Offers</span>
            </Link>

            <MobileHeaderMenu
              userName={builderUserName}
              userEmail={sessionEmail}
              items={laptopDropdownItems}
              triggerLabel="Account / Menu"
              containerClassName="hidden lg:block xl:hidden"
            />
          </div>

          <div className="hidden min-w-0 items-center gap-2 xl:flex">
            <ThemeToggle />
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              FAQs
            </Link>
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
              <span className="max-w-[220px] truncate sm:max-w-xs">
                {clubSession.name || clubSession.studentName}
                {sessionEmail && ` · ${sessionEmail}`}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:text-[#60A5FA]"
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
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>

            <Link
              to="/club"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Offers</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 py-8 min-[375px]:px-4 md:px-6 md:py-10 lg:px-8 lg:py-12 xl:max-w-7xl">
        {/* Page Heading & Quick Add CTA */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6 dark:border-white/[0.08]">
          <div className="min-w-0">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
              Club Portal · Portfolios &amp; Committees
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] min-[375px]:text-3xl md:text-4xl">
              Manage Club Portfolios
            </h1>
            <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8] sm:text-base">
              Register one or more clubs and committees under your Google
              account, review each saved copy, and update details anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={startBlankCreate}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Another Club / Committee</span>
          </button>
        </div>

        {/* Live Published / Updated Confirmation Card */}
        {publishedPreview && (
          <div className="isolate mt-8 rounded-xl border border-[#1D4ED8] bg-[#FAFAFA] p-6 dark:border-[#3B82F6]/60 dark:bg-[#141B26]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-[#FFFFFF] dark:bg-[#2563EB]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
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
                  <h2 className="cf-wrap-anywhere mt-0.5 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                    {publishedPreview.clubName} — {publishedPreview.eventTitle}
                  </h2>
                </div>
              </div>

              <Link
                to={`/?role=brand&campus=${encodeURIComponent(
                  publishedPreview.collegeId || publishedPreview.collegeSlug,
                )}`}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-white/10 dark:bg-[#0D121B] dark:text-[#F8FAFC] dark:hover:border-white/30"
              >
                <span>View Campus Club List</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div className="min-w-0">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                  Event Dates
                </p>
                <p className="cf-tabular-code mt-1 font-medium text-[#0A0A0A] dark:text-[#F8FAFC]">
                  {publishedPreview.eventDates ||
                    publishedPreview.eventSchedule}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                  Expected Footfall
                </p>
                <p className="cf-tabular-code mt-1 font-sf-rounded font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                  {publishedPreview.expectedFootfall.toLocaleString('en-IN')}{' '}
                  Students
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                  Club Head
                </p>
                <p className="cf-wrap-anywhere mt-1 text-[#0A0A0A] dark:text-[#E2E8F0]">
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
            className="isolate mt-8 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 dark:border-white/[0.08] dark:bg-[#0D121B] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                    My Submitted Portfolios
                  </h2>
                  <span className="cf-tabular-code shrink-0 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
                    {myPortfolios.length} Submitted
                  </span>
                </div>
                <p className="mt-1 font-sf-text text-xs font-medium text-[#525252] dark:text-[#94A3B8] sm:text-sm">
                  Review your submitted copies below or load any club portfolio
                  into the form to edit.
                </p>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                <select
                  aria-label="Select a saved portfolio copy"
                  value={selectedCopyId}
                  onChange={(e) => setSelectedCopyId(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 font-sf-text text-base font-semibold text-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] sm:min-h-[40px] sm:w-auto sm:min-w-[230px] sm:text-xs"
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
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:text-[#60A5FA]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
                        'w-full min-w-0 cursor-pointer rounded-xl border p-4 text-left transition-colors',
                        isSelected
                          ? 'border-[#1D4ED8] bg-[#FFFFFF] dark:border-[#3B82F6] dark:bg-[#141B26]'
                          : 'border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#737373] dark:border-white/[0.08] dark:bg-[#141B26] dark:hover:border-white/25',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="cf-tabular-code font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                          #{String(index + 1).padStart(2, '0')} ·{' '}
                          {item.domainTag || 'Campus Club'}
                        </span>
                        {isSelected && (
                          <span className="shrink-0 rounded-full bg-[#1D4ED8] px-2.5 py-0.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] dark:bg-[#2563EB]">
                            Selected
                          </span>
                        )}
                      </div>

                      <h3 className="cf-wrap-anywhere mt-1.5 font-sf-display text-base font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {item.clubName}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
                        {collegeDisplay}
                      </p>

                      <div className="mt-3 space-y-1 border-t border-[#E5E5E5] pt-2.5 text-xs text-[#525252] dark:border-white/[0.08] dark:text-[#94A3B8]">
                        <p className="truncate font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          Event: {item.eventTitle}
                        </p>
                        <p className="cf-tabular-code flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{scheduleDisplay}</span>
                        </p>
                        {phoneDisplay && (
                          <p className="cf-tabular-code flex items-center gap-1.5">
                            <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{phoneDisplay}</span>
                          </p>
                        )}
                        {item.sponsorshipTiers.length > 0 && (
                          <p className="cf-tabular-code cf-wrap-anywhere font-sf-rounded font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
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
              <div className="min-w-0 lg:col-span-7">
                {selectedCopy ? (
                  <div className="isolate min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                      <div className="min-w-0">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
                          {getCollegeName(
                            selectedCopy.collegeId || selectedCopy.collegeSlug,
                            selectedCopy.collegeName,
                          )}
                          {selectedCopy.city ? ` · ${selectedCopy.city}` : ''}
                          {selectedCopy.stream ? ` · ${selectedCopy.stream}` : ''}
                          {selectedCopy.domainTag
                            ? ` · ${selectedCopy.domainTag}`
                            : ''}
                        </p>
                        <h3 className="cf-wrap-anywhere mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {selectedCopy.clubName}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadCopyIntoForm(selectedCopy)}
                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                      >
                        <Edit3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Load Copy into Form to Edit</span>
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                      <div className="min-w-0">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                          Flagship Event
                        </p>
                        <p className="cf-wrap-anywhere mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {selectedCopy.eventTitle || '—'}
                        </p>
                        <p className="cf-tabular-code mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                          {selectedCopy.eventDates ||
                            selectedCopy.eventSchedule ||
                            '—'}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                          Footfall &amp; Target Audience
                        </p>
                        <p className="cf-tabular-code mt-1 font-sf-rounded font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {Number(
                            selectedCopy.expectedFootfall ?? 0,
                          ).toLocaleString('en-IN')}{' '}
                          Students
                        </p>
                        <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                          {selectedCopy.targetAudience || '—'}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                          Club Head Contact
                        </p>
                        <p className="mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {selectedCopy.headName ||
                            selectedCopy.leadName ||
                            '—'}
                        </p>
                        <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                          {selectedCopy.headEmail ||
                            selectedCopy.contactEmail ||
                            '—'}
                        </p>
                        <p className="cf-tabular-code mt-0.5 font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {selectedCopy.headPhone ||
                            selectedCopy.contactPhone ||
                            '—'}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                          Past Sponsors &amp; Deck
                        </p>
                        <p className="cf-wrap-anywhere mt-1 text-xs text-[#0A0A0A] dark:text-[#E2E8F0]">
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
                              title={safeDeckUrl}
                              className="mt-1.5 inline-flex max-w-full items-center gap-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                            >
                              <span className="truncate">
                                Brochure: {formatMiddleTruncate(safeDeckUrl, 28)}
                              </span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </a>
                          )
                        })()}
                      </div>
                    </div>

                    {selectedCopy.sponsorshipTiers.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08]">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#64748B]">
                          Sponsorship Tiers
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {selectedCopy.sponsorshipTiers.map((tier, idx) => (
                            <div
                              key={`${selectedCopy.id}-copy-tier-${idx}`}
                              className="min-w-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 dark:border-white/[0.08] dark:bg-[#0D121B]"
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-sf-display text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                                  {tier.tierName}
                                </span>
                                <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                                  {formatInr(Number(tier.amountInr ?? 0))}
                                </span>
                              </div>
                              <p className="cf-wrap-anywhere mt-1 text-xs text-[#525252] dark:text-[#94A3B8]">
                                {tier.deliverables}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#D4D4D4] bg-[#FFFFFF] p-8 text-center text-sm text-[#525252] dark:border-white/15 dark:bg-[#141B26] dark:text-[#94A3B8]">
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
          className="isolate mt-8 space-y-8 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-8"
        >
          {editingPortfolioId && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1D4ED8] bg-[#FFFFFF] p-4 dark:border-[#3B82F6]/60 dark:bg-[#0D121B]">
              <div className="min-w-0">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
                  Editing Saved Portfolio Copy
                </p>
                <p className="cf-wrap-anywhere mt-0.5 font-sf-display text-base font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                  {portfolioForm.getValues('clubName') || 'Selected Club'}
                </p>
              </div>
              <button
                type="button"
                onClick={startBlankCreate}
                className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
              >
                <span>Cancel Edit &amp; Start Blank</span>
              </button>
            </div>
          )}

          {/* Inline Backend Error Banner */}
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-[#991B1B] bg-[#FEF2F2] p-4 dark:border-[#F87171]/40 dark:bg-[#7F1D1D]/20 sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B] dark:text-[#FCA5A5]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-sf-display text-sm font-bold text-[#991B1B] dark:text-[#FCA5A5]">
                    Could not save club portfolio
                  </p>
                  <p className="cf-wrap-anywhere mt-1 font-sf-text text-sm text-[#991B1B] dark:text-[#FCA5A5]/90">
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
              className="rounded-xl border border-[#991B1B] bg-[#FFFFFF] p-5 dark:border-[#F87171]/40 dark:bg-[#7F1D1D]/20"
            >
              <div className="flex min-w-0 items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B] dark:text-[#FCA5A5]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="cf-wrap-anywhere font-sf-display text-base font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                    {duplicateNotice.clubName} is already registered under{' '}
                    {duplicateNotice.collegeName}.
                  </p>
                  <p className="mt-1 font-sf-text text-sm text-[#525252] dark:text-[#94A3B8]">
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
                      className="mt-3 inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                    >
                      <Edit3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Load Existing Copy to Edit</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section 1: Campus & Club Identity */}
          <div>
            <h2 className="font-sf-display text-base font-bold tracking-[-0.015em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              1. Campus &amp; Club Identity
            </h2>
            <p className="mt-1 text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
              Enter your college name, city, stream, and official club or
              committee name.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <label
                  htmlFor="port-collegeName"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  College / Institute Name <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-collegeName"
                  type="text"
                  required
                  aria-invalid={Boolean(portfolioForm.formState.errors.collegeName)}
                  placeholder="e.g., SIES Graduate School of Technology"
                  className={inputClass}
                  {...portfolioForm.register('collegeName')}
                />
                {portfolioForm.formState.errors.collegeName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.collegeName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-city"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  City <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <select
                  id="port-city"
                  aria-invalid={Boolean(portfolioForm.formState.errors.city)}
                  className={inputClass}
                  {...portfolioForm.register('city')}
                >
                  {COLLEGE_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {portfolioForm.formState.errors.city && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.city.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-stream"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  College Stream <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <select
                  id="port-stream"
                  aria-invalid={Boolean(portfolioForm.formState.errors.stream)}
                  className={inputClass}
                  {...portfolioForm.register('stream')}
                >
                  {COLLEGE_FORM_STREAMS.map((stream) => (
                    <option key={stream} value={stream}>
                      {stream}
                    </option>
                  ))}
                </select>
                {portfolioForm.formState.errors.stream && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.stream.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-clubName"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Club / Committee Name <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-clubName"
                  type="text"
                  required
                  aria-invalid={Boolean(portfolioForm.formState.errors.clubName)}
                  placeholder="e.g., IEEE Student Chapter / Cultural Council"
                  className={inputClass}
                  {...portfolioForm.register('clubName')}
                />
                {portfolioForm.formState.errors.clubName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.clubName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-domainTag"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Club Domain Tag <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.domainTag.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Current Club Head Details */}
          <div className="border-t border-[#E5E5E5] pt-6 dark:border-white/[0.08]">
            <h2 className="font-sf-display text-base font-bold tracking-[-0.015em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              2. Club Head Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="port-leadName"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Club Head Full Name <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-leadName"
                  type="text"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('leadName')}
                />
                {portfolioForm.formState.errors.leadName && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.leadName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-contactEmail"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Official Email <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-contactEmail"
                  type="email"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('contactEmail')}
                />
                {portfolioForm.formState.errors.contactEmail && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.contactEmail.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-contactPhone"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Phone / WhatsApp <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-contactPhone"
                  type="tel"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('contactPhone')}
                />
                {portfolioForm.formState.errors.contactPhone && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.contactPhone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Flagship Event & Sponsorship Portfolio */}
          <div className="border-t border-[#E5E5E5] pt-6 dark:border-white/[0.08]">
            <h2 className="font-sf-display text-base font-bold tracking-[-0.015em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              3. Event &amp; Sponsorship Portfolio
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <label
                  htmlFor="port-eventTitle"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Event / Fest Name <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-eventTitle"
                  type="text"
                  required
                  placeholder="e.g., Cognition TechFest 2026"
                  className={inputClass}
                  {...portfolioForm.register('eventTitle')}
                />
                {portfolioForm.formState.errors.eventTitle && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.eventTitle.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-eventStartDate"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Event From <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.eventStartDate.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-eventEndDate"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Event To <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.eventEndDate.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="port-expectedFootfall"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Expected Student Footfall{' '}
                  <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-expectedFootfall"
                  type="number"
                  min={20}
                  step={10}
                  placeholder=""
                  className={`${inputClass} cf-tabular-code`}
                  {...portfolioForm.register('expectedFootfall', {
                    valueAsNumber: true,
                  })}
                />
                {portfolioForm.formState.errors.expectedFootfall && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.expectedFootfall.message}
                  </p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="port-targetAudience"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Target Audience / Departments{' '}
                  <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                </label>
                <input
                  id="port-targetAudience"
                  type="text"
                  placeholder=""
                  className={inputClass}
                  {...portfolioForm.register('targetAudience')}
                />
                {portfolioForm.formState.errors.targetAudience && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.targetAudience.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label
                  htmlFor="port-description"
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Event Overview / Description (optional)
                </label>
                <textarea
                  id="port-description"
                  rows={3}
                  placeholder=""
                  className={`${inputClass} min-h-[84px] resize-y`}
                  {...portfolioForm.register('description')}
                />
                {portfolioForm.formState.errors.description && (
                  <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.description.message}
                  </p>
                )}
              </div>
            </div>

            {/* Sponsorship Tiers */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]">
                    Sponsorship Tiers &amp; Deliverables{' '}
                    <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
                  </p>
                  <p className="text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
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
                  className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#0A0A0A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/10 dark:bg-[#0D121B] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:text-[#60A5FA]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Add Tier</span>
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {tiersArray.fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-4 dark:border-white/[0.08] dark:bg-[#0D121B]"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor={`port-tier-name-${index}`}
                          className="mb-1 block text-xs font-medium text-[#525252] dark:text-[#94A3B8]"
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
                          <p className="mt-1 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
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
                          className="mb-1 block text-xs font-medium text-[#525252] dark:text-[#94A3B8]"
                        >
                          Amount (₹ INR)
                        </label>
                        <input
                          id={`port-tier-amount-${index}`}
                          type="number"
                          min={1000}
                          step={500}
                          placeholder=""
                          className={`${inputClass} cf-tabular-code`}
                          {...portfolioForm.register(
                            `sponsorshipTiers.${index}.amountInr`,
                            { valueAsNumber: true },
                          )}
                        />
                        {portfolioForm.formState.errors.sponsorshipTiers?.[
                          index
                        ]?.amountInr && (
                          <p className="mt-1 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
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
                            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] dark:border-[#F87171]/35 dark:bg-[#141B26] dark:text-[#FCA5A5] dark:hover:bg-[#7F1D1D]/25"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="sm:col-span-12">
                        <label
                          htmlFor={`port-tier-deliverables-${index}`}
                          className="mb-1 block text-xs font-medium text-[#525252] dark:text-[#94A3B8]"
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
                          <p className="mt-1 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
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
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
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
                  className="mb-1.5 block text-sm font-medium text-[#0A0A0A] dark:text-[#F8FAFC]"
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
                  <p role="alert" className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {portfolioForm.formState.errors.deckUrl.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {!editingPortfolioId && (
            <label
              htmlFor="port-eligibilityConfirmed"
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-3.5 text-xs text-[#404040] dark:border-white/10 dark:bg-[#0D121B] dark:text-[#94A3B8]"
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
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8] dark:accent-[#3B82F6]"
              />
              <span>
                Action required before submission: I confirm I am at least{' '}
                <strong className="dark:text-[#F8FAFC]">18 years old</strong>, an authorized student
                office-bearer for this club, have institutional authority to
                seek sponsorships, and agree to the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline dark:text-[#60A5FA]"
                >
                  Terms of Service
                </Link>
                ,{' '}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline dark:text-[#60A5FA]"
                >
                  Privacy Policy
                </Link>
                , and{' '}
                <Link
                  to="/sponsorship-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[#1D4ED8] underline dark:text-[#60A5FA]"
                >
                  Sponsorship Policy
                </Link>
                . <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
              </span>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6 dark:border-white/[0.08]">
            <p className="text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
              {editingPortfolioId
                ? 'Saving overwrites the selected portfolio copy cleanly in D1.'
                : 'Once registered, your club appears immediately inside your campus showcase for brands.'}
            </p>
            <button
              type="submit"
              disabled={portfolioForm.formState.isSubmitting}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-6 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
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

      <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-4 py-6 transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0D121B] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-[#525252] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p className="cf-wrap-anywhere min-w-0">
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:contact@clubfolio.in"
              className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#3B82F6]"
            >
              contact@clubfolio.in
            </a>
          </p>
          <nav aria-label="Footer policies" className="flex flex-wrap items-center gap-4">
            <Link to="/faq" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]">
              FAQs
            </Link>
            <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
