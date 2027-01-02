import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  PenLine,
  RefreshCw,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { cn } from '../lib/cn'
import {
  fetchWithTimeout,
  isAbortError,
  READ_TIMEOUT_MS,
  WRITE_TIMEOUT_MS,
} from '../lib/fetchWithTimeout'

interface PublicReviewItem {
  id: string
  reviewerName: string
  reviewerRole: 'club' | 'brand'
  organization: string
  rating: number
  reviewText: string
  createdAt: number
}

interface PublicReviewsResponse {
  reviews: PublicReviewItem[]
  count: number
  averageRating: number | null
}

type ModalView = 'list' | 'form' | 'submitted'

export interface ReviewsModalProps {
  open: boolean
  onClose: () => void
}

function StarIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn('h-4 w-4 shrink-0', className)}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d="M10 2.2l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.18l-4.7 2.47.9-5.23-3.8-3.7 5.25-.76L10 2.2z" />
    </svg>
  )
}

function formatReviewDate(epochMs: number): string {
  if (!Number.isFinite(epochMs) || epochMs <= 0) return ''
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(epochMs))
  } catch {
    return ''
  }
}

function isValidReviewsResponse(value: unknown): value is PublicReviewsResponse {
  if (!value || typeof value !== 'object') return false
  const rec = value as Record<string, unknown>
  return (
    Array.isArray(rec.reviews) &&
    typeof rec.count === 'number' &&
    (rec.averageRating === null || typeof rec.averageRating === 'number')
  )
}

export function ReviewsModal({ open, onClose }: ReviewsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(open, onClose, dialogRef)

  const [view, setView] = useState<ModalView>('list')
  const [reviewsData, setReviewsData] = useState<PublicReviewsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [reloadSeq, setReloadSeq] = useState(0)

  // Review submission form state (no email/phone PII collected)
  const [reviewerName, setReviewerName] = useState('')
  const [reviewerRole, setReviewerRole] = useState<'club' | 'brand'>('club')
  const [organization, setOrganization] = useState('')
  const [rating, setRating] = useState<number>(5)
  const [reviewText, setReviewText] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true
    const controller = new AbortController()

    fetchWithTimeout(
      '/api/reviews',
      {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      },
      READ_TIMEOUT_MS,
    )
      .then(async (res) => {
        if (!res.ok) throw new Error('Reviews request failed')
        const payload: unknown = await res.json()
        if (!isValidReviewsResponse(payload)) {
          throw new Error('Invalid reviews payload')
        }
        return payload
      })
      .then((payload) => {
        if (!active) return
        setReviewsData(payload)
        setFetchError(null)
      })
      .catch((err) => {
        if (!active || isAbortError(err)) return
        const isTimeout =
          err instanceof Error && err.name === 'RequestTimeoutError'
        setFetchError(
          isTimeout
            ? 'Loading reviews timed out. Please try again.'
            : 'Could not load reviews right now. Please try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [open, reloadSeq])

  if (!open) return null

  const handleRetry = () => {
    setLoading(true)
    setFetchError(null)
    setReloadSeq((n) => n + 1)
  }

  const openForm = () => {
    setFormError(null)
    setView('form')
  }

  const resetAndReturnToList = () => {
    setReviewerName('')
    setOrganization('')
    setRating(5)
    setReviewText('')
    setHoneypot('')
    setFormError(null)
    setView('list')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)

    const cleanName = reviewerName.trim()
    const cleanOrg = organization.trim()
    const cleanText = reviewText.trim()

    if (cleanName.length < 2 || cleanName.length > 60) {
      setFormError('Please enter your name (2 to 60 characters).')
      return
    }
    if (cleanOrg.length > 80) {
      setFormError('Organization name must be 80 characters or fewer.')
      return
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setFormError('Please pick a star rating from 1 to 5.')
      return
    }
    if (cleanText.length < 15 || cleanText.length > 500) {
      setFormError('Please write between 15 and 500 characters.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetchWithTimeout(
        '/api/reviews',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            reviewerName: cleanName,
            reviewerRole,
            organization: cleanOrg,
            rating,
            reviewText: cleanText,
            website: honeypot,
          }),
        },
        WRITE_TIMEOUT_MS,
      )

      const contentType = res.headers.get('content-type') ?? ''
      const payload = contentType.includes('application/json')
        ? ((await res.json()) as { ok?: boolean; error?: string })
        : {}

      if (!res.ok || !payload.ok) {
        setFormError(
          payload.error || 'Could not submit your review. Please try again.',
        )
        return
      }

      setView('submitted')
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'RequestTimeoutError'
      setFormError(
        isTimeout
          ? 'Review submission timed out. Please try again.'
          : 'Could not reach the server. Please check your connection and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const count = reviewsData?.count ?? 0
  const averageRating = reviewsData?.averageRating ?? null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reviews-modal-title"
        tabIndex={-1}
        className="isolate flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] shadow-xl outline-none dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4 dark:border-white/[0.08] sm:px-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#60A5FA]">
              <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Community Feedback</span>
            </div>
            <h2
              id="reviews-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-2xl"
            >
              User Reviews
            </h2>
            {view === 'list' && !loading && !fetchError && count > 0 && averageRating !== null && (
              <p className="mt-1 flex items-center gap-1.5 font-sf-text text-xs font-medium text-[#525252] tabular-nums dark:text-[#94A3B8]">
                <span className="inline-flex items-center text-[#1D4ED8] dark:text-[#60A5FA]">
                  <StarIcon filled className="h-3.5 w-3.5" />
                </span>
                <span className="font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                  {averageRating.toFixed(1)}
                </span>
                <span>
                  · {count} {count === 1 ? 'review' : 'reviews'}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close user reviews modal"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/[0.12] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {view === 'list' && (
            <>
              {loading ? (
                <div role="status" aria-busy="true" className="space-y-3">
                  <span className="sr-only">Loading published reviews...</span>
                  {Array.from({ length: 2 }, (_, idx) => (
                    <div
                      key={idx}
                      aria-hidden="true"
                      className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#0D121B]"
                    >
                      <div className="h-4 w-24 animate-pulse rounded bg-slate-200/80 motion-reduce:animate-none dark:bg-white/[0.1]" />
                      <div className="mt-3 h-3.5 w-full animate-pulse rounded bg-slate-200/70 motion-reduce:animate-none dark:bg-white/[0.08]" />
                      <div className="mt-2 h-3.5 w-4/5 animate-pulse rounded bg-slate-200/60 motion-reduce:animate-none dark:bg-white/[0.06]" />
                    </div>
                  ))}
                </div>
              ) : fetchError ? (
                <div
                  role="alert"
                  className="flex flex-col items-center justify-center rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] px-5 py-8 text-center dark:border-red-500/40 dark:bg-red-950/35"
                >
                  <AlertCircle
                    className="h-6 w-6 text-[#991B1B] dark:text-red-300"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 font-sf-text text-sm font-medium text-[#991B1B] dark:text-red-200">
                    {fetchError}
                  </p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : count === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/30 dark:text-[#60A5FA]"
                  >
                    <MessageSquare className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-sf-text text-sm text-[#525252] dark:text-[#94A3B8]">
                    No published reviews yet.
                  </p>
                  <button
                    type="button"
                    onClick={openForm}
                    className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                  >
                    <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Write a review</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviewsData?.reviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#0D121B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5 text-[#1D4ED8] dark:text-[#60A5FA]"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon
                              key={star}
                              filled={star <= review.rating}
                              className={cn(
                                'h-3.5 w-3.5',
                                star <= review.rating
                                  ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                                  : 'text-slate-300 dark:text-slate-600',
                              )}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[11px] text-[#737373] dark:text-[#94A3B8]">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>

                      <p className="cf-wrap-anywhere mt-2.5 font-sf-text text-sm leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        &ldquo;{review.reviewText}&rdquo;
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-sf-display font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {review.reviewerName}
                        </span>
                        <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-sf-rounded text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:bg-[#1E3A8A]/35 dark:text-[#93C5FD]">
                          {review.reviewerRole === 'brand' ? 'Brand' : 'Club'}
                        </span>
                        {review.organization && (
                          <span className="cf-wrap-anywhere text-[#525252] dark:text-[#94A3B8]">
                            {review.organization}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {view === 'form' && (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#991B1B]/40 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Hidden anti-spam honeypot field */}
              <div aria-hidden="true" className="sr-only">
                <label htmlFor="review-website-hp">Website</label>
                <input
                  id="review-website-hp"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="review-name"
                  className="mb-1 block font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]"
                >
                  Your Name <span className="text-[#991B1B] dark:text-red-400">*</span>
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  maxLength={60}
                  value={reviewerName}
                  onChange={(e) => {
                    setReviewerName(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  className="min-h-[44px] w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 font-sf-text text-base text-[#0A0A0A] focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:focus:border-[#3B82F6] sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                    Your Role <span className="text-[#991B1B] dark:text-red-400">*</span>
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Reviewer role"
                    className="grid grid-cols-2 gap-2"
                  >
                    {(
                      [
                        { value: 'club', label: 'College Club' },
                        { value: 'brand', label: 'Brand' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={reviewerRole === opt.value}
                        onClick={() => setReviewerRole(opt.value)}
                        className={cn(
                          'min-h-[44px] cursor-pointer rounded-lg border px-3 py-2 font-sf-rounded text-xs font-bold transition-colors',
                          reviewerRole === opt.value
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6] dark:bg-[#1E3A8A]/35 dark:text-[#93C5FD]'
                            : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-org"
                    className="mb-1 block font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]"
                  >
                    Club or Brand Name{' '}
                    <span className="font-normal text-[#737373] dark:text-[#94A3B8]">(optional)</span>
                  </label>
                  <input
                    id="review-org"
                    type="text"
                    maxLength={80}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 font-sf-text text-base text-[#0A0A0A] focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:focus:border-[#3B82F6] sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                  Rating <span className="text-[#991B1B] dark:text-red-400">*</span>
                </span>
                <div
                  role="radiogroup"
                  aria-label="Star rating"
                  className="flex items-center gap-1"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                      onClick={() => setRating(star)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                          e.preventDefault()
                          setRating(Math.min(5, star + 1))
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                          e.preventDefault()
                          setRating(Math.max(1, star - 1))
                        }
                      }}
                      className={cn(
                        'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]',
                        star <= rating
                          ? 'border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/40 dark:bg-[#1E3A8A]/35 dark:text-[#60A5FA]'
                          : 'border-[#E5E5E5] bg-white text-slate-300 hover:text-[#1D4ED8] dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-slate-600 dark:hover:text-[#60A5FA]',
                      )}
                    >
                      <StarIcon filled={star <= rating} className="h-5 w-5" />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-xs tabular-nums text-[#525252] dark:text-[#94A3B8]">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor="review-text"
                    className="font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]"
                  >
                    Your Review <span className="text-[#991B1B] dark:text-red-400">*</span>
                  </label>
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums',
                      reviewText.trim().length >= 15
                        ? 'text-[#525252] dark:text-[#94A3B8]'
                        : 'text-[#737373] dark:text-[#64748B]',
                    )}
                  >
                    {reviewText.length} / 500
                  </span>
                </div>
                <textarea
                  id="review-text"
                  required
                  rows={4}
                  maxLength={500}
                  value={reviewText}
                  onChange={(e) => {
                    setReviewText(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Share your experience collaborating on Clubfolio (15–500 characters)."
                  className="w-full resize-none rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 font-sf-text text-base leading-relaxed text-[#0A0A0A] focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#3B82F6] sm:text-sm"
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null)
                    setView('list')
                  }}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-[#E5E5E5] bg-white px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
                >
                  Back to reviews
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}

          {view === 'submitted' && (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#15803D] dark:bg-emerald-950/45 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-sf-display text-lg font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                Thanks for sharing your review
              </h3>
              <p className="mt-1.5 max-w-sm font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8]">
                Your review has been submitted for moderation and will appear
                here once approved.
              </p>
              <button
                type="button"
                onClick={resetAndReturnToList}
                className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
              >
                Back to reviews
              </button>
            </div>
          )}
        </div>

        {/* Footer action when approved reviews exist */}
        {view === 'list' && !loading && !fetchError && count > 0 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#0D121B] sm:px-6">
            <p className="font-sf-text text-xs text-[#525252] dark:text-[#94A3B8]">
              Reviews are moderated before publishing.
            </p>
            <button
              type="button"
              onClick={openForm}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Write a review</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
