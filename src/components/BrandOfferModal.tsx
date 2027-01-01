import { ArrowRight, Check, ImagePlus, X } from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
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
import { formatMiddleTruncate } from '../utils/formatMiddleTruncate'
import {
  formatContributionTypes,
  parseContributionTypes,
  type BrandContributionType,
} from '../lib/contributionTypes'
import { POLICY_VERSION } from '../lib/policyVersion'
import { useToast } from './ui/toastContext'

const MAX_LOGO_FILE_BYTES = 5 * 1024 * 1024
const MAX_LOGO_DIMENSION = 256
const MAX_LOGO_DATA_URL_LENGTH = 160000
const ACCEPTED_LOGO_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
])

function compressBrandLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ACCEPTED_LOGO_MIME_TYPES.has(file.type)) {
      reject(new Error('Upload a PNG, JPEG, or WebP logo image.'))
      return
    }
    if (file.size > MAX_LOGO_FILE_BYTES) {
      reject(new Error('Logo image must be 5 MB or smaller.'))
      return
    }

    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const srcW = image.naturalWidth || 1
        const srcH = image.naturalHeight || 1
        const scale = Math.min(MAX_LOGO_DIMENSION / srcW, MAX_LOGO_DIMENSION / srcH, 1)
        const drawW = Math.max(1, Math.round(srcW * scale))
        const drawH = Math.max(1, Math.round(srcH * scale))

        const canvas = document.createElement('canvas')
        canvas.width = MAX_LOGO_DIMENSION
        canvas.height = MAX_LOGO_DIMENSION
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Unable to process logo image in this browser.'))
          return
        }

        ctx.clearRect(0, 0, MAX_LOGO_DIMENSION, MAX_LOGO_DIMENSION)
        const dx = Math.round((MAX_LOGO_DIMENSION - drawW) / 2)
        const dy = Math.round((MAX_LOGO_DIMENSION - drawH) / 2)
        ctx.drawImage(image, dx, dy, drawW, drawH)

        let dataUrl = canvas.toDataURL('image/webp', 0.86)
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/png')
        }
        if (dataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
          dataUrl = canvas.toDataURL('image/webp', 0.68)
        }
        if (dataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.78)
        }
        if (dataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
          reject(new Error('Compressed logo exceeds size limit. Please choose a simpler image.'))
          return
        }
        resolve(dataUrl)
      } catch {
        reject(new Error('Failed to process selected logo image.'))
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read the selected image file.'))
    }
    image.src = objectUrl
  })
}

const MAX_BRAND_URL_LENGTH = 300

function validateOptionalHttpsUrl(
  raw: string,
  opts: { label: string; instagramOnly?: boolean },
): { ok: true; value: string | null } | { ok: false; error: string } {
  const trimmed = raw.trim()
  if (!trimmed) return { ok: true, value: null }
  if (trimmed.length > MAX_BRAND_URL_LENGTH) {
    return {
      ok: false,
      error: `${opts.label} must be ${MAX_BRAND_URL_LENGTH} characters or fewer.`,
    }
  }
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return {
      ok: false,
      error: `Enter a valid https:// URL for ${opts.label}.`,
    }
  }
  if (parsed.protocol !== 'https:') {
    return {
      ok: false,
      error: `${opts.label} must start with https://.`,
    }
  }
  if (opts.instagramOnly) {
    const host = parsed.hostname.toLowerCase()
    if (host !== 'instagram.com' && host !== 'www.instagram.com') {
      return {
        ok: false,
        error: 'Instagram Page Link must use instagram.com.',
      }
    }
  }
  return { ok: true, value: trimmed }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateContactPhoneInput(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > 20) return false
  const stripped = trimmed.replace(/[\s()-]/g, '')
  return /^\+?[0-9]{10,15}$/.test(stripped)
}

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
  const logoInputRef = useRef<HTMLInputElement>(null)

  const [brandName, setBrandName] = useState(
    () => existingOffer?.brandName || brandSession?.companyName || '',
  )
  const [founder, setFounder] = useState(
    () => existingOffer?.founder || '',
  )
  const [logoUrl, setLogoUrl] = useState<string>(
    () => existingOffer?.logoUrl || '',
  )
  const [logoFileName, setLogoFileName] = useState<string>(() =>
    existingOffer?.logoUrl ? 'Current brand logo' : '',
  )
  const [logoProcessing, setLogoProcessing] = useState(false)
  const [websiteUrl, setWebsiteUrl] = useState<string>(
    () => existingOffer?.websiteUrl || '',
  )
  const [instagramUrl, setInstagramUrl] = useState<string>(
    () => existingOffer?.instagramUrl || '',
  )
  const [contactPhone, setContactPhone] = useState<string>(
    () => existingOffer?.contactPhone || '',
  )
  const [contactEmail, setContactEmail] = useState<string>(
    () => existingOffer?.contactEmail || '',
  )
  const [category, setCategory] = useState<string>(
    () => existingOffer?.category || BRAND_CATEGORIES[0],
  )
  const existingParsedTypes = useMemo(
    () => parseContributionTypes(existingOffer?.contributionType),
    [existingOffer?.contributionType],
  )
  const [contributionTypes, setContributionTypes] = useState<
    BrandContributionType[]
  >(() =>
    existingOffer ? existingParsedTypes.canonical : [CONTRIBUTION_TYPES[0]],
  )
  const unmappedLegacyContributionTypes = existingOffer
    ? existingParsedTypes.unknown
    : []
  const formattedContributionTypePreview =
    formatContributionTypes(contributionTypes)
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

  const clearLogoState = () => {
    setLogoUrl('')
    setLogoFileName('')
    if (logoInputRef.current) {
      logoInputRef.current.value = ''
    }
  }

  const resetOptionalBrandFields = () => {
    clearLogoState()
    setFounder('')
    setWebsiteUrl('')
    setInstagramUrl('')
    setContactPhone('')
    setContactEmail('')
  }

  const handleModalClose = () => {
    resetOptionalBrandFields()
    onClose()
  }

  useDialogFocusTrap(true, handleModalClose, dialogRef)

  const handleLogoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setErrorMsg(null)
    setLogoProcessing(true)
    try {
      const compressed = await compressBrandLogoFile(file)
      setLogoUrl(compressed)
      setLogoFileName(file.name)
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to process brand logo.',
      )
      if (logoInputRef.current) {
        logoInputRef.current.value = ''
      }
    } finally {
      setLogoProcessing(false)
    }
  }

  const toggleContributionType = (value: BrandContributionType) => {
    setErrorMsg(null)
    setContributionTypes((prev) => {
      const nextSet = new Set(prev)
      if (nextSet.has(value)) {
        nextSet.delete(value)
      } else {
        nextSet.add(value)
      }
      return CONTRIBUTION_TYPES.filter((item) => nextSet.has(item))
    })
  }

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
    const websiteCheck = validateOptionalHttpsUrl(websiteUrl, {
      label: 'Website Link',
    })
    if (!websiteCheck.ok) {
      setErrorMsg(websiteCheck.error)
      return
    }
    const instagramCheck = validateOptionalHttpsUrl(instagramUrl, {
      label: 'Instagram Page Link',
      instagramOnly: true,
    })
    if (!instagramCheck.ok) {
      setErrorMsg(instagramCheck.error)
      return
    }
    const trimmedPhone = contactPhone.trim()
    if (!validateContactPhoneInput(trimmedPhone)) {
      setErrorMsg('Enter a valid contact phone number (10 to 15 digits).')
      return
    }
    const trimmedEmail = contactEmail.trim()
    if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_RE.test(trimmedEmail)) {
      setErrorMsg('Enter a valid contact email address.')
      return
    }
    if (contributionTypes.length === 0) {
      setErrorMsg('Please select at least 1 contribution type.')
      return
    }
    const formattedContributionType =
      formatContributionTypes(contributionTypes)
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
      founder: founder.trim() || null,
      logoUrl: logoUrl || undefined,
      websiteUrl: websiteCheck.value,
      instagramUrl: instagramCheck.value,
      contactPhone: trimmedPhone,
      contactEmail: trimmedEmail,
      category,
      contributionType: formattedContributionType,
      budgetRange,
      targetCities,
      contributionDetails: contributionDetails.trim(),
      deliverables: deliverables.trim(),
      eligibilityConfirmed: true,
      policyVersion: POLICY_VERSION,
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
    resetOptionalBrandFields()
    onClose()
  }

  const inputClass =
    'w-full min-h-[44px] rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-base text-[#0A0A0A] transition-colors focus:border-[#1D4ED8] focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#3B82F6] sm:text-sm'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 dark:bg-black/70 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleModalClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="brand-offer-modal-title"
        tabIndex={-1}
        className="isolate flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] shadow-xl transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#141B26] dark:text-[#F8FAFC] md:max-w-xl lg:max-w-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E5E5E5] px-4 py-3.5 dark:border-white/[0.08] sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#3B82F6]">
              Brand Sponsorship Offer
            </p>
            <h2
              id="brand-offer-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-2xl"
            >
              {existingOffer ? 'Edit Active Brand Offer' : 'Post Brand Offer'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleModalClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/10 dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 space-y-3.5 overflow-y-auto px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
          {errorMsg && (
            <p
              role="alert"
              className="cf-wrap-anywhere rounded-lg border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B] dark:border-[#F87171]/40 dark:bg-[#7F1D1D]/25 dark:text-[#FCA5A5]"
            >
              {errorMsg}
            </p>
          )}

          <div>
            <label
              htmlFor="bo-brand-name"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Brand / Company Name <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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

          <div>
            <label
              htmlFor="bo-founder"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Founder Name(s){' '}
              <span className="font-normal text-[#525252] dark:text-[#64748B]">(Optional)</span>
            </label>
            <input
              id="bo-founder"
              type="text"
              value={founder}
              maxLength={140}
              onChange={(e) => {
                setFounder(e.target.value)
                setErrorMsg(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="bo-brand-logo"
              className="mb-1.5 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Brand Logo{' '}
              <span className="font-normal text-[#525252] dark:text-[#64748B]">(Optional)</span>
            </label>
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 dark:border-white/[0.08] dark:bg-[#0D121B]">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/15">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={`${brandName.trim() || 'Brand'} logo preview`}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus
                    className="h-5 w-5 text-[#525252]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={logoInputRef}
                    id="bo-brand-logo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleLogoFileChange(e)}
                    className="sr-only"
                  />
                  <label
                    htmlFor="bo-brand-logo"
                    className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:text-[#3B82F6]"
                  >
                    {logoProcessing
                      ? 'Processing...'
                      : logoUrl
                        ? 'Replace Logo'
                        : 'Upload Logo'}
                  </label>

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        clearLogoState()
                        setErrorMsg(null)
                      }}
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 font-sf-rounded text-xs font-semibold text-[#991B1B] transition-colors hover:border-[#991B1B] dark:border-white/10 dark:bg-[#141B26] dark:text-[#FCA5A5] dark:hover:border-[#F87171]/60"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <p className="mt-1.5 truncate font-sf-text text-xs text-[#525252] dark:text-[#94A3B8]">
                  {logoFileName
                    ? formatMiddleTruncate(logoFileName, 26)
                    : 'PNG, JPEG, or WebP up to 5 MB'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bo-website-url"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
              >
                Website Link{' '}
                <span className="font-normal text-[#525252] dark:text-[#64748B]">(Optional)</span>
              </label>
              <input
                id="bo-website-url"
                type="url"
                value={websiteUrl}
                onChange={(e) => {
                  setWebsiteUrl(e.target.value)
                  setErrorMsg(null)
                }}
                placeholder="https://yourbrand.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="bo-instagram-url"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
              >
                Instagram Page Link{' '}
                <span className="font-normal text-[#525252] dark:text-[#64748B]">(Optional)</span>
              </label>
              <input
                id="bo-instagram-url"
                type="url"
                value={instagramUrl}
                onChange={(e) => {
                  setInstagramUrl(e.target.value)
                  setErrorMsg(null)
                }}
                placeholder="https://instagram.com/yourbrand"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bo-contact-phone"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
              >
                Contact Phone Number <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
              </label>
              <input
                id="bo-contact-phone"
                type="tel"
                required
                aria-invalid={Boolean(
                  errorMsg && !validateContactPhoneInput(contactPhone),
                )}
                value={contactPhone}
                onChange={(e) => {
                  setContactPhone(e.target.value)
                  setErrorMsg(null)
                }}
                placeholder="e.g., +91 98765 43210"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="bo-contact-email"
                className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
              >
                Contact Email <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
              </label>
              <input
                id="bo-contact-email"
                type="email"
                required
                aria-invalid={Boolean(
                  errorMsg && !EMAIL_RE.test(contactEmail.trim()),
                )}
                value={contactEmail}
                onChange={(e) => {
                  setContactEmail(e.target.value)
                  setErrorMsg(null)
                }}
                placeholder="e.g., partnerships@yourbrand.com"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bo-category"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Brand Category <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
            <span
              id="bo-contribution-type-label"
              className="mb-1.5 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Contribution Types{' '}
              <span className="font-normal text-[#525252] dark:text-[#64748B]">(Select 1 or more)</span>{' '}
              <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
            </span>
            <div
              role="group"
              aria-labelledby="bo-contribution-type-label"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {CONTRIBUTION_TYPES.map((item) => {
                const selected = contributionTypes.includes(item)
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleContributionType(item)}
                    className={cn(
                      'flex min-h-[42px] w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left font-sf-rounded text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#141B26]',
                      selected
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] hover:border-[#1D4ED8]/50 dark:border-white/10 dark:bg-[#0B0F17] dark:text-[#E2E8F0] dark:hover:border-[#3B82F6]/50',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                        selected
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] dark:border-[#3B82F6] dark:bg-[#2563EB]'
                          : 'border-[#D4D4D4] bg-[#FFFFFF] dark:border-white/20 dark:bg-[#141B26]',
                      )}
                    >
                      {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 leading-snug">{item}</span>
                  </button>
                )
              })}
            </div>
            {contributionTypes.length >= 2 && (
              <p className="cf-wrap-anywhere mt-2 rounded-lg border border-[#DBEAFE] bg-[#EFF6FF]/60 px-3 py-1.5 font-sf-text text-xs text-[#1E3A8A] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/10 dark:text-[#93C5FD]">
                <span className="font-semibold">Listing label:</span>{' '}
                {formattedContributionTypePreview}
              </p>
            )}
            {unmappedLegacyContributionTypes.length > 0 && (
              <p className="cf-wrap-anywhere mt-1.5 text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
                Legacy label{' '}
                {unmappedLegacyContributionTypes.map((label) => `"${label}"`).join(', ')}{' '}
                is not in the updated 6 types — please select 1 or more options above before saving.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bo-budget"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              Estimated Contribution / Budget{' '}
              <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
            <p className="mb-1.5 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
              Target Cities <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:border-[#3B82F6] dark:bg-[#2563EB]'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#1D4ED8] hover:text-[#0A0A0A] dark:border-white/10 dark:bg-[#0B0F17] dark:text-[#94A3B8] dark:hover:border-[#3B82F6] dark:hover:text-[#F8FAFC]',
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
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              What will your brand offer?{' '}
              <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
            </label>
            <textarea
              id="bo-contribution-details"
              rows={2}
              value={contributionDetails}
              onChange={(e) => {
                setContributionDetails(e.target.value)
                setErrorMsg(null)
              }}
              placeholder="e.g., Campus food stall, free meal vouchers, goodies, or cash sponsorship"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="bo-deliverables"
              className="mb-1 block text-xs font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]"
            >
              What do you need from the college club?{' '}
              <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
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
              placeholder="e.g., Stall space at fest, power connection, logo on posters, or Instagram stories"
              className={inputClass}
              required
            />
          </div>

          <label
            htmlFor="bo-eligibility"
            className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3 text-xs text-[#404040] dark:border-white/10 dark:bg-[#0D121B] dark:text-[#94A3B8]"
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
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8] dark:accent-[#3B82F6]"
            />
            <span>
              Action required before submission: I confirm I am at least{' '}
              <strong className="dark:text-[#F8FAFC]">18 years old</strong>, an authorized representative of this
              brand, and agree to the{' '}
              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-[#1D4ED8] underline dark:text-[#60A5FA]"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-[#1D4ED8] underline dark:text-[#60A5FA]"
              >
                Privacy Policy
              </Link>
              . <span className="text-[#991B1B] dark:text-[#F87171]">*</span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08] min-[375px]:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleModalClose}
              className="min-h-[44px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] dark:border-white/10 dark:bg-[#0D121B] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC] min-[375px]:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] min-[375px]:w-auto"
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
