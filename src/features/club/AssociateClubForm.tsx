import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { FoldedDocument } from '../../components/illustrations/FoldedDocument'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Input'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { useToast } from '../../components/ui/toastContext'
import { AUDIENCE_RANGES, CLUB_CATEGORIES, type ClubCategory } from '../../data/categories'
import { PARTNER_BRAND_PANELS } from '../../data/showcase'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import {
  associateClubSchema,
  type AssociateClubFormValues,
} from '../../lib/validation'
import {
  clubfolioService,
  type StoredClubSubmission,
  type SubmissionReceipt,
} from '../../services/api'

const BRAND_TO_CLUB_CATEGORY: Record<string, ClubCategory> = {
  'red-bull': 'Sports',
  notion: 'Technical',
  spotify: 'Cultural',
  'monster-energy': 'Sports',
  github: 'Technical',
  boat: 'Cultural',
}

export function AssociateClubForm() {
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const reduced = useReducedMotion()
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const [submitCountFailed, setSubmitCountFailed] = useState(0)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [receipt, setReceipt] =
    useState<SubmissionReceipt<StoredClubSubmission> | null>(null)

  const preselectedBrandId = searchParams.get('brand')
  const preselectedBrand = preselectedBrandId
    ? PARTNER_BRAND_PANELS.find((b) => b.id === preselectedBrandId)
    : undefined
  const initialCategory = preselectedBrandId
    ? BRAND_TO_CLUB_CATEGORY[preselectedBrandId]
    : undefined

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AssociateClubFormValues>({
    resolver: zodResolver(associateClubSchema),
    mode: 'onBlur',
    defaultValues: {
      collegeName: '',
      clubName: '',
      clubCategory: initialCategory,
      contactPerson: '',
      officialEmail: '',
      phoneNumber: '',
      socialOrWebsite: '',
      approximateAudience: undefined,
    },
  })

  const errorEntries = Object.entries(errors)

  useEffect(() => {
    if (submitCountFailed > 0 && errorEntries.length > 0) {
      errorSummaryRef.current?.focus()
    }
  }, [submitCountFailed, errorEntries.length])

  const onValidSubmit = async (values: AssociateClubFormValues) => {
    setSubmitError(null)
    try {
      const result = await clubfolioService.submitClubApplication(values)
      setReceipt(result)
      showToast({
        title: 'Associate club application saved',
        description: result.notice,
      })
    } catch {
      const message =
        'Could not save your club application on this device. Please try again.'
      setSubmitError(message)
      showToast({
        title: 'Application failed',
        description: message,
        tone: 'error',
      })
    }
  }

  const onInvalidSubmit = () => {
    setSubmitCountFailed((prev) => prev + 1)
  }

  return (
    <section
      id="join"
      aria-labelledby="club-join-heading"
      className="cf-section"
    >
      <div className="cf-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left explanation panel */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                kicker="05 / Join Network"
                headingId="club-join-heading"
                title={
                  <>
                    Apply as an{' '}
                    <span className="italic">Associate Club</span>
                  </>
                }
                description="Share your club calendar, audience count, and deck so matching brands can sponsor you."
                portal="club"
              />

              <div className="mt-8 rounded-[12px] border border-[rgba(16,20,38,0.12)] bg-[#ECE8DF]/55 p-6">
                <div className="flex items-start justify-between gap-4">
                  <p className="cf-mono-label text-[#4A4E62]">
                    What we review
                  </p>
                  <FoldedDocument
                    size={48}
                    accentColor="#E8553D"
                    strokeColor="#101426"
                  />
                </div>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#101426]">
                  <li>1. Active college society, fest board, or student chapter.</li>
                  <li>2. Public website or social handle showing recent work.</li>
                  <li>3. Realistic estimate of typical event attendance.</li>
                </ul>
                <p className="mt-5 border-t border-[rgba(16,20,38,0.1)] pt-4 text-xs leading-relaxed text-[#4A4E62]">
                  Initial association is free and does not guarantee sponsorship.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right form or confirmation state */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div
                className="rounded-[12px] border border-[rgba(16,20,38,0.14)] bg-[#F6F4EF] p-6 sm:p-8"
                style={{ boxShadow: 'var(--cf-shadow)' }}
              >
                {receipt ? (
                  <div className="space-y-6" aria-live="polite">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[rgba(16,20,38,0.16)] bg-[#ECE8DF]">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M5 12.5L9.5 17L19 7.5"
                            stroke="#101426"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={
                              reduced ? { pathLength: 1 } : { pathLength: 0 }
                            }
                            animate={{ pathLength: 1 }}
                            transition={{
                              duration: 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </svg>
                      </div>

                      <div>
                        <p className="cf-mono-label text-[#4A4E62]">
                          Reference {receipt.record.id}
                        </p>
                        <h3 className="font-sf-display text-2xl font-bold tracking-[-0.015em] text-[#0A0A0A]">
                          Application saved on this device
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-[8px] border border-[rgba(16,20,38,0.18)] bg-[#ECE8DF] p-4">
                      <p className="text-sm font-medium text-[#101426]">
                        {receipt.notice}
                      </p>
                    </div>

                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-b border-[rgba(16,20,38,0.1)] py-5 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          College
                        </dt>
                        <dd className="mt-1 font-medium text-[#101426]">
                          {receipt.record.collegeName}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          Club &amp; Category
                        </dt>
                        <dd className="mt-1 font-medium text-[#101426]">
                          {receipt.record.clubName} ({receipt.record.clubCategory})
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          Contact Person
                        </dt>
                        <dd className="mt-1 text-[#101426]">
                          {receipt.record.contactPerson}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          Official Email
                        </dt>
                        <dd className="mt-1 text-[#101426]">
                          {receipt.record.officialEmail}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          Phone &amp; Audience
                        </dt>
                        <dd className="mt-1 text-[#101426]">
                          {receipt.record.phoneNumber} ·{' '}
                          {receipt.record.approximateAudience}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-xs text-[#525252]">
                          Link
                        </dt>
                        <dd className="mt-1 break-all text-[#101426]">
                          {receipt.record.socialOrWebsite}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p className="cf-mono-label text-[#4A4E62]">
                        What happens next
                      </p>
                      <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4A4E62]">
                        <li>
                          1. Once connected to a live backend, our team reviews
                          your club profile and public links.
                        </li>
                        <li>
                          2. We keep your event calendar on file for brands
                          looking for matching student audiences.
                        </li>
                        <li>
                          3. When a mutual fit exists, we introduce you directly
                          to discuss terms.
                        </li>
                      </ol>
                    </div>

                    <div className="pt-2">
                      <Button
                        variant="secondary"
                        portal="club"
                        onClick={() => {
                          setReceipt(null)
                          reset()
                        }}
                      >
                        Submit another club entry
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
                    noValidate
                    className="space-y-5"
                  >
                    {preselectedBrand && (
                      <div className="rounded-[8px] border border-[rgba(16,20,38,0.18)] bg-[#ECE8DF] px-4 py-3 text-xs text-[#101426]">
                        <span className="cf-mono-label text-xs text-[#991B1B]">
                          Selected Brand:{' '}
                        </span>
                        <span className="font-medium">
                          {preselectedBrand.title} ({preselectedBrand.subtitle})
                        </span>
                      </div>
                    )}
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-[8px] border border-[#B82A1B] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
                      >
                        {submitError}
                      </div>
                    )}
                    {submitCountFailed > 0 && errorEntries.length > 0 && (
                      <div
                        ref={errorSummaryRef}
                        tabIndex={-1}
                        role="alert"
                        className="rounded-[8px] border border-[#B82A1B] bg-[#ECE8DF] p-4 text-sm text-[#101426]"
                      >
                        <p className="font-medium text-[#B82A1B]">
                          Please review {errorEntries.length}{' '}
                          {errorEntries.length === 1 ? 'field' : 'fields'} below
                          before submitting:
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#101426]">
                          {errorEntries.map(([fieldKey, err]) => (
                            <li key={fieldKey}>{err?.message}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <TextField
                        label="College Name"
                        required
                        portal="club"
                        placeholder=""
                        error={errors.collegeName?.message}
                        {...register('collegeName')}
                      />
                      <TextField
                        label="Club Name"
                        required
                        portal="club"
                        placeholder=""
                        error={errors.clubName?.message}
                        {...register('clubName')}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <SelectField
                        label="Club Category"
                        required
                        portal="club"
                        options={CLUB_CATEGORIES}
                        placeholderOption="Choose category"
                        error={errors.clubCategory?.message}
                        {...register('clubCategory')}
                      />
                      <TextField
                        label="Contact Person"
                        required
                        portal="club"
                        placeholder=""
                        error={errors.contactPerson?.message}
                        {...register('contactPerson')}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <TextField
                        label="Official Email"
                        type="email"
                        required
                        portal="club"
                        placeholder=""
                        helperText="Use an official club or college email address."
                        error={errors.officialEmail?.message}
                        {...register('officialEmail')}
                      />
                      <TextField
                        label="Phone Number"
                        type="tel"
                        required
                        portal="club"
                        placeholder=""
                        helperText="10-digit Indian mobile number (optional +91)."
                        error={errors.phoneNumber?.message}
                        {...register('phoneNumber')}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <TextField
                        label="Instagram / Website"
                        type="url"
                        required
                        portal="club"
                        placeholder=""
                        helperText="Domains accepted with or without https://."
                        error={errors.socialOrWebsite?.message}
                        {...register('socialOrWebsite')}
                      />
                      <SelectField
                        label="Approximate Event Audience"
                        required
                        portal="club"
                        options={AUDIENCE_RANGES}
                        placeholderOption="Typical turnout per event"
                        error={errors.approximateAudience?.message}
                        {...register('approximateAudience')}
                      />
                    </div>

                    <div className="border-t border-[rgba(16,20,38,0.1)] pt-5">
                      <Button
                        type="submit"
                        variant="primary"
                        portal="club"
                        size="lg"
                        loading={isSubmitting}
                        withArrow
                      >
                        Apply for Associate Club Status
                      </Button>

                      <p className="mt-3 text-xs leading-relaxed text-[#4A4E62]">
                        Initial association is free and does not guarantee
                        sponsorship.
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
