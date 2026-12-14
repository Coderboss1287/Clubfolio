import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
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
import { COLLEGES } from '../../data/colleges'
import { TIED_UP_CLUB_PANELS } from '../../data/showcase'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
import {
  brandNetworkSchema,
  type BrandNetworkFormValues,
} from '../../lib/validation'
import {
  clubfolioService,
  type StoredBrandSubmission,
  type SubmissionReceipt,
} from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'

const CLUB_TO_INTERESTS: Record<string, CollaborationInterest[]> = {
  'tech-societies': ['Hackathons', 'Workshops'],
  'cultural-committees': ['Festivals', 'Sponsorship'],
  'e-cells': ['Sponsorship', 'Workshops'],
  'design-media-clubs': ['Workshops', 'Sponsorship'],
  'sports-boards': ['Sampling', 'Sponsorship'],
  'robotics-guilds': ['Sponsorship', 'Hackathons'],
}

export interface BrandNetworkFormProps {
  targetPortfolio?: ClubPortfolio | null
  lightSurface?: boolean
}

export function BrandNetworkForm({
  targetPortfolio = null,
  lightSurface = false,
}: BrandNetworkFormProps = {}) {
  const [searchParams] = useSearchParams()
  const { brandSession } = useAuthSession()
  const { showToast } = useToast()
  const reduced = useReducedMotion()
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const [submitCountFailed, setSubmitCountFailed] = useState(0)
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false)
  const [eligibilityError, setEligibilityError] = useState<string | null>(null)
  const [receipt, setReceipt] =
    useState<SubmissionReceipt<StoredBrandSubmission> | null>(null)

  const preselectedCollegeId = searchParams.get('college')
  const preselectedClubId = searchParams.get('club')
  const preselectedCollege = preselectedCollegeId
    ? COLLEGES.find((c) => c.id === preselectedCollegeId)
    : undefined
  const preselectedClub = preselectedClubId
    ? TIED_UP_CLUB_PANELS.find((c) => c.id === preselectedClubId)
    : undefined

  const initialAudience = targetPortfolio
    ? targetPortfolio.clubName
    : preselectedClub
      ? preselectedCollege
        ? `${preselectedClub.title} at ${preselectedCollege.name}`
        : preselectedClub.title
      : preselectedCollege
        ? `${preselectedCollege.name} student communities`
        : ''

  const initialObjective = targetPortfolio
    ? `Interested in sponsoring ${targetPortfolio.clubName}.`
    : preselectedClub
      ? `Exploring sponsorship partnership with ${preselectedClub.title}${preselectedCollege ? ` at ${preselectedCollege.name}` : ''}.`
      : ''

  const initialInterests = preselectedClubId
    ? (CLUB_TO_INTERESTS[preselectedClubId] ?? [])
    : []

  const formPortal = lightSurface ? 'club' : 'brand'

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
      companyName: brandSession?.companyName ?? '',
      industry: undefined,
      website:
        brandSession?.brandLink || brandSession?.companyDomain || '',
      contactPerson: brandSession?.name ?? '',
      workEmail: brandSession?.email ?? '',
      phoneNumber: '',
      marketingObjective: initialObjective,
      preferredAudience: initialAudience,
      collaborationInterests: initialInterests,
      approximateBudget: '',
    },
  })

  useEffect(() => {
    if (targetPortfolio) {
      setValue('preferredAudience', targetPortfolio.clubName)
      setValue(
        'marketingObjective',
        `Interested in sponsoring ${targetPortfolio.clubName}.`,
      )
    }
  }, [targetPortfolio, setValue])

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
    if (!eligibilityConfirmed) {
      setEligibilityError(
        'Please confirm you are 18+ and an authorized representative of this brand.',
      )
      return
    }
    setEligibilityError(null)
    const accountType = brandSession?.accountType
    const verificationTier =
      accountType === 'standard'
        ? 'Startup / Standard Email'
        : accountType === 'corporate'
          ? 'Verified Corporate Domain'
          : undefined

    try {
      const result = await clubfolioService.submitBrandInquiry({
        ...values,
        targetPortfolioId: targetPortfolio?.id,
        targetClubName: targetPortfolio?.clubName,
        brandLink: brandSession?.brandLink,
        accountType,
        verificationTier,
        eligibilityConfirmed: true,
      })
      setEligibilityConfirmed(false)
      setReceipt(result)
      showToast({
        title: 'Brand inquiry saved',
        description: result.notice,
      })
    } catch (err) {
      showToast({
        title: 'Inquiry failed',
        description:
          err instanceof Error
            ? err.message
            : 'Could not submit sponsorship inquiry.',
      })
    }
  }

  const onInvalidSubmit = () => {
    setSubmitCountFailed((prev) => prev + 1)
  }

  return (
    <section
      id="join"
      aria-labelledby="brand-join-heading"
      className={lightSurface ? 'py-2' : 'cf-section'}
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker={
                targetPortfolio
                  ? 'Sponsor This Committee'
                  : '06 / Join Network'
              }
              headingId="brand-join-heading"
              title={
                targetPortfolio ? (
                  <>Sponsor {targetPortfolio.clubName}</>
                ) : (
                  <>
                    Join the <span className="italic">Brand Network</span>
                  </>
                )
              }
              description={
                targetPortfolio
                  ? `Send a sponsorship brief directly to ${targetPortfolio.clubName}.`
                  : 'Share your budget, target colleges, and deliverables to receive student pitches.'
              }
              portal={formPortal}
            />

            <div
              className={cn(
                'mt-8 rounded-[12px] border p-6',
                lightSurface
                  ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]'
                  : 'border-[rgba(246,244,239,0.14)] bg-[#202231]',
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <p
                  className={cn(
                    'cf-mono-label',
                    lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                  )}
                >
                  What helps us match
                </p>
                <FoldedDocument
                  size={48}
                  accentColor={lightSurface ? '#0047FF' : '#F2B84B'}
                  strokeColor={lightSurface ? '#0F172A' : '#F6F4EF'}
                />
              </div>
              <ul
                className={cn(
                  'mt-4 space-y-2.5 text-sm leading-relaxed',
                  lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                )}
              >
                <li>1. Clear campaign goal (sampling, demos, workshops, or event presence).</li>
                <li>2. Preferred sponsorship tier or in-kind product support details.</li>
                <li>3. Direct brand point of contact for the committee lead.</li>
              </ul>
              <p
                className={cn(
                  'mt-5 border-t pt-4 text-xs leading-relaxed',
                  lightSurface
                    ? 'border-[#E2E8F0] text-[#475569]'
                    : 'border-[rgba(246,244,239,0.1)] text-[#B5B3AC]',
                )}
              >
                Submitting a sponsorship inquiry is free and initiates direct
                review with the organising committee.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.08}>
            <div
              className={cn(
                'rounded-[12px] border p-6 sm:p-8',
                lightSurface
                  ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]'
                  : 'border-[rgba(246,244,239,0.14)] bg-[#202231]',
              )}
            >
              {receipt ? (
                <div className="space-y-6" aria-live="polite">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border',
                        lightSurface
                          ? 'border-[#0047FF] bg-[#EDF2FF]'
                          : 'border-[rgba(246,244,239,0.18)] bg-[#101426]',
                      )}
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M5 12.5L9.5 17L19 7.5"
                          stroke={lightSurface ? '#0047FF' : '#F2B84B'}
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
                      <p
                        className={cn(
                          'cf-mono-label',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Reference {receipt.record.id}
                      </p>
                      <h3
                        className={cn(
                          'font-sf-display text-3xl font-bold tracking-[-0.015em]',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.targetClubName
                          ? `Inquiry saved for ${receipt.record.targetClubName}`
                          : 'Brand brief saved on this device'}
                      </h3>
                    </div>
                  </div>

                  <div
                    className={cn(
                      'rounded-[8px] border p-4',
                      lightSurface
                        ? 'border-[#0047FF] bg-[#FFFFFF]'
                        : 'border-[rgba(242,184,75,0.45)] bg-[#101426]',
                    )}
                  >
                    <p
                      className={cn(
                        'text-sm font-medium',
                        lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                      )}
                    >
                      {receipt.notice}
                    </p>
                  </div>

                  <dl
                    className={cn(
                      'grid grid-cols-1 gap-x-6 gap-y-3 border-t border-b py-5 text-sm sm:grid-cols-2',
                      lightSurface
                        ? 'border-[#E2E8F0]'
                        : 'border-[rgba(246,244,239,0.12)]',
                    )}
                  >
                    <div>
                      <dt
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Company &amp; Industry
                      </dt>
                      <dd
                        className={cn(
                          'mt-1 font-medium',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.companyName} ({receipt.record.industry})
                      </dd>
                    </div>
                    <div>
                      <dt
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Contact Person
                      </dt>
                      <dd
                        className={cn(
                          'mt-1',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.contactPerson}
                      </dd>
                    </div>
                    <div>
                      <dt
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Work Email &amp; Phone
                      </dt>
                      <dd
                        className={cn(
                          'mt-1 tabular-nums',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.workEmail} · {receipt.record.phoneNumber}
                      </dd>
                    </div>
                    <div>
                      <dt
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Interests
                      </dt>
                      <dd
                        className={cn(
                          'mt-1',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.collaborationInterests.join(', ')}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                        )}
                      >
                        Preferred Audience
                      </dt>
                      <dd
                        className={cn(
                          'mt-1',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
                        {receipt.record.preferredAudience}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p
                      className={cn(
                        'cf-mono-label',
                        lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                      )}
                    >
                      What happens next
                    </p>
                    <ol
                      className={cn(
                        'mt-3 space-y-2.5 text-sm leading-relaxed',
                        lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                      )}
                    >
                      <li>
                        1. Your sponsorship inquiry is routed for the selected
                        committee event.
                      </li>
                      <li>
                        2. We match your deliverables against the committee&apos;s
                        event schedule.
                      </li>
                      <li>
                        3. Both teams connect directly to finalize sponsorship
                        terms.
                      </li>
                    </ol>
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="secondary"
                      portal={formPortal}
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
                    <div
                      className={cn(
                        'rounded-[8px] border px-4 py-3 text-xs',
                        lightSurface
                          ? 'border-[#0047FF] bg-[#FFFFFF] text-[#0F172A]'
                          : 'border-[rgba(242,184,75,0.45)] bg-[#101426] text-[#F6F4EF]',
                      )}
                    >
                      <span
                        className={cn(
                          'cf-mono-label text-[10px]',
                          lightSurface ? 'text-[#0047FF]' : 'text-[#F2B84B]',
                        )}
                      >
                        Pre-selected Target:{' '}
                      </span>
                      <span className="font-medium">
                        {[
                          preselectedCollege?.name,
                          targetPortfolio?.clubName ?? preselectedClub?.title,
                        ]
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
                      className={cn(
                        'rounded-[8px] border p-4 text-sm',
                        lightSurface
                          ? 'border-[#DC2626] bg-[#FEF2F2] text-[#0F172A]'
                          : 'border-[#FF8E7E] bg-[#101426] text-[#F6F4EF]',
                      )}
                    >
                      <p
                        className={cn(
                          'font-medium',
                          lightSurface ? 'text-[#DC2626]' : 'text-[#FF8E7E]',
                        )}
                      >
                        Please review {errorEntries.length}{' '}
                        {errorEntries.length === 1 ? 'field' : 'fields'} below
                        before submitting:
                      </p>
                      <ul
                        className={cn(
                          'mt-2 list-disc space-y-1 pl-5 text-xs',
                          lightSurface ? 'text-[#0F172A]' : 'text-[#F6F4EF]',
                        )}
                      >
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
                      portal={formPortal}
                      placeholder=""
                      error={errors.companyName?.message}
                      {...register('companyName')}
                    />
                    <SelectField
                      label="Industry"
                      required
                      portal={formPortal}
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
                      portal={formPortal}
                      placeholder=""
                      helperText="Domains accepted with or without https://."
                      error={errors.website?.message}
                      {...register('website')}
                    />
                    <TextField
                      label="Contact Person"
                      required
                      portal={formPortal}
                      placeholder=""
                      error={errors.contactPerson?.message}
                      {...register('contactPerson')}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Work Email"
                      type="email"
                      required
                      portal={formPortal}
                      placeholder=""
                      error={errors.workEmail?.message}
                      {...register('workEmail')}
                    />
                    <TextField
                      label="Phone Number"
                      type="tel"
                      required
                      portal={formPortal}
                      placeholder=""
                      helperText="10-digit Indian phone number (optional +91)."
                      error={errors.phoneNumber?.message}
                      {...register('phoneNumber')}
                    />
                  </div>

                  <TextareaField
                    label="Marketing Objective"
                    required
                    portal={formPortal}
                    placeholder=""
                    error={errors.marketingObjective?.message}
                    {...register('marketingObjective')}
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextField
                      label="Preferred Audience"
                      required
                      portal={formPortal}
                      placeholder=""
                      error={errors.preferredAudience?.message}
                      {...register('preferredAudience')}
                    />
                    <TextField
                      label="Approximate Marketing Budget (optional)"
                      portal={formPortal}
                      placeholder=""
                      helperText="Optional — leave blank if exploring."
                      error={errors.approximateBudget?.message}
                      {...register('approximateBudget')}
                    />
                  </div>

                  <CheckboxGroupField
                    label="Collaboration Interests"
                    required
                    portal={formPortal}
                    helperText="Select all formats your team is open to exploring."
                    options={COLLABORATION_INTERESTS}
                    selected={selectedInterests ?? []}
                    onToggle={toggleInterest}
                    error={errors.collaborationInterests?.message}
                  />

                  <div
                    className={cn(
                      'border-t pt-5 space-y-4',
                      lightSurface
                        ? 'border-[#E2E8F0]'
                        : 'border-[rgba(246,244,239,0.12)]',
                    )}
                  >
                    <label
                      htmlFor="bnf-eligibility"
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs',
                        lightSurface
                          ? 'border-[#E2E8F0] bg-[#FFFFFF] text-[#334155]'
                          : 'border-[rgba(246,244,239,0.2)] bg-[#101426] text-[#F6F4EF]',
                      )}
                    >
                      <input
                        id="bnf-eligibility"
                        type="checkbox"
                        checked={eligibilityConfirmed}
                        aria-invalid={Boolean(eligibilityError)}
                        onChange={(e) => {
                          setEligibilityConfirmed(e.target.checked)
                          if (e.target.checked) setEligibilityError(null)
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0047FF]"
                      />
                      <span>
                        I confirm I am at least <strong>18 years old</strong>,
                        authorized to submit inquiries for this brand, and agree
                        to the{' '}
                        <Link
                          to="/sponsorship-policy"
                          className="font-semibold underline"
                        >
                          Sponsorship Policy
                        </Link>
                        . <span className="text-[#DC2626]">*</span>
                      </span>
                    </label>
                    {eligibilityError && (
                      <p role="alert" className="text-xs font-medium text-[#DC2626]">
                        {eligibilityError}
                      </p>
                    )}

                    <Button
                      type="submit"
                      variant="primary"
                      portal={formPortal}
                      size="lg"
                      loading={isSubmitting}
                      withArrow
                      className={
                        lightSurface
                          ? 'bg-[#0047FF] text-white hover:bg-[#0039CC]'
                          : undefined
                      }
                    >
                      {targetPortfolio
                        ? 'Send Sponsorship Inquiry'
                        : 'Join the Brand Network'}
                    </Button>

                    <p
                      className={cn(
                        'text-xs leading-relaxed',
                        lightSurface ? 'text-[#475569]' : 'text-[#B5B3AC]',
                      )}
                    >
                      ₹0 platform fee · Submitting an inquiry is free and
                      initiates direct club–brand review.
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
