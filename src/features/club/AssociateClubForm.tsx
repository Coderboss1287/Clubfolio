import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FoldedDocument } from '../../components/illustrations/FoldedDocument'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Input'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { useToast } from '../../components/ui/toastContext'
import { AUDIENCE_RANGES, CLUB_CATEGORIES } from '../../data/categories'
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

export function AssociateClubForm() {
  const { showToast } = useToast()
  const reduced = useReducedMotion()
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const [submitCountFailed, setSubmitCountFailed] = useState(0)
  const [receipt, setReceipt] =
    useState<SubmissionReceipt<StoredClubSubmission> | null>(null)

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
      clubCategory: undefined,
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
    const result = await clubfolioService.submitClubApplication(values)
    setReceipt(result)
    showToast({
      title: 'Associate club application saved',
      description: result.notice,
    })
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
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                kicker="05 / Apply"
                headingId="club-join-heading"
                title="Apply as an Associate Club"
                description="Register your college chapter, event schedule, and attendee range to receive relevant sponsor introductions."
                portal="club"
              />

              <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div className="flex items-start justify-between gap-4">
                  <p className="cf-mono-label text-[#475569]">
                    Review Checklist
                  </p>
                  <FoldedDocument
                    size={44}
                    accentColor="#2563EB"
                    strokeColor="#0F172A"
                  />
                </div>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#0F172A]">
                  <li className="tabular-nums">1. Active college society, fest board, or student chapter.</li>
                  <li className="tabular-nums">2. Public website or social handle documenting past events.</li>
                  <li className="tabular-nums">3. Verified estimate of typical event attendance.</li>
                </ul>
                <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs leading-relaxed text-[#475569]">
                  Registration is free and does not guarantee sponsorship funding.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.06}>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
                {receipt ? (
                  <div className="space-y-6" aria-live="polite">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M5 12.5L9.5 17L19 7.5"
                            stroke="#2563EB"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={
                              reduced ? { pathLength: 1 } : { pathLength: 0 }
                            }
                            animate={{ pathLength: 1 }}
                            transition={{
                              duration: 0.4,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </svg>
                      </div>

                      <div>
                        <p className="cf-mono-label tabular-nums text-[#475569]">
                          Reference {receipt.record.id}
                        </p>
                        <h3 className="font-sans text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                          Application saved
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <p className="text-sm font-medium text-[#0F172A]">
                        {receipt.notice}
                      </p>
                    </div>

                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-b border-[#E2E8F0] py-5 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          College
                        </dt>
                        <dd className="mt-1 font-medium text-[#0F172A]">
                          {receipt.record.collegeName}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          Club &amp; Category
                        </dt>
                        <dd className="mt-1 font-medium text-[#0F172A]">
                          {receipt.record.clubName} ({receipt.record.clubCategory})
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          Contact Person
                        </dt>
                        <dd className="mt-1 text-[#0F172A]">
                          {receipt.record.contactPerson}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          Official Email
                        </dt>
                        <dd className="mt-1 text-[#0F172A]">
                          {receipt.record.officialEmail}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          Phone &amp; Audience
                        </dt>
                        <dd className="mt-1 tabular-nums text-[#0F172A]">
                          {receipt.record.phoneNumber} ·{' '}
                          {receipt.record.approximateAudience}
                        </dd>
                      </div>
                      <div>
                        <dt className="cf-mono-label text-[10px] text-[#475569]">
                          Link
                        </dt>
                        <dd className="mt-1 break-all text-[#0F172A]">
                          {receipt.record.socialOrWebsite}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p className="cf-mono-label text-[#475569]">
                        Next Steps
                      </p>
                      <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#475569]">
                        <li className="tabular-nums">
                          1. Our team reviews your club profile and public event
                          links.
                        </li>
                        <li className="tabular-nums">
                          2. Your event dates are indexed for sponsors seeking
                          matching student cohorts.
                        </li>
                        <li className="tabular-nums">
                          3. When a sponsor fits your event, we connect both
                          teams directly.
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
                    {submitCountFailed > 0 && errorEntries.length > 0 && (
                      <div
                        ref={errorSummaryRef}
                        tabIndex={-1}
                        role="alert"
                        className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] p-4 text-sm text-[#0F172A]"
                      >
                        <p className="font-medium text-[#DC2626]">
                          Please review {errorEntries.length}{' '}
                          {errorEntries.length === 1 ? 'field' : 'fields'} below
                          before submitting:
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#0F172A]">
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
                        placeholder="e.g. National Institute of Technology"
                        error={errors.collegeName?.message}
                        {...register('collegeName')}
                      />
                      <TextField
                        label="Club Name"
                        required
                        portal="club"
                        placeholder="e.g. Association of Computing Students"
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
                        placeholder="Full name & role (e.g. General Secretary)"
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
                        placeholder="club@college.edu"
                        helperText="Use an official club or college email address."
                        error={errors.officialEmail?.message}
                        {...register('officialEmail')}
                      />
                      <TextField
                        label="Phone Number"
                        type="tel"
                        required
                        portal="club"
                        placeholder="+91 98765 43210"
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
                        placeholder="instagram.com/yourclub"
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

                    <div className="border-t border-[#E2E8F0] pt-5">
                      <Button
                        type="submit"
                        variant="primary"
                        portal="club"
                        size="lg"
                        loading={isSubmitting}
                        withArrow
                      >
                        Apply as Associate Club
                      </Button>

                      <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                        Registration is free and does not guarantee sponsorship.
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
