import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  KeyRound,
  Lock,
  LockOpen,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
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
import {
  CLUB_DOMAIN_TAGS,
  clubPortfolioSchema,
  clubPortfolioUpdateSchema,
  normalizeUrl,
  type ClubPortfolioFormValues,
  type ClubPortfolioUpdateFormValues,
} from '../../lib/validation'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'

type PortalMode = 'register' | 'update'

const EMPTY_REGISTER_VALUES: ClubPortfolioFormValues = {
  collegeSlug: '',
  clubName: '',
  domainTag: '',
  leadName: '',
  contactEmail: '',
  contactPhone: '',
  passcode: '',
  eventTitle: '',
  eventSchedule: '',
  expectedFootfall: 0,
  targetAudience: '',
  sponsorshipTiers: [{ tierName: '', amountInr: 0, deliverables: '' }],
  pastTrackRecord: '',
  deckUrl: '',
}

const EMPTY_UPDATE_VALUES: ClubPortfolioUpdateFormValues = {
  domainTag: '',
  leadName: '',
  contactEmail: '',
  contactPhone: '',
  newPasscode: '',
  eventTitle: '',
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

export function ClubPortfolioBuilder() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const { clubSession, signOutClub } = useAuthSession()

  const lockedCollegeId = clubSession?.collegeId ?? ''
  const initialMode: PortalMode =
    searchParams.get('mode') === 'update' ? 'update' : 'register'

  const [mode, setMode] = useState<PortalMode>(initialMode)
  const [portfolios, setPortfolios] = useState<ClubPortfolio[]>(() =>
    clubfolioService.getCachedPortfolios(
      lockedCollegeId ? { collegeSlug: lockedCollegeId } : undefined,
    ),
  )
  const [publishedPreview, setPublishedPreview] = useState<ClubPortfolio | null>(
    null,
  )
  const [duplicateNotice, setDuplicateNotice] = useState<{
    collegeSlug: string
    collegeName: string
    clubId: string
    clubName: string
  } | null>(null)

  // Tab 2 state: Update Existing Club / Head Handover (locked to verified college)
  const [updateCollegeSlug, setUpdateCollegeSlug] = useState<string>(lockedCollegeId)
  const [updateClubId, setUpdateClubId] = useState<string>('')
  const [passcodeInput, setPasscodeInput] = useState('')
  const [passcodeError, setPasscodeError] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifiedState, setVerifiedState] = useState<{
    clubId: string
    passcode: string
  } | null>(null)

  useDocumentMeta({
    title: 'Manage Club Portfolio — Clubfolio',
    description:
      'One-time club registration, head handover, and event sponsorship portfolio management for college clubs on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  const refreshPortfolios = useCallback(async () => {
    if (!lockedCollegeId) return
    const items = await clubfolioService.listPortfolios({
      collegeSlug: lockedCollegeId,
    })
    setPortfolios(items)
  }, [lockedCollegeId])

  useEffect(() => {
    if (!lockedCollegeId) return
    let active = true
    const sync = () => {
      void clubfolioService
        .listPortfolios({ collegeSlug: lockedCollegeId })
        .then((items) => {
          if (active) setPortfolios(items)
        })
    }
    sync()
    window.addEventListener('clubfolio:portfolios-updated', sync)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', sync)
    }
  }, [lockedCollegeId])

  // Register form (Tab 1)
  const registerForm = useForm<ClubPortfolioFormValues>({
    resolver: zodResolver(clubPortfolioSchema),
    mode: 'onBlur',
    defaultValues: {
      ...EMPTY_REGISTER_VALUES,
      collegeSlug: lockedCollegeId,
      leadName: clubSession?.studentName ?? '',
      contactEmail: clubSession?.studentEmail ?? '',
    },
  })

  const registerTiers = useFieldArray({
    control: registerForm.control,
    name: 'sponsorshipTiers',
  })

  // Update form (Tab 2)
  const updateForm = useForm<ClubPortfolioUpdateFormValues>({
    resolver: zodResolver(clubPortfolioUpdateSchema),
    mode: 'onBlur',
    defaultValues: EMPTY_UPDATE_VALUES,
  })

  const updateTiers = useFieldArray({
    control: updateForm.control,
    name: 'sponsorshipTiers',
  })

  const getCollegeName = (slug: string) =>
    COLLEGES.find((c) => c.id === slug)?.name ?? slug

  const registeredClubsForCollege = useMemo(
    () =>
      updateCollegeSlug
        ? portfolios.filter((p) => p.collegeSlug === updateCollegeSlug)
        : [],
    [portfolios, updateCollegeSlug],
  )

  const selectedUpdateClub = useMemo(
    () => portfolios.find((p) => p.id === updateClubId) ?? null,
    [portfolios, updateClubId],
  )

  const isUnlockedForSelected =
    Boolean(selectedUpdateClub) && verifiedState?.clubId === selectedUpdateClub?.id

  const switchToUpdateForClub = (collegeSlug: string, clubId: string) => {
    setMode('update')
    setDuplicateNotice(null)
    setPublishedPreview(null)
    setUpdateCollegeSlug(collegeSlug)
    setUpdateClubId(clubId)
    setPasscodeInput('')
    setPasscodeError(null)
    setVerifiedState(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRegisterSubmit = async (values: ClubPortfolioFormValues) => {
    setDuplicateNotice(null)

    const localDup = clubfolioService.findDuplicateClub(
      values.collegeSlug,
      values.clubName,
    )
    if (localDup) {
      setDuplicateNotice({
        collegeSlug: values.collegeSlug,
        collegeName: getCollegeName(values.collegeSlug),
        clubId: localDup.id,
        clubName: localDup.clubName,
      })
      return
    }

    const clubSlug = slugifyClubName(values.clubName)
    const result = await clubfolioService.createPortfolio({
      ...values,
      clubSlug,
      committeeSlug: clubSlug,
      domainTag: values.domainTag.trim(),
      passcode: values.passcode.trim(),
      deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
    })

    if (!result.ok) {
      if (result.duplicate) {
        setDuplicateNotice({
          collegeSlug: values.collegeSlug,
          collegeName: getCollegeName(values.collegeSlug),
          clubId: result.duplicate.id,
          clubName: result.duplicate.clubName,
        })
      } else {
        showToast({
          title: 'Registration blocked',
          description: result.error ?? 'Could not register club portfolio.',
        })
      }
      return
    }

    if (result.receipt) {
      setPublishedPreview(result.receipt.record)
      registerForm.reset({
        ...EMPTY_REGISTER_VALUES,
        collegeSlug: values.collegeSlug,
      })
      await refreshPortfolios()
      showToast({
        title: 'Club registered & published',
        description: result.receipt.notice,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleVerifyPasscode = async () => {
    if (!selectedUpdateClub) return
    setPasscodeError(null)
    setIsVerifying(true)

    const res = await clubfolioService.verifyPortfolioPasscode(
      selectedUpdateClub.id,
      passcodeInput,
    )
    setIsVerifying(false)

    if (!res.ok) {
      setPasscodeError(
        res.error ?? 'Incorrect club management passcode. Please check again.',
      )
      return
    }

    setVerifiedState({
      clubId: selectedUpdateClub.id,
      passcode: passcodeInput.trim(),
    })

    updateForm.reset({
      domainTag: selectedUpdateClub.domainTag ?? '',
      leadName: selectedUpdateClub.leadName,
      contactEmail: selectedUpdateClub.contactEmail,
      contactPhone: selectedUpdateClub.contactPhone,
      newPasscode: '',
      eventTitle: selectedUpdateClub.eventTitle,
      eventSchedule: selectedUpdateClub.eventSchedule,
      expectedFootfall: selectedUpdateClub.expectedFootfall,
      targetAudience: selectedUpdateClub.targetAudience,
      sponsorshipTiers:
        selectedUpdateClub.sponsorshipTiers.length > 0
          ? selectedUpdateClub.sponsorshipTiers
          : [{ tierName: '', amountInr: 0, deliverables: '' }],
      pastTrackRecord: selectedUpdateClub.pastTrackRecord ?? '',
      deckUrl: selectedUpdateClub.deckUrl ?? '',
    })
  }

  const handleUpdateSubmit = async (values: ClubPortfolioUpdateFormValues) => {
    if (!selectedUpdateClub || !verifiedState) return

    const res = await clubfolioService.updatePortfolio({
      id: selectedUpdateClub.id,
      collegeSlug: selectedUpdateClub.collegeSlug,
      clubName: selectedUpdateClub.clubName,
      domainTag: values.domainTag?.trim() || undefined,
      leadName: values.leadName,
      contactEmail: values.contactEmail,
      contactPhone: values.contactPhone,
      currentPasscode: verifiedState.passcode,
      newPasscode: values.newPasscode?.trim() || undefined,
      eventTitle: values.eventTitle,
      eventSchedule: values.eventSchedule,
      expectedFootfall: values.expectedFootfall,
      targetAudience: values.targetAudience,
      sponsorshipTiers: values.sponsorshipTiers,
      pastTrackRecord: values.pastTrackRecord,
      deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
    })

    if (!res.ok || !res.receipt) {
      setPasscodeError(res.error ?? 'Unable to save updates.')
      return
    }

    setPublishedPreview(res.receipt.record)
    if (values.newPasscode?.trim()) {
      setVerifiedState({
        clubId: selectedUpdateClub.id,
        passcode: values.newPasscode.trim(),
      })
      updateForm.setValue('newPasscode', '')
    }
    await refreshPortfolios()
    showToast({
      title: 'Club portfolio updated',
      description: res.receipt.notice,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const inputClass =
    'w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#000000] placeholder:text-[#94A3B8] transition-colors hover:border-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2'

  if (!clubSession) {
    return <Navigate to="/club/login" replace />
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      {/* Standalone Pure White Top Header with Blinking ClubfolioLogo, Sign Out & Back Button */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-sf-rounded text-[11px] font-semibold text-[#000000] sm:inline-flex">
              {clubSession.studentName} · {clubSession.collegeName}
            </span>

            <button
              type="button"
              onClick={() => {
                signOutClub()
                navigate('/club/login')
              }}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#475569] transition-colors hover:border-[#000000] hover:text-[#000000]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out / Switch Account</span>
            </button>

            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
        {/* Page Title & Mode Switcher */}
        <div className="border-b border-[#E2E8F0] pb-6">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#0047FF]">
            Club Portal · One-Time Registration &amp; Handover
          </p>
          <h1 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#000000] sm:text-4xl">
            Manage Club Portfolio
          </h1>
          <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
            Register your club once under your college with a management
            passcode, or unlock an existing club record to hand over leadership
            and update upcoming events.
          </p>

          {/* Two-Tab Switcher */}
          <div
            role="tablist"
            aria-label="Portfolio management modes"
            className="mt-6 inline-flex flex-wrap gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => {
                setMode('register')
                setDuplicateNotice(null)
              }}
              className={cn(
                'cursor-pointer rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                mode === 'register'
                  ? 'bg-[#0047FF] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#000000]',
              )}
            >
              Register New Club Portfolio
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'update'}
              onClick={() => {
                setMode('update')
                setDuplicateNotice(null)
              }}
              className={cn(
                'cursor-pointer rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                mode === 'update'
                  ? 'bg-[#0047FF] text-[#FFFFFF]'
                  : 'text-[#475569] hover:text-[#000000]',
              )}
            >
              Update Existing Club / Head Handover
            </button>
          </div>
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
                    Live in Brand View · {getCollegeName(publishedPreview.collegeSlug)}
                    {publishedPreview.domainTag
                      ? ` · ${publishedPreview.domainTag}`
                      : ''}
                  </p>
                  <h2 className="mt-0.5 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000]">
                    {publishedPreview.clubName} — {publishedPreview.eventTitle}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/?role=brand&campus=${encodeURIComponent(publishedPreview.collegeSlug)}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#000000]"
                >
                  <span>Campus Club List</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to={`/brand?college=${encodeURIComponent(publishedPreview.collegeSlug)}&club=${encodeURIComponent(publishedPreview.id)}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0047FF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-white hover:bg-[#0039CC]"
                >
                  <span>View Brand Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Event Dates
                </p>
                <p className="mt-1 font-medium text-[#000000]">
                  {publishedPreview.eventSchedule}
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
                  Current Club Head
                </p>
                <p className="mt-1 text-[#000000]">
                  {publishedPreview.leadName} ({publishedPreview.contactEmail})
                </p>
              </div>
            </div>

            {publishedPreview.sponsorshipTiers.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
                {publishedPreview.sponsorshipTiers.map((tier, idx) => (
                  <div
                    key={`${tier.tierName}-${idx}`}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-sf-display text-sm font-bold text-[#000000]">
                        {tier.tierName}
                      </span>
                      <span className="font-sf-rounded text-sm font-bold tabular-nums text-[#0047FF]">
                        {formatInr(tier.amountInr)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569]">
                      {tier.deliverables}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: Register New Club Portfolio (One-Time Registration) */}
        {mode === 'register' && (
          <form
            onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
            noValidate
            className="mt-8 space-y-8 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8"
          >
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
                      Duplicate registrations are not allowed—switch to
                      &apos;Update Existing Club&apos; to update leadership or
                      upcoming events.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        switchToUpdateForClub(
                          duplicateNotice.collegeSlug,
                          duplicateNotice.clubId,
                        )
                      }
                      className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0047FF] px-4 py-1.5 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#0039CC]"
                    >
                      <span>Switch to Update Existing Club</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: College & Club Identity */}
            <div>
              <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
                1. Campus &amp; Club Identity (One-Time Registration)
              </h2>
              <p className="mt-1 text-xs text-[#475569]">
                Each official club can register once per campus. Duplicate club
                names under the same college are automatically prevented.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-collegeSlug"
                    className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#000000]"
                  >
                    <span>
                      Verified College <span className="text-[#DC2626]">*</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF2FF] px-2 py-0.5 font-sf-rounded text-[10px] font-bold text-[#0047FF]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>Locked to verified email</span>
                    </span>
                  </label>
                  <select
                    id="reg-collegeSlug"
                    disabled
                    value={lockedCollegeId}
                    className={`${inputClass} cursor-not-allowed bg-[#F1F5F9] font-medium`}
                  >
                    {COLLEGE_CITIES.map((city) => (
                      <optgroup key={city} label={city}>
                        {COLLEGES.filter((c) => c.city === city).map(
                          (college) => (
                            <option key={college.id} value={college.id}>
                              {college.name} ({college.location})
                            </option>
                          ),
                        )}
                      </optgroup>
                    ))}
                  </select>
                  <input
                    type="hidden"
                    value={lockedCollegeId}
                    {...registerForm.register('collegeSlug')}
                  />
                  {registerForm.formState.errors.collegeSlug && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.collegeSlug.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-clubName"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Club / Committee Name{' '}
                    <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-clubName"
                    type="text"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('clubName')}
                  />
                  {registerForm.formState.errors.clubName && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.clubName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-domainTag"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Club Domain Tag <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="reg-domainTag"
                    className={inputClass}
                    {...registerForm.register('domainTag')}
                  >
                    <option value="">Select club domain</option>
                    {CLUB_DOMAIN_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                  {registerForm.formState.errors.domainTag && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.domainTag.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-passcode"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Club Management Passcode (4–6 chars){' '}
                    <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-passcode"
                    type="password"
                    maxLength={6}
                    placeholder=""
                    className={`${inputClass} font-sf-rounded tracking-widest`}
                    {...registerForm.register('passcode')}
                  />
                  <p className="mt-1 text-[11px] text-[#475569]">
                    Save this PIN to verify ownership and hand over leadership
                    later.
                  </p>
                  {registerForm.formState.errors.passcode && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.passcode.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 2: Current Club Head Details */}
            <div className="border-t border-[#E2E8F0] pt-6">
              <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
                2. Current Club Head Details
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="reg-leadName"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Club Head Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-leadName"
                    type="text"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('leadName')}
                  />
                  {registerForm.formState.errors.leadName && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.leadName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-contactEmail"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Official Email <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-contactEmail"
                    type="email"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('contactEmail')}
                  />
                  {registerForm.formState.errors.contactEmail && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.contactEmail.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-contactPhone"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Phone / WhatsApp <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-contactPhone"
                    type="tel"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('contactPhone')}
                  />
                  {registerForm.formState.errors.contactPhone && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.contactPhone.message}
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

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-eventTitle"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Flagship Event Title <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-eventTitle"
                    type="text"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('eventTitle')}
                  />
                  {registerForm.formState.errors.eventTitle && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.eventTitle.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-eventSchedule"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Event Dates / Month <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-eventSchedule"
                    type="text"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('eventSchedule')}
                  />
                  {registerForm.formState.errors.eventSchedule && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.eventSchedule.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-expectedFootfall"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Expected Student Footfall{' '}
                    <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-expectedFootfall"
                    type="number"
                    min={20}
                    step={10}
                    placeholder=""
                    className={`${inputClass} tabular-nums`}
                    {...registerForm.register('expectedFootfall', {
                      valueAsNumber: true,
                    })}
                  />
                  {registerForm.formState.errors.expectedFootfall && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.expectedFootfall.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-targetAudience"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Target Audience / Departments{' '}
                    <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="reg-targetAudience"
                    type="text"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('targetAudience')}
                  />
                  {registerForm.formState.errors.targetAudience && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.targetAudience.message}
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
                      registerTiers.append({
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
                  {registerTiers.fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <label
                            htmlFor={`reg-tier-name-${index}`}
                            className="mb-1 block text-xs font-medium text-[#475569]"
                          >
                            Tier Name
                          </label>
                          <input
                            id={`reg-tier-name-${index}`}
                            type="text"
                            placeholder=""
                            className={inputClass}
                            {...registerForm.register(
                              `sponsorshipTiers.${index}.tierName`,
                            )}
                          />
                          {registerForm.formState.errors.sponsorshipTiers?.[
                            index
                          ]?.tierName && (
                            <p className="mt-1 text-xs text-[#DC2626]">
                              {
                                registerForm.formState.errors.sponsorshipTiers[
                                  index
                                ]?.tierName?.message
                              }
                            </p>
                          )}
                        </div>

                        <div className="sm:col-span-4">
                          <label
                            htmlFor={`reg-tier-amount-${index}`}
                            className="mb-1 block text-xs font-medium text-[#475569]"
                          >
                            Amount (₹ INR)
                          </label>
                          <input
                            id={`reg-tier-amount-${index}`}
                            type="number"
                            min={1000}
                            step={500}
                            placeholder=""
                            className={`${inputClass} tabular-nums`}
                            {...registerForm.register(
                              `sponsorshipTiers.${index}.amountInr`,
                              { valueAsNumber: true },
                            )}
                          />
                          {registerForm.formState.errors.sponsorshipTiers?.[
                            index
                          ]?.amountInr && (
                            <p className="mt-1 text-xs text-[#DC2626]">
                              {
                                registerForm.formState.errors.sponsorshipTiers[
                                  index
                                ]?.amountInr?.message
                              }
                            </p>
                          )}
                        </div>

                        <div className="flex items-end sm:col-span-3 sm:justify-end">
                          {registerTiers.fields.length > 1 && (
                            <button
                              type="button"
                              onClick={() => registerTiers.remove(index)}
                              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="sm:col-span-12">
                          <label
                            htmlFor={`reg-tier-deliverables-${index}`}
                            className="mb-1 block text-xs font-medium text-[#475569]"
                          >
                            Deliverables
                          </label>
                          <input
                            id={`reg-tier-deliverables-${index}`}
                            type="text"
                            placeholder=""
                            className={inputClass}
                            {...registerForm.register(
                              `sponsorshipTiers.${index}.deliverables`,
                            )}
                          />
                          {registerForm.formState.errors.sponsorshipTiers?.[
                            index
                          ]?.deliverables && (
                            <p className="mt-1 text-xs text-[#DC2626]">
                              {
                                registerForm.formState.errors.sponsorshipTiers[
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
                    htmlFor="reg-pastTrackRecord"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Past Sponsors / Track Record (optional)
                  </label>
                  <textarea
                    id="reg-pastTrackRecord"
                    rows={3}
                    placeholder=""
                    className={`${inputClass} min-h-[88px] resize-y`}
                    {...registerForm.register('pastTrackRecord')}
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-deckUrl"
                    className="mb-1.5 block text-sm font-medium text-[#000000]"
                  >
                    Brochure / Deck URL (optional)
                  </label>
                  <input
                    id="reg-deckUrl"
                    type="url"
                    placeholder=""
                    className={inputClass}
                    {...registerForm.register('deckUrl')}
                  />
                  {registerForm.formState.errors.deckUrl && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {registerForm.formState.errors.deckUrl.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
              <p className="text-xs text-[#475569]">
                Once registered, your club appears immediately inside your
                campus showcase for brands.
              </p>
              <button
                type="submit"
                disabled={registerForm.formState.isSubmitting}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-6 py-2.5 font-sf-rounded text-sm font-bold text-white transition-colors hover:bg-[#0039CC] disabled:opacity-60"
              >
                <span>
                  {registerForm.formState.isSubmitting
                    ? 'Registering Club...'
                    : 'Register & Publish Club Portfolio'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: Update Existing Club / Head Handover */}
        {mode === 'update' && (
          <div className="mt-8 space-y-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8">
            <div>
              <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
                Update Existing Club or Hand Over Leadership
              </h2>
              <p className="mt-1 text-xs text-[#475569]">
                Select your college and already-registered club, verify its
                management passcode, and update club head details or upcoming
                events in place.
              </p>
            </div>

            {/* Step 1: Select College + Registered Club */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="upd-collegeSlug"
                  className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#000000]"
                >
                  <span>
                    Verified College <span className="text-[#DC2626]">*</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF2FF] px-2 py-0.5 font-sf-rounded text-[10px] font-bold text-[#0047FF]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Locked</span>
                  </span>
                </label>
                <select
                  id="upd-collegeSlug"
                  disabled
                  value={lockedCollegeId}
                  onChange={(e) => {
                    setUpdateCollegeSlug(e.target.value)
                    setUpdateClubId('')
                    setPasscodeInput('')
                    setPasscodeError(null)
                    setVerifiedState(null)
                  }}
                  className={`${inputClass} cursor-not-allowed bg-[#F1F5F9] font-medium`}
                >
                  {COLLEGE_CITIES.map((city) => (
                    <optgroup key={city} label={city}>
                      {COLLEGES.filter((c) => c.city === city).map((college) => (
                        <option key={college.id} value={college.id}>
                          {college.name} ({college.location})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="upd-clubId"
                  className="mb-1.5 block text-sm font-medium text-[#000000]"
                >
                  Select Registered Club{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="upd-clubId"
                  value={updateClubId}
                  disabled={!updateCollegeSlug || registeredClubsForCollege.length === 0}
                  onChange={(e) => {
                    setUpdateClubId(e.target.value)
                    setPasscodeInput('')
                    setPasscodeError(null)
                    setVerifiedState(null)
                  }}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F1F5F9]`}
                >
                  <option value="">
                    {!updateCollegeSlug
                      ? 'Choose a college first'
                      : registeredClubsForCollege.length === 0
                        ? 'No registered clubs under this college'
                        : 'Select registered club'}
                  </option>
                  {registeredClubsForCollege.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.clubName} ({club.eventTitle})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {updateCollegeSlug && registeredClubsForCollege.length === 0 && (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 text-sm">
                <p className="font-medium text-[#000000]">
                  No clubs are registered under{' '}
                  {getCollegeName(updateCollegeSlug)} yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    registerForm.setValue('collegeSlug', updateCollegeSlug)
                    setMode('register')
                  }}
                  className="mt-3 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0047FF] px-4 py-1.5 font-sf-rounded text-xs font-bold text-white hover:bg-[#0039CC]"
                >
                  <span>Register First Club for This College</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Step 2: Verify Passcode */}
            {selectedUpdateClub && !isUnlockedForSelected && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#000000]">
                  <KeyRound className="h-4 w-4 text-[#0047FF]" aria-hidden="true" />
                  <span>
                    Verify Management Passcode for {selectedUpdateClub.clubName}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#475569]">
                  Enter the 4–6 character passcode set during registration to
                  unlock head handover and event edits.
                </p>

                <div className="mt-4 flex flex-wrap items-start gap-3">
                  <div className="min-w-[200px] flex-1">
                    <input
                      type="password"
                      maxLength={6}
                      value={passcodeInput}
                      onChange={(e) => {
                        setPasscodeInput(e.target.value)
                        setPasscodeError(null)
                      }}
                      placeholder=""
                      aria-label="Club Management Passcode"
                      className={`${inputClass} font-sf-rounded tracking-widest`}
                    />
                    {passcodeError && (
                      <p className="mt-1.5 text-xs font-medium text-[#DC2626]">
                        {passcodeError}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => void handleVerifyPasscode()}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#0039CC] disabled:opacity-60"
                  >
                    <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isVerifying ? 'Verifying...' : 'Verify & Unlock Club'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Unlocked Leadership Handover & Event Edit Form */}
            {selectedUpdateClub && isUnlockedForSelected && (
              <form
                onSubmit={updateForm.handleSubmit(handleUpdateSubmit)}
                noValidate
                className="space-y-6 rounded-xl border border-[#0047FF]/30 bg-[#FFFFFF] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#000000]">
                    <ShieldCheck
                      className="h-4 w-4 text-[#0047FF]"
                      aria-hidden="true"
                    />
                    <span>
                      Unlocked: {selectedUpdateClub.clubName} (
                      {getCollegeName(selectedUpdateClub.collegeSlug)})
                    </span>
                  </div>
                  <span className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                    Updates Existing Record
                  </span>
                </div>

                {/* Leadership Handover Details */}
                <div>
                  <h3 className="font-sf-display text-base font-bold text-[#000000]">
                    Club Head &amp; Handover Details
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="upd-leadName"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        New / Current Club Head Full Name{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-leadName"
                        type="text"
                        className={inputClass}
                        {...updateForm.register('leadName')}
                      />
                      {updateForm.formState.errors.leadName && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.leadName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="upd-contactEmail"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Official Email <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-contactEmail"
                        type="email"
                        className={inputClass}
                        {...updateForm.register('contactEmail')}
                      />
                      {updateForm.formState.errors.contactEmail && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.contactEmail.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="upd-contactPhone"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Phone / WhatsApp <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-contactPhone"
                        type="tel"
                        className={inputClass}
                        {...updateForm.register('contactPhone')}
                      />
                      {updateForm.formState.errors.contactPhone && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.contactPhone.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="upd-newPasscode"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Rotate Passcode for New Head (optional, 4–6 chars)
                      </label>
                      <input
                        id="upd-newPasscode"
                        type="password"
                        maxLength={6}
                        placeholder=""
                        className={`${inputClass} font-sf-rounded tracking-widest`}
                        {...updateForm.register('newPasscode')}
                      />
                      {updateForm.formState.errors.newPasscode && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.newPasscode.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Upcoming Event & Sponsorship Portfolio */}
                <div className="border-t border-[#E2E8F0] pt-5">
                  <h3 className="font-sf-display text-base font-bold text-[#000000]">
                    Upcoming Event &amp; Sponsorship Portfolio
                  </h3>

                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="upd-domainTag"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Club Domain Tag
                      </label>
                      <select
                        id="upd-domainTag"
                        className={inputClass}
                        {...updateForm.register('domainTag')}
                      >
                        <option value="">Select domain tag</option>
                        {CLUB_DOMAIN_TAGS.map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="upd-eventTitle"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Upcoming Event Title{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-eventTitle"
                        type="text"
                        className={inputClass}
                        {...updateForm.register('eventTitle')}
                      />
                      {updateForm.formState.errors.eventTitle && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.eventTitle.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="upd-eventSchedule"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Event Dates / Month{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-eventSchedule"
                        type="text"
                        className={inputClass}
                        {...updateForm.register('eventSchedule')}
                      />
                      {updateForm.formState.errors.eventSchedule && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.eventSchedule.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="upd-expectedFootfall"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Expected Student Footfall{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-expectedFootfall"
                        type="number"
                        min={20}
                        step={10}
                        className={`${inputClass} tabular-nums`}
                        {...updateForm.register('expectedFootfall', {
                          valueAsNumber: true,
                        })}
                      />
                      {updateForm.formState.errors.expectedFootfall && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.expectedFootfall.message}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="upd-targetAudience"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Target Audience / Departments{' '}
                        <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="upd-targetAudience"
                        type="text"
                        className={inputClass}
                        {...updateForm.register('targetAudience')}
                      />
                      {updateForm.formState.errors.targetAudience && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.targetAudience.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Sponsorship Tiers */}
                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#000000]">
                        Sponsorship Tiers (₹){' '}
                        <span className="text-[#DC2626]">*</span>
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          updateTiers.append({
                            tierName: '',
                            amountInr: 0,
                            deliverables: '',
                          })
                        }
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#0047FF] hover:text-[#0047FF]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Tier</span>
                      </button>
                    </div>

                    <div className="mt-3 space-y-3">
                      {updateTiers.fields.map((field, index) => (
                        <div
                          key={field.id}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                            <div className="sm:col-span-5">
                              <label className="mb-1 block text-xs font-medium text-[#475569]">
                                Tier Name
                              </label>
                              <input
                                type="text"
                                placeholder=""
                                aria-label="Tier Name"
                                className={inputClass}
                                {...updateForm.register(
                                  `sponsorshipTiers.${index}.tierName`,
                                )}
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <label className="mb-1 block text-xs font-medium text-[#475569]">
                                Amount (₹ INR)
                              </label>
                              <input
                                type="number"
                                min={1000}
                                step={500}
                                placeholder=""
                                aria-label="Amount in INR"
                                className={`${inputClass} tabular-nums`}
                                {...updateForm.register(
                                  `sponsorshipTiers.${index}.amountInr`,
                                  { valueAsNumber: true },
                                )}
                              />
                            </div>
                            <div className="flex items-end sm:col-span-3 sm:justify-end">
                              {updateTiers.fields.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => updateTiers.remove(index)}
                                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            <div className="sm:col-span-12">
                              <label className="mb-1 block text-xs font-medium text-[#475569]">
                                Deliverables
                              </label>
                              <input
                                type="text"
                                placeholder=""
                                aria-label="Tier Deliverables"
                                className={inputClass}
                                {...updateForm.register(
                                  `sponsorshipTiers.${index}.deliverables`,
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="upd-pastTrackRecord"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Past Sponsors / Track Record
                      </label>
                      <textarea
                        id="upd-pastTrackRecord"
                        rows={3}
                        className={`${inputClass} min-h-[88px] resize-y`}
                        {...updateForm.register('pastTrackRecord')}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="upd-deckUrl"
                        className="mb-1.5 block text-sm font-medium text-[#000000]"
                      >
                        Brochure / Deck URL
                      </label>
                      <input
                        id="upd-deckUrl"
                        type="url"
                        className={inputClass}
                        {...updateForm.register('deckUrl')}
                      />
                      {updateForm.formState.errors.deckUrl && (
                        <p className="mt-1 text-xs font-medium text-[#DC2626]">
                          {updateForm.formState.errors.deckUrl.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5">
                  <p className="text-xs text-[#475569]">
                    Changes overwrite the existing club record cleanly with zero
                    duplicates.
                  </p>
                  <button
                    type="submit"
                    disabled={updateForm.formState.isSubmitting}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-6 py-2 font-sf-rounded text-sm font-bold text-white transition-colors hover:bg-[#0039CC] disabled:opacity-60"
                  >
                    <span>
                      {updateForm.formState.isSubmitting
                        ? 'Updating Club...'
                        : 'Save Leadership & Event Updates'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Registered Clubs Directory */}
        <section
          aria-label="Registered club portfolios"
          className="mt-10 border-t border-[#E2E8F0] pt-8"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
              Registered Clubs
            </h2>
            <span className="font-sf-rounded text-xs font-bold tabular-nums text-[#475569]">
              {portfolios.length} Total
            </span>
          </div>

          {portfolios.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-sm text-[#475569]">
              No clubs have registered yet. Complete Tab 1 above to publish your
              club&apos;s one-time campus registration.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {portfolios.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
                >
                  <div>
                    <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                      {getCollegeName(item.collegeSlug)}
                      {item.domainTag ? ` · ${item.domainTag}` : ''}
                    </p>
                    <h3 className="mt-1 font-sf-display text-lg font-bold tracking-[-0.015em] text-[#000000]">
                      {item.clubName} — {item.eventTitle}
                    </h3>
                    <p className="mt-1 font-sf-rounded text-xs font-semibold tabular-nums text-[#475569]">
                      Lead: {item.leadName} · {item.eventSchedule} ·{' '}
                      {item.expectedFootfall.toLocaleString('en-IN')} Footfall
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        switchToUpdateForClub(item.collegeSlug, item.id)
                      }
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#000000]"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Update / Handover</span>
                    </button>

                    <Link
                      to={`/brand?college=${encodeURIComponent(item.collegeSlug)}&club=${encodeURIComponent(item.id)}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#0047FF] hover:bg-[#EDF2FF]"
                    >
                      <span>Brand View</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    {item.deckUrl && (
                      <a
                        href={item.deckUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#000000]"
                      >
                        <span>Deck</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
