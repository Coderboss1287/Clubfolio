import { ArrowRight, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { cn } from '../lib/cn'
import { clubfolioService } from '../services/api'
import type { BrandSession } from '../types/auth'
import {
  BRAND_CATEGORIES,
  BUDGET_RANGES,
  CONTRIBUTION_TYPES,
  TARGET_CITY_OPTIONS,
  type BrandOfferPublic,
} from '../types/marketplace'
import { useToast } from './ui/toastContext'

export interface BrandOfferModalProps {
  brandSession: BrandSession | null
  existingOffer: BrandOfferPublic | null
  onSaved: (offer: BrandOfferPublic) => void
  onClose: () => void
}

export function BrandOfferModal({
  brandSession,
  existingOffer,
  onSaved,
  onClose,
}: BrandOfferModalProps) {
  const { showToast } = useToast()
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(true, onClose, dialogRef)

  const [brandName, setBrandName] = useState(
    () => existingOffer?.brandName || brandSession?.companyName || '',
  )
  const [category, setCategory] = useState<string>(
    () => existingOffer?.category || BRAND_CATEGORIES[0],
  )
  const [contributionType, setContributionType] = useState<string>(
    () => existingOffer?.contributionType || CONTRIBUTION_TYPES[0],
  )
  const [budgetRange, setBudgetRange] = useState<string>(
    () => existingOffer?.budgetRange || BUDGET_RANGES[1],
  )
  const [targetCities, setTargetCities] = useState<string[]>(() =>
    existingOffer?.targetCities?.length
      ? existingOffer.targetCities
      : ['All Cities'],
  )
  const [contributionDetails, setContributionDetails] = useState(
    () => existingOffer?.contributionDetails || '',
  )
  const [deliverables, setDeliverables] = useState(
    () => existingOffer?.deliverables || '',
  )
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const toggleCity = (city: string) => {
    setErrorMsg(null)
    if (city === 'All Cities') {
      setTargetCities(['All Cities'])
      return
    }
    setTargetCities((prev) => {
      const withoutAll = prev.filter((item) => item !== 'All Cities')
      if (withoutAll.includes(city)) {
        const next = withoutAll.filter((item) => item !== city)
        return next.length > 0 ? next : ['All Cities']
      }
      return [...withoutAll, city]
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (brandName.trim().length < 2) {
      setErrorMsg('Please enter your brand or company name.')
      return
    }
    if (targetCities.length === 0) {
      setErrorMsg('Select at least one target city.')
      return
    }
    if (contributionDetails.trim().length < 5) {
      setErrorMsg('Describe what your brand can contribute.')
      return
    }
    if (deliverables.trim().length < 5) {
      setErrorMsg('Describe the deliverables expected from the club.')
      return
    }
    if (!eligibilityConfirmed) {
      setErrorMsg('Please confirm you are 18+ and an authorized brand representative.')
      return
    }

    setSubmitting(true)
    const res = await clubfolioService.saveBrandOffer({
      ownerEmail: brandSession?.email || '',
      brandName: brandName.trim(),
      category,
      contributionType,
      budgetRange,
      targetCities,
      contributionDetails: contributionDetails.trim(),
      deliverables: deliverables.trim(),
      eligibilityConfirmed: true,
    })
    setSubmitting(false)

    if (!res.ok || !res.offer) {
      setErrorMsg(res.error ?? 'Unable to save your Brand Offer right now.')
      return
    }

    showToast({
      title: existingOffer ? 'Brand Offer updated' : 'Brand Offer published',
      description: 'College clubs can now view and pitch to your offer.',
    })
    onSaved(res.offer)
    onClose()
  }

  const inputClass =
    'w-full min-h-[40px] rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#0A0A0A] focus:border-[#1D4ED8]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="brand-offer-modal-title"
        tabIndex={-1}
        className="isolate max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-[#0A0A0A]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-3.5">
          <div className="min-w-0">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Brand Sponsorship Offer
            </p>
            <h2
              id="brand-offer-modal-title"
              className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]"
            >
              {existingOffer ? 'Edit Active Brand Offer' : 'Post Brand Offer'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
          {errorMsg && (
            <p
              role="alert"
              className="cf-wrap-anywhere rounded-lg border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B]"
            >
              {errorMsg}
            </p>
          )}

          <div>
            <label
              htmlFor="bo-brand-name"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
            >
              Brand / Company Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="bo-brand-name"
              type="text"
              aria-invalid={Boolean(errorMsg && brandName.trim().length < 2)}
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value)
                setErrorMsg(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bo-category"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
              >
                Brand Category <span className="text-[#991B1B]">*</span>
              </label>
              <select
                id="bo-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {BRAND_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bo-contribution-type"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
              >
                Contribution Type <span className="text-[#991B1B]">*</span>
              </label>
              <select
                id="bo-contribution-type"
                value={contributionType}
                onChange={(e) => setContributionType(e.target.value)}
                className={inputClass}
              >
                {CONTRIBUTION_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="bo-budget"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
            >
              Estimated Contribution / Budget{' '}
              <span className="text-[#991B1B]">*</span>
            </label>
            <select
              id="bo-budget"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className={inputClass}
            >
              {BUDGET_RANGES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-1.5 block text-xs font-semibold text-[#0A0A0A]">
              Target Cities <span className="text-[#991B1B]">*</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {TARGET_CITY_OPTIONS.map((city) => {
                const active = targetCities.includes(city)
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => toggleCity(city)}
                    className={cn(
                      'shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)]'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A]',
                    )}
                  >
                    {city}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="bo-contribution-details"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
            >
              What We Contribute &amp; Perks{' '}
              <span className="text-[#991B1B]">*</span>
            </label>
            <textarea
              id="bo-contribution-details"
              rows={2}
              value={contributionDetails}
              onChange={(e) => {
                setContributionDetails(e.target.value)
                setErrorMsg(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="bo-deliverables"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A]"
            >
              Deliverables Expected from Club{' '}
              <span className="text-[#991B1B]">*</span>
            </label>
            <textarea
              id="bo-deliverables"
              rows={2}
              aria-invalid={Boolean(errorMsg && deliverables.trim().length < 5)}
              value={deliverables}
              onChange={(e) => {
                setDeliverables(e.target.value)
                setErrorMsg(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 text-xs text-[#404040]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Upfront Commitment &amp; Fee Disclosure
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span>Committed Budget ({contributionType})</span>
              <span className="cf-tabular-code font-sf-rounded font-bold text-[#0A0A0A]">
                {budgetRange}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span>Clubfolio Platform Fee</span>
              <span className="cf-tabular-code font-sf-rounded font-bold text-[#15803D]">
                ₹0 (Direct Brand–Club Settlement)
              </span>
            </div>
          </div>

          <label
            htmlFor="bo-eligibility"
            className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3 text-xs text-[#404040]"
          >
            <input
              id="bo-eligibility"
              type="checkbox"
              checked={eligibilityConfirmed}
              aria-invalid={Boolean(errorMsg && !eligibilityConfirmed)}
              onChange={(e) => {
                setEligibilityConfirmed(e.target.checked)
                setErrorMsg(null)
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8]"
            />
            <span>
              Action required before submission: I confirm I am at least{' '}
              <strong>18 years old</strong> and an authorized representative of this
              brand. <span className="text-[#991B1B]">*</span>
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E5E5] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] hover:text-[#0A0A0A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Saving...'
                  : existingOffer
                    ? 'Save Offer Changes'
                    : 'Publish Brand Offer'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
