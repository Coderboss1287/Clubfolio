import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowUpRight, Check, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { COLLEGES, COLLEGE_CITIES } from '../../data/colleges'
import { TIED_UP_CLUB_PANELS } from '../../data/showcase'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import {
  clubPortfolioSchema,
  normalizeUrl,
  type ClubPortfolioFormValues,
} from '../../lib/validation'
import { useToast } from '../../components/ui/toastContext'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'

const EMPTY_FORM_VALUES: ClubPortfolioFormValues = {
  collegeSlug: '',
  committeeSlug: '',
  clubName: '',
  leadName: '',
  contactEmail: '',
  contactPhone: '',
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
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()

  const preselectedCollege = searchParams.get('college') ?? ''
  const preselectedClub = searchParams.get('club') ?? ''

  const [portfolios, setPortfolios] = useState<ClubPortfolio[]>(() =>
    clubfolioService.getCachedPortfolios(),
  )
  const [editingId, setEditingId] = useState<string | null>(null)
  const [publishedPreview, setPublishedPreview] = useState<ClubPortfolio | null>(
    null,
  )

  useDocumentMeta({
    title: 'Club Portfolio Builder — Clubfolio',
    description:
      'Publish your college club event portfolio, student footfall, and sponsorship tiers for brands on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  const loadPortfolios = useCallback(async () => {
    const items = await clubfolioService.listPortfolios()
    setPortfolios(items)
  }, [])

  useEffect(() => {
    let active = true
    void clubfolioService.listPortfolios().then((items) => {
      if (active) {
        setPortfolios(items)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClubPortfolioFormValues>({
    resolver: zodResolver(clubPortfolioSchema),
    mode: 'onBlur',
    defaultValues: {
      ...EMPTY_FORM_VALUES,
      collegeSlug: COLLEGES.some((c) => c.id === preselectedCollege)
        ? preselectedCollege
        : '',
      committeeSlug: TIED_UP_CLUB_PANELS.some((c) => c.id === preselectedClub)
        ? preselectedClub
        : '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'sponsorshipTiers',
  })

  const onValidSubmit = async (values: ClubPortfolioFormValues) => {
    const receipt = await clubfolioService.savePortfolio(
      {
        ...values,
        deckUrl: values.deckUrl ? normalizeUrl(values.deckUrl) : '',
      },
      editingId ?? undefined,
    )
    setPublishedPreview(receipt.record)
    setEditingId(null)
    await loadPortfolios()
    showToast({
      title: editingId ? 'Club portfolio updated' : 'Club portfolio published',
      description: receipt.notice,
    })
  }

  const startEditing = (portfolio: ClubPortfolio) => {
    setEditingId(portfolio.id)
    setPublishedPreview(null)
    reset({
      collegeSlug: portfolio.collegeSlug,
      committeeSlug: portfolio.committeeSlug,
      clubName: portfolio.clubName,
      leadName: portfolio.leadName,
      contactEmail: portfolio.contactEmail,
      contactPhone: portfolio.contactPhone,
      eventTitle: portfolio.eventTitle,
      eventSchedule: portfolio.eventSchedule,
      expectedFootfall: portfolio.expectedFootfall,
      targetAudience: portfolio.targetAudience,
      sponsorshipTiers:
        portfolio.sponsorshipTiers.length > 0
          ? portfolio.sponsorshipTiers
          : [{ tierName: '', amountInr: 0, deliverables: '' }],
      pastTrackRecord: portfolio.pastTrackRecord ?? '',
      deckUrl: portfolio.deckUrl ?? '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startNewPortfolio = () => {
    setEditingId(null)
    setPublishedPreview(null)
    reset({
      ...EMPTY_FORM_VALUES,
      collegeSlug: COLLEGES.some((c) => c.id === preselectedCollege)
        ? preselectedCollege
        : '',
      committeeSlug: TIED_UP_CLUB_PANELS.some((c) => c.id === preselectedClub)
        ? preselectedClub
        : '',
    })
  }

  const handleDelete = async (id: string) => {
    await clubfolioService.deletePortfolio(id)
    if (editingId === id) {
      startNewPortfolio()
    }
    if (publishedPreview?.id === id) {
      setPublishedPreview(null)
    }
    await loadPortfolios()
    showToast({
      title: 'Portfolio removed',
      description: 'The committee portfolio has been deleted.',
    })
  }

  const getCollegeName = (slug: string) =>
    COLLEGES.find((c) => c.id === slug)?.name ?? slug
  const getCommitteeName = (slug: string) =>
    TIED_UP_CLUB_PANELS.find((c) => c.id === slug)?.title ?? slug

  const inputClass =
    'w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors hover:border-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2'

  return (
    <div className="min-h-[80vh] bg-[#FFFFFF] py-10 text-[#0F172A] sm:py-12">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
          <div>
            <Link
              to="/?role=club"
              className="inline-flex items-center gap-1.5 font-sf-rounded text-xs font-semibold text-[#475569] transition-colors hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Partner Brands</span>
            </Link>

            <h1 className="mt-3 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
              {editingId ? 'Edit Club Portfolio' : 'Club Portfolio Builder'}
            </h1>
            <p className="mt-2 max-w-2xl font-sf-text text-sm leading-relaxed text-[#475569] sm:text-base">
              Publish your committee&apos;s flagship event details, verified
              student footfall, and ₹ sponsorship tiers so brands see real
              data when browsing your campus.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={startNewPortfolio}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0F172A] hover:border-[#CBD5E1] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* Live Published Preview Banner */}
        {publishedPreview && (
          <div className="mb-8 rounded-lg border border-[#0047FF] bg-[#F8FAFC] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0047FF] text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
                    Live Brand Preview · {getCollegeName(publishedPreview.collegeSlug)} ·{' '}
                    {getCommitteeName(publishedPreview.committeeSlug)}
                  </p>
                  <h2 className="mt-0.5 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#0F172A]">
                    {publishedPreview.clubName} — {publishedPreview.eventTitle}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startEditing(publishedPreview)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <Link
                  to={`/brand?college=${encodeURIComponent(publishedPreview.collegeSlug)}&club=${encodeURIComponent(publishedPreview.committeeSlug)}`}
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
                  Schedule
                </p>
                <p className="mt-1 font-medium text-[#0F172A]">
                  {publishedPreview.eventSchedule}
                </p>
              </div>
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Expected Footfall
                </p>
                <p className="mt-1 font-sf-rounded font-bold tabular-nums text-[#0F172A]">
                  {publishedPreview.expectedFootfall.toLocaleString('en-IN')} Students
                </p>
              </div>
              <div>
                <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Lead Contact
                </p>
                <p className="mt-1 text-[#0F172A]">
                  {publishedPreview.leadName} ({publishedPreview.contactEmail})
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[#E2E8F0] pt-4">
              <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Published Sponsorship Tiers
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {publishedPreview.sponsorshipTiers.map((tier, idx) => (
                  <div
                    key={`${tier.tierName}-${idx}`}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-sf-display text-sm font-bold text-[#0F172A]">
                        {tier.tierName}
                      </span>
                      <span className="font-sf-rounded text-sm font-bold tabular-nums text-[#0047FF]">
                        {formatInr(tier.amountInr)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {tier.deliverables}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Portfolio Upload Form */}
        <form
          onSubmit={handleSubmit(onValidSubmit)}
          noValidate
          className="space-y-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8"
        >
          {/* 1. Campus & Committee Mapping */}
          <div>
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#0F172A]">
              1. Campus &amp; Committee Selection
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              Brands discover your portfolio when browsing this exact college
              and committee category.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="collegeSlug"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Partner College <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="collegeSlug"
                  className={inputClass}
                  {...register('collegeSlug')}
                >
                  <option value="">Select partner college</option>
                  {COLLEGE_CITIES.map((city) => (
                    <optgroup key={city} label={city}>
                      {COLLEGES.filter((college) => college.city === city).map(
                        (college) => (
                          <option key={college.id} value={college.id}>
                            {college.name} ({college.location})
                          </option>
                        ),
                      )}
                    </optgroup>
                  ))}
                </select>
                {errors.collegeSlug && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.collegeSlug.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="committeeSlug"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Committee / Category <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="committeeSlug"
                  className={inputClass}
                  {...register('committeeSlug')}
                >
                  <option value="">Select committee category</option>
                  {TIED_UP_CLUB_PANELS.map((committee) => (
                    <option key={committee.id} value={committee.id}>
                      {committee.title}
                    </option>
                  ))}
                </select>
                {errors.committeeSlug && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.committeeSlug.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 2. Club & Contact Details */}
          <div className="border-t border-[#E2E8F0] pt-6">
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#0F172A]">
              2. Club &amp; Committee Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="clubName"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Official Club / Committee Name{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="clubName"
                  type="text"
                  placeholder="e.g. CSI SIES GST Chapter"
                  className={inputClass}
                  {...register('clubName')}
                />
                {errors.clubName && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.clubName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="leadName"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Faculty / Student Lead Name{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="leadName"
                  type="text"
                  placeholder="e.g. Aarav Kulkarni (General Secretary)"
                  className={inputClass}
                  {...register('leadName')}
                />
                {errors.leadName && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.leadName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contactEmail"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Official Contact Email{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  placeholder="e.g. sponsorships@siesgst.ac.in"
                  className={inputClass}
                  {...register('contactEmail')}
                />
                {errors.contactEmail && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.contactEmail.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contactPhone"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Official Contact Phone{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contactPhone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  className={inputClass}
                  {...register('contactPhone')}
                />
                {errors.contactPhone && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.contactPhone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3. Flagship Event Portfolio */}
          <div className="border-t border-[#E2E8F0] pt-6">
            <h2 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#0F172A]">
              3. Flagship Event Portfolio
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="eventTitle"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Event Title <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="eventTitle"
                  type="text"
                  placeholder="e.g. ByteCamp 2027 Hackathon"
                  className={inputClass}
                  {...register('eventTitle')}
                />
                {errors.eventTitle && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.eventTitle.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="eventSchedule"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Event Dates / Month <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="eventSchedule"
                  type="text"
                  placeholder="e.g. 14–16 February 2027"
                  className={inputClass}
                  {...register('eventSchedule')}
                />
                {errors.eventSchedule && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.eventSchedule.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expectedFootfall"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Expected Student Footfall{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="expectedFootfall"
                  type="number"
                  min={20}
                  step={10}
                  placeholder="e.g. 1500"
                  className={`${inputClass} tabular-nums`}
                  {...register('expectedFootfall', { valueAsNumber: true })}
                />
                {errors.expectedFootfall && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.expectedFootfall.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="targetAudience"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Target Audience / Departments{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="targetAudience"
                  type="text"
                  placeholder="e.g. B.E. CS, IT, AIDS & EXTC undergraduates"
                  className={inputClass}
                  {...register('targetAudience')}
                />
                {errors.targetAudience && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.targetAudience.message}
                  </p>
                )}
              </div>
            </div>

            {/* Sponsorship Tiers & Deliverables */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    Sponsorship Tiers &amp; Deliverables{' '}
                    <span className="text-[#DC2626]">*</span>
                  </p>
                  <p className="text-xs text-[#475569]">
                    Define concrete ₹ tiers (e.g. Title Sponsor, Associate Sponsor,
                    Stall Partner) and deliverables.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    append({ tierName: '', amountInr: 0, deliverables: '' })
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#0F172A] hover:border-[#0047FF] hover:text-[#0047FF] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Tier</span>
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor={`tier-name-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Tier Name
                        </label>
                        <input
                          id={`tier-name-${index}`}
                          type="text"
                          placeholder="e.g. Title Sponsor"
                          className={inputClass}
                          {...register(`sponsorshipTiers.${index}.tierName`)}
                        />
                        {errors.sponsorshipTiers?.[index]?.tierName && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {errors.sponsorshipTiers[index]?.tierName?.message}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`tier-amount-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Amount (₹ INR)
                        </label>
                        <input
                          id={`tier-amount-${index}`}
                          type="number"
                          min={1000}
                          step={500}
                          placeholder="e.g. 75000"
                          className={`${inputClass} tabular-nums`}
                          {...register(`sponsorshipTiers.${index}.amountInr`, {
                            valueAsNumber: true,
                          })}
                        />
                        {errors.sponsorshipTiers?.[index]?.amountInr && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {errors.sponsorshipTiers[index]?.amountInr?.message}
                          </p>
                        )}
                      </div>

                      <div className="flex items-end sm:col-span-3 sm:justify-end">
                        {fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="sm:col-span-12">
                        <label
                          htmlFor={`tier-deliverables-${index}`}
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Deliverables
                        </label>
                        <input
                          id={`tier-deliverables-${index}`}
                          type="text"
                          placeholder="e.g. Main stage logo lockup, 6x6ft booth, 30-min keynote & hackathon problem track"
                          className={inputClass}
                          {...register(
                            `sponsorshipTiers.${index}.deliverables`,
                          )}
                        />
                        {errors.sponsorshipTiers?.[index]?.deliverables && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {
                              errors.sponsorshipTiers[index]?.deliverables
                                ?.message
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {errors.sponsorshipTiers?.root && (
                <p className="mt-1.5 text-xs font-medium text-[#DC2626]">
                  {errors.sponsorshipTiers.root.message}
                </p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pastTrackRecord"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Past Sponsors / Track Record (optional)
                </label>
                <textarea
                  id="pastTrackRecord"
                  rows={3}
                  placeholder="e.g. 2026 edition hosted 900 hackers with GitHub Education & Red Bull sampling."
                  className={`${inputClass} min-h-[88px] resize-y`}
                  {...register('pastTrackRecord')}
                />
              </div>

              <div>
                <label
                  htmlFor="deckUrl"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Brochure / Deck URL (optional)
                </label>
                <input
                  id="deckUrl"
                  type="url"
                  placeholder="https://drive.google.com/file/d/..."
                  className={inputClass}
                  {...register('deckUrl')}
                />
                {errors.deckUrl && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.deckUrl.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
            <p className="text-xs text-[#475569]">
              Published portfolios appear immediately when brands open your
              college &amp; committee.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0047FF] px-6 py-2.5 font-sf-rounded text-sm font-bold text-white transition-colors hover:bg-[#0039CC] disabled:opacity-60 cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? 'Saving Portfolio...'
                  : editingId
                    ? 'Save Portfolio Changes'
                    : 'Publish Club Portfolio'}
              </span>
            </button>
          </div>
        </form>

        {/* Manage Published Portfolios */}
        <section
          aria-label="Published club portfolios"
          className="mt-10 border-t border-[#E2E8F0] pt-8"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A]">
              Published Portfolios
            </h2>
            <span className="font-sf-rounded text-xs font-bold tabular-nums text-[#475569]">
              {portfolios.length} Total
            </span>
          </div>

          {portfolios.length === 0 ? (
            <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-sm text-[#475569]">
              No club portfolios published yet. Submit the form above to publish
              your committee&apos;s first event deck.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {portfolios.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5"
                >
                  <div>
                    <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
                      {getCollegeName(item.collegeSlug)} ·{' '}
                      {getCommitteeName(item.committeeSlug)}
                    </p>
                    <h3 className="mt-1 font-sf-display text-lg font-bold tracking-[-0.015em] text-[#0F172A]">
                      {item.clubName} — {item.eventTitle}
                    </h3>
                    <p className="mt-1 font-sf-rounded text-xs font-semibold tabular-nums text-[#475569]">
                      {item.eventSchedule} ·{' '}
                      {item.expectedFootfall.toLocaleString('en-IN')} Footfall ·{' '}
                      {item.sponsorshipTiers.length}{' '}
                      {item.sponsorshipTiers.length === 1 ? 'Tier' : 'Tiers'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#0F172A] hover:border-[#CBD5E1] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <Link
                      to={`/brand?college=${encodeURIComponent(item.collegeSlug)}&club=${encodeURIComponent(item.committeeSlug)}`}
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
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
                      >
                        <span>Deck</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
