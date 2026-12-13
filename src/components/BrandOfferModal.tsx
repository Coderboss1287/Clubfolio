import { ArrowRight, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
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
    'w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-sf-text text-sm text-[#000000] focus:border-[#0047FF] focus:outline-none'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-offer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-[#000000]">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#0047FF]">
              Brand Sponsorship Offer
            </p>
            <h2
              id="brand-offer-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#000000]"
            >
              {existingOffer ? 'Edit Active Brand Offer' : 'Post Brand Offer'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:border-[#000000] hover:text-[#000000]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
          {errorMsg && (
            <p className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#DC2626]">
              {errorMsg}
            </p>
          )}

          <div>
            <label
              htmlFor="bo-brand-name"
              className="mb-1 block text-xs font-semibold text-[#000000]"
            >
              Brand / Company Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="bo-brand-name"
              type="text"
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
                className="mb-1 block text-xs font-semibold text-[#000000]"
              >
                Brand Category <span className="text-[#DC2626]">*</span>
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
                className="mb-1 block text-xs font-semibold text-[#000000]"
              >
                Contribution Type <span className="text-[#DC2626]">*</span>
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
              className="mb-1 block text-xs font-semibold text-[#000000]"
            >
              Estimated Contribution / Budget{' '}
              <span className="text-[#DC2626]">*</span>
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
            <p className="mb-1.5 block text-xs font-semibold text-[#000000]">
              Target Cities <span className="text-[#DC2626]">*</span>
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
                      'cursor-pointer rounded-full border px-3 py-1.5 font-sf-rounded text-xs font-semibold transition-colors',
                      active
                        ? 'border-[#0047FF] bg-[#0047FF] text-[#FFFFFF]'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:border-[#0047FF] hover:text-[#000000]',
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
              className="mb-1 block text-xs font-semibold text-[#000000]"
            >
              What We Contribute &amp; Perks{' '}
              <span className="text-[#DC2626]">*</span>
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
              className="mb-1 block text-xs font-semibold text-[#000000]"
            >
              Deliverables Expected from Club{' '}
              <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="bo-deliverables"
              rows={2}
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

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#475569] hover:text-[#000000]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Saving...'
                  : existingOffer
                    ? 'Save Offer Changes'
                    : 'Publish Brand Offer'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
