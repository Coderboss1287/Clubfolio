import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { FoldedDocument } from '../../components/illustrations/FoldedDocument'
import { Button } from '../../components/ui/Button'
import {
  CheckboxGroupField,
  SelectField,
  TextareaField,
  TextField,
} from '../../components/ui/Input'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { useToast } from '../../components/ui/toastContext'
import {
  BRAND_INDUSTRIES,
  COLLABORATION_INTERESTS,
  type CollaborationInterest,
} from '../../data/categories'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import {
  brandNetworkSchema,
  type BrandNetworkFormValues,
} from '../../lib/validation'
import {
  clubfolioService,
  type StoredBrandSubmission,
  type SubmissionReceipt,
} from '../../services/api'

export function BrandNetworkForm() {
  const { showToast } = useToast()
  const reduced = useReducedMotion()
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const [submitCountFailed, setSubmitCountFailed] = useState(0)
  const [receipt, setReceipt] =
    useState<SubmissionReceipt<StoredBrandSubmission> | null>(null)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BrandNetworkFormValues>({
    resolver: zodResolver(brandNetworkSchema),
    mode: 'onBlur',
    defaultValues: {
      companyName: '',
      industry: undefined,
      website: '',
      contactPerson: '',
      workEmail: '',
      phoneNumber: '',
      marketingObjective: '',
      preferredAudience: '',
      collaborationInterests: [],
      approximateBudget: '',
    },
  })

  const selectedInterests = useWatch({
    control,
    name: 'collaborationInterests',
  })
  const errorEntries = Object.entries(errors)

  useEffect(() => {
    if (submitCountFailed > 0 && errorEntries.length > 0) {
      errorSummaryRef.current?.focus()
    }
  }, [submitCountFailed, errorEntries.length])

  const toggleInterest = (value: string) => {
    const typedVal = value as CollaborationInterest
    const current = selectedInterests ?? []
    const next = current.includes(typedVal)
      ? current.filter((item) => item !== typedVal)
      : [...current, typedVal]

    setValue('collaborationInterests', next, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const onValidSubmit = async (values: BrandNetworkFormValues) => {
    const result = await clubfolioService.submitBrandInquiry(values)
    setReceipt(result)
    showToast({
      title: 'Sponsor brief saved',
      description: result.notice,
    })
  }

  const onInvalidSubmit = () => {
    setSubmitCountFailed((prev) => prev + 1)
  }

  return (
    <section
      id="join"
      aria-labelledby="brand-join-heading"
      className="cf-section"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="06 / Join Network"
              headingId="brand-join-heading"
              title="Submit a Sponsor Brief"
              description="Specify your target student disciplines, event formats, and sponsorship budget range."
              portal="brand"
            />

            <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="cf-mono-label text-[#475569]">
                  Matching Criteria
                </p>
                <FoldedDocument
                  size={44}
                  accentColor="#2563EB"
                  strokeColor="#0F172A"
                />
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#0F172A]">
                <li className="tabular-nums">1. Campaign objective (sampling, booths, workshops, or prize tracks).</li>
                <li className="tabular-nums">2. Target academic streams or fest categories.</li>
                <li className="tabular-nums">3. Approximate ₹ budget or in-kind product allocation.</li>
              </ul>
              <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs leading-relaxed text-[#475569]">
                Listing your sponsor brief is free and commits no upfront spend.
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
                          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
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
                        Sponsor brief saved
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
                        Company &amp; Industry
                      </dt>
                      <dd className="mt-1 font-medium text-[#0F172A]">
                        {receipt.record.companyName} ({receipt.record.industry})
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
                        Work Email &amp; Phone
                      </dt>
                      <dd className="mt-1 tabular-nums text-[#0F172A]">
                        {receipt.record.workEmail} · {receipt.record.phoneNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="cf-mono-label text-[10px] text-[#475569]">
                        Interests
                      </dt>
                      <dd className="mt-1 text-[#0F172A]">
                        {receipt.record.collaborationInterests.join(', ')}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="cf-mono-label text-[10px] text-[#475569]">
                        Preferred Audience
                      </dt>
                      <dd className="mt-1 text-[#0F172A]">
                        {receipt.record.preferredAudience}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="cf-mono-label text-[#475569]">
                      Next Steps
                    </p>
                    <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#475569]">
                      <li className="tabular-nums">
                        1. Our partnerships desk reviews your brief and target
                        campuses.
                      </li>
                      <li className="tabular-nums">
                        2. We match your objectives against upcoming club event
                        calendars.
                      </li>
                      <li className="tabular-nums">
                        3. We share direct introductions so both teams finalize
                        sponsorship deliverables.
                      </li>
                    </ol>
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="secondary"
                      portal="brand"
                      onClick={() => {
                        setReceipt(null)
                        reset()
                      }}
                    >
                      Submit another brief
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
                      label="Company Name"
                      required
                      portal="brand"
                      placeholder="e.g. Acme Consumer Goods"
                      error={errors.companyName?.message}
                      {...register('companyName')}
                    />
                    <SelectField
                      label="Industry"
                      required
                      portal="brand"
                      options={BRAND_INDUSTRIES}
                      placeholderOption="Choose industry"
                      error={errors.industry?.message}
                      {...register('industry')}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Website"
                      type="url"
                      required
                      portal="brand"
                      placeholder="yourbrand.in"
                      helperText="Domains accepted with or without https://."
                      error={errors.website?.message}
                      {...register('website')}
                    />
                    <TextField
                      label="Contact Person"
                      required
                      portal="brand"
                      placeholder="Full name & role"
                      error={errors.contactPerson?.message}
                      {...register('contactPerson')}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Work Email"
                      type="email"
                      required
                      portal="brand"
                      placeholder="name@company.com"
                      error={errors.workEmail?.message}
                      {...register('workEmail')}
                    />
                    <TextField
                      label="Phone Number"
                      type="tel"
                      required
                      portal="brand"
                      placeholder="+91 98765 43210"
                      helperText="10-digit Indian phone number (optional +91)."
                      error={errors.phoneNumber?.message}
                      {...register('phoneNumber')}
                    />
                  </div>

                  <TextareaField
                    label="Campaign Objective"
                    required
                    portal="brand"
                    placeholder="Describe your target activation (e.g. product sampling at engineering fests, hosting developer workshops)."
                    error={errors.marketingObjective?.message}
                    {...register('marketingObjective')}
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Target Student Audience"
                      required
                      portal="brand"
                      placeholder="e.g. Engineering students, design clubs"
                      error={errors.preferredAudience?.message}
                      {...register('preferredAudience')}
                    />
                    <TextField
                      label="Approximate Budget (optional)"
                      portal="brand"
                      placeholder="e.g. ₹50,000–₹1,50,000 or in-kind stock"
                      helperText="Optional — leave blank if scoping options."
                      error={errors.approximateBudget?.message}
                      {...register('approximateBudget')}
                    />
                  </div>

                  <CheckboxGroupField
                    label="Sponsorship Formats"
                    required
                    portal="brand"
                    helperText="Select all campus formats your team wants to evaluate."
                    options={COLLABORATION_INTERESTS}
                    selected={selectedInterests ?? []}
                    onToggle={toggleInterest}
                    error={errors.collaborationInterests?.message}
                  />

                  <div className="border-t border-[#E2E8F0] pt-5">
                    <Button
                      type="submit"
                      variant="primary"
                      portal="brand"
                      size="lg"
                      loading={isSubmitting}
                      withArrow
                    >
                      Submit Sponsor Brief
                    </Button>

                    <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                      Directory submission is free and carries no obligation.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
