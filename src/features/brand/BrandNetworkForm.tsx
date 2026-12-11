import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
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
import {
  PARTNER_COLLEGE_PANELS,
  TIED_UP_CLUB_PANELS,
} from '../../data/showcase'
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

const CLUB_TO_INTERESTS: Record<string, CollaborationInterest[]> = {
  'tech-societies': ['Hackathons', 'Workshops'],
  'cultural-committees': ['Festivals', 'Sponsorship'],
  'e-cells': ['Sponsorship', 'Workshops'],
  'design-media-clubs': ['Workshops', 'Sponsorship'],
  'sports-boards': ['Sampling', 'Sponsorship'],
  'robotics-guilds': ['Sponsorship', 'Hackathons'],
}

export function BrandNetworkForm() {
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const reduced = useReducedMotion()
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const [submitCountFailed, setSubmitCountFailed] = useState(0)
  const [receipt, setReceipt] =
    useState<SubmissionReceipt<StoredBrandSubmission> | null>(null)

  const preselectedCollegeId = searchParams.get('college')
  const preselectedClubId = searchParams.get('club')
  const preselectedCollege = preselectedCollegeId
    ? PARTNER_COLLEGE_PANELS.find((c) => c.id === preselectedCollegeId)
    : undefined
  const preselectedClub = preselectedClubId
    ? TIED_UP_CLUB_PANELS.find((c) => c.id === preselectedClubId)
    : undefined

  const initialAudience = preselectedClub
    ? preselectedCollege
      ? `${preselectedClub.title} at ${preselectedCollege.title}`
      : preselectedClub.title
    : preselectedCollege
      ? `${preselectedCollege.title} student communities`
      : ''

  const initialObjective = preselectedClub
    ? `Exploring sponsorship partnership with ${preselectedClub.title}${preselectedCollege ? ` at ${preselectedCollege.title}` : ''}.`
    : ''

  const initialInterests = preselectedClubId
    ? (CLUB_TO_INTERESTS[preselectedClubId] ?? [])
    : []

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
      marketingObjective: initialObjective,
      preferredAudience: initialAudience,
      collaborationInterests: initialInterests,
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
      title: 'Brand inquiry saved',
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
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="06 / Join Network"
              headingId="brand-join-heading"
              title={
                <>
                  Join the{' '}
                  <span className="italic">Brand Network</span>
                </>
              }
              description="Tell us what your team wants to explore on college campuses and the kinds of student communities you want to meet."
              portal="brand"
            />

            <div className="mt-8 rounded-[12px] border border-[rgba(246,244,239,0.14)] bg-[#202231] p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="cf-mono-label text-[#B5B3AC]">
                  What helps us match
                </p>
                <FoldedDocument
                  size={48}
                  accentColor="#F2B84B"
                  strokeColor="#F6F4EF"
                />
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F6F4EF]">
                <li>1. Clear campaign goal (sampling, demos, workshops, or event presence).</li>
                <li>2. Student disciplines or event types your product naturally suits.</li>
                <li>3. Optional budget indication or in-kind product support details.</li>
              </ul>
              <p className="mt-5 border-t border-[rgba(246,244,239,0.1)] pt-4 text-xs leading-relaxed text-[#B5B3AC]">
                Joining the initial discovery network is free and does not
                guarantee sponsorship placements.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.08}>
            <div className="rounded-[12px] border border-[rgba(246,244,239,0.14)] bg-[#202231] p-6 sm:p-8">
              {receipt ? (
                <div className="space-y-6" aria-live="polite">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[rgba(246,244,239,0.18)] bg-[#101426]">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M5 12.5L9.5 17L19 7.5"
                          stroke="#F2B84B"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 0.45,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      </svg>
                    </div>

                    <div>
                      <p className="cf-mono-label text-[#B5B3AC]">
                        Reference {receipt.record.id}
                      </p>
                      <h3 className="font-sf-display text-3xl font-bold tracking-[-0.015em] text-[#F6F4EF]">
                        Brand brief saved on this device
                      </h3>
                    </div>
                  </div>

                  <div className="rounded-[8px] border border-[rgba(242,184,75,0.45)] bg-[#101426] p-4">
                    <p className="text-sm font-medium text-[#F6F4EF]">
                      {receipt.notice}
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-b border-[rgba(246,244,239,0.12)] py-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="cf-mono-label text-[10px] text-[#B5B3AC]">
                        Company &amp; Industry
                      </dt>
                      <dd className="mt-1 font-medium text-[#F6F4EF]">
                        {receipt.record.companyName} ({receipt.record.industry})
                      </dd>
                    </div>
                    <div>
                      <dt className="cf-mono-label text-[10px] text-[#B5B3AC]">
                        Contact Person
                      </dt>
                      <dd className="mt-1 text-[#F6F4EF]">
                        {receipt.record.contactPerson}
                      </dd>
                    </div>
                    <div>
                      <dt className="cf-mono-label text-[10px] text-[#B5B3AC]">
                        Work Email &amp; Phone
                      </dt>
                      <dd className="mt-1 text-[#F6F4EF]">
                        {receipt.record.workEmail} · {receipt.record.phoneNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="cf-mono-label text-[10px] text-[#B5B3AC]">
                        Interests
                      </dt>
                      <dd className="mt-1 text-[#F6F4EF]">
                        {receipt.record.collaborationInterests.join(', ')}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="cf-mono-label text-[10px] text-[#B5B3AC]">
                        Preferred Audience
                      </dt>
                      <dd className="mt-1 text-[#F6F4EF]">
                        {receipt.record.preferredAudience}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="cf-mono-label text-[#B5B3AC]">
                      What happens next
                    </p>
                    <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#B5B3AC]">
                      <li>
                        1. Once a live API is connected, your brand brief is
                        reviewed by the Clubfolio team.
                      </li>
                      <li>
                        2. We map your objectives against upcoming college
                        calendars and relevant student clubs.
                      </li>
                      <li>
                        3. We facilitate direct introductions so your team and
                        student organisers agree on terms together.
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
                      Submit another brand brief
                    </Button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
                  noValidate
                  className="space-y-5"
                >
                  {(preselectedCollege || preselectedClub) && (
                    <div className="rounded-[8px] border border-[rgba(242,184,75,0.45)] bg-[#101426] px-4 py-3 text-xs text-[#F6F4EF]">
                      <span className="cf-mono-label text-[10px] text-[#F2B84B]">
                        Pre-selected Target:{' '}
                      </span>
                      <span className="font-medium">
                        {[preselectedCollege?.title, preselectedClub?.title]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                  {submitCountFailed > 0 && errorEntries.length > 0 && (
                    <div
                      ref={errorSummaryRef}
                      tabIndex={-1}
                      role="alert"
                      className="rounded-[8px] border border-[#FF8E7E] bg-[#101426] p-4 text-sm text-[#F6F4EF]"
                    >
                      <p className="font-medium text-[#FF8E7E]">
                        Please review {errorEntries.length}{' '}
                        {errorEntries.length === 1 ? 'field' : 'fields'} below
                        before submitting:
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#F6F4EF]">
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
                    label="Marketing Objective"
                    required
                    portal="brand"
                    placeholder="Tell us what you want to learn or achieve on campus (e.g. product sampling at engineering fests, hosting developer workshops)."
                    error={errors.marketingObjective?.message}
                    {...register('marketingObjective')}
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Preferred Audience"
                      required
                      portal="brand"
                      placeholder="e.g. Engineering students, design clubs"
                      error={errors.preferredAudience?.message}
                      {...register('preferredAudience')}
                    />
                    <TextField
                      label="Approximate Marketing Budget (optional)"
                      portal="brand"
                      placeholder="e.g. In-kind sampling or INR range"
                      helperText="Optional — leave blank if exploring."
                      error={errors.approximateBudget?.message}
                      {...register('approximateBudget')}
                    />
                  </div>

                  <CheckboxGroupField
                    label="Collaboration Interests"
                    required
                    portal="brand"
                    helperText="Select all formats your team is open to exploring."
                    options={COLLABORATION_INTERESTS}
                    selected={selectedInterests ?? []}
                    onToggle={toggleInterest}
                    error={errors.collaborationInterests?.message}
                  />

                  <div className="border-t border-[rgba(246,244,239,0.12)] pt-5">
                    <Button
                      type="submit"
                      variant="primary"
                      portal="brand"
                      size="lg"
                      loading={isSubmitting}
                      withArrow
                    >
                      Join the Brand Network
                    </Button>

                    <p className="mt-3 text-xs leading-relaxed text-[#B5B3AC]">
                      Joining the initial discovery network is free and does not
                      guarantee sponsorship placements.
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
