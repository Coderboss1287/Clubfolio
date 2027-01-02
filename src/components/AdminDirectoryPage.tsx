import {
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  LogOut,
  RefreshCw,
  SearchX,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { COLLEGE_CITIES, type CollegeCity } from '../data/colleges'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { cn } from '../lib/cn'
import {
  fetchWithTimeout,
  READ_TIMEOUT_MS,
  WRITE_TIMEOUT_MS,
} from '../lib/fetchWithTimeout'
import { toSafeExternalUrl } from '../lib/url'
import { formatMiddleTruncate } from '../utils/formatMiddleTruncate'
import { ClubfolioLogo } from './ClubfolioLogo'
import { EmptyState } from './EmptyState'
import { AdminDirectorySkeleton } from './Skeletons'
import { useToast } from './ui/toastContext'

interface AdminTier {
  tierName?: string
  amountInr?: number
  deliverables?: string
}

interface AdminClubRecord {
  id: string
  collegeId: string
  collegeName: string
  city: string
  clubName: string
  domainTag: string
  ownerEmail?: string
  headName: string
  headEmail: string
  headPhone: string
  eventTitle: string
  eventDates: string
  description?: string
  expectedFootfall: number
  targetAudience?: string
  deliverables?: string
  sponsorshipTiers: AdminTier[]
  pastSponsors: string
  brochureUrl: string
  createdAt: string
}

interface AdminBrandRecord {
  email: string
  name: string
  companyName: string
  roleTitle: string
  brandLink: string
  accountType: string
  createdAt: string | number
}

interface AdminBrandOfferRecord {
  id: string
  ownerEmail: string
  brandName: string
  logoUrl?: string
  contactPhone?: string
  contactEmail?: string
  brandCategory: string
  contributionType: string
  budgetRange: string
  targetCities: string[]
  offerSummary: string
  deliverablesRequired: string
  updatedAt: string | number
  createdAt: string | number
}

interface AdminClubPitchRecord {
  id: string
  offerId: string
  brandName: string
  clubId: string
  clubName: string
  collegeId: string
  collegeName: string
  leadEmail: string
  pitchMessage: string
  proposedDeliverables: string
  createdAt: string | number
}

interface AdminInquiryRecord {
  id: string
  clubId: string
  clubName: string
  collegeName: string
  brandContactName: string
  brandName: string
  brandEmail: string
  brandWebsite: string
  brandPhone: string
  industry: string
  collaborationFormat: string
  budgetRange: string
  proposalNote: string
  createdAt: string | number
}

interface AdminDirectoryResponse {
  adminEmail: string
  clubs: AdminClubRecord[]
  brands: AdminBrandRecord[]
  brandOffers: AdminBrandOfferRecord[]
  clubPitches: AdminClubPitchRecord[]
  inquiries: AdminInquiryRecord[]
}

interface AdminReviewRecord {
  id: string
  reviewerName: string
  reviewerRole: 'club' | 'brand'
  organization: string
  rating: number
  reviewText: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: number
  reviewedAt: number | null
}

type AdminTab =
  | 'clubs'
  | 'brands'
  | 'offers'
  | 'pitches'
  | 'inquiries'
  | 'reviews'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  )
}

function csvCell(value: unknown): string {
  const str = String(value ?? '')
  return `"${str.replace(/"/g, '""')}"`
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((row) => row.map(csvCell).join(',')),
  ]
  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function formatDateValue(value: string | number): string {
  if (!value) return ''
  const date =
    typeof value === 'number'
      ? new Date(value)
      : /^\d+$/.test(value)
        ? new Date(Number(value))
        : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function AdminDeleteButton({
  isDeleting,
  disabled,
  compact = false,
  onClick,
}: {
  isDeleting: boolean
  disabled: boolean
  compact?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#991B1B]/35 bg-[#FFFFFF] font-sf-rounded text-xs font-bold text-[#991B1B] transition-colors hover:border-[#991B1B] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/40 dark:bg-red-950/35 dark:text-red-300 dark:hover:border-red-400 dark:hover:bg-red-950/60',
        compact ? 'min-h-[32px] px-2.5 py-1' : 'min-h-[34px] gap-1.5 px-3 py-1.5',
      )}
    >
      <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
    </button>
  )
}

const OWNER_ADMIN_EMAIL = 'clubfolio01@gmail.com'

function extractPendingTokenFromHash(): string | null {
  if (typeof window === 'undefined') return null
  const rawHash = window.location.hash.replace(/^#/, '')
  if (!rawHash) return null
  const params = new URLSearchParams(rawHash)
  const token = (params.get('pending_token') ?? '').trim()
  return token || null
}

export function AdminDirectoryPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const deniedFlag = searchParams.get('denied') === '1'
  const oauthError = searchParams.get('error')
  const isUnauthorizedError = deniedFlag || oauthError === 'unauthorized'

  // Strict memory-only tokens: reload, new tab, or revisit always restarts at Stage 1.
  const [pendingToken, setPendingToken] = useState<string | null>(
    extractPendingTokenFromHash,
  )
  const [adminToken, setAdminToken] = useState<string | null>(null)
  const [challengeAnswer, setChallengeAnswer] = useState('')
  const [showAnswer, setShowAnswer] = useState(false)
  const [verifyingChallenge, setVerifyingChallenge] = useState(false)
  const [challengeError, setChallengeError] = useState<string | null>(null)
  const [status, setStatus] = useState<
    'loading' | 'unauthorized' | 'challenge' | 'error' | 'ready'
  >(() => (extractPendingTokenFromHash() ? 'challenge' : 'unauthorized'))
  const [directory, setDirectory] = useState<AdminDirectoryResponse | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<AdminTab>('clubs')
  const [searchQuery, setSearchQuery] = useState('')
  const [cityFilter, setCityFilter] = useState<'all' | CollegeCity>('all')
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([])
  const [reviewsError, setReviewsError] = useState<string | null>(null)
  const [moderatingReviewId, setModeratingReviewId] = useState<string | null>(null)

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', '/admin')
    }
  }, [])

  useDocumentMeta({
    title: 'Admin Directory | Clubfolio',
    description:
      'Private owner directory for reviewing registered college clubs, brand signups, and inquiries.',
    themeColor: '#FFFFFF',
  })

  const fetchDirectory = useCallback(async (tokenOverride?: string | null): Promise<{
    nextStatus: 'unauthorized' | 'error' | 'ready'
    nextData: AdminDirectoryResponse | null
    nextError: string | null
  }> => {
    const activeToken = tokenOverride ?? adminToken
    if (!activeToken) {
      return { nextStatus: 'unauthorized', nextData: null, nextError: null }
    }

    try {
      const res = await fetchWithTimeout(
        '/api/admin/directory',
        {
          method: 'GET',
          cache: 'no-store',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${activeToken}`,
          },
        },
        READ_TIMEOUT_MS,
      )
      if (res.status === 403 || res.status === 401) {
        return { nextStatus: 'unauthorized', nextData: null, nextError: null }
      }
      const contentType = res.headers.get('content-type') ?? ''
      if (!res.ok || !contentType.includes('application/json')) {
        let errorMessage = `Unable to load admin directory from Worker API (HTTP ${res.status}).`
        if (contentType.includes('application/json')) {
          try {
            const errJson = (await res.json()) as { error?: string }
            if (errJson?.error) errorMessage = errJson.error
          } catch {
            // Keep default HTTP message
          }
        }
        return {
          nextStatus: 'error',
          nextData: null,
          nextError: errorMessage,
        }
      }
      const data = (await res.json()) as AdminDirectoryResponse
      const resolvedAdminEmail = (data.adminEmail ?? '').trim().toLowerCase()
      if (resolvedAdminEmail !== OWNER_ADMIN_EMAIL) {
        return {
          nextStatus: 'unauthorized',
          nextData: null,
          nextError: 'Access Denied — Unauthorized account.',
        }
      }
      return {
        nextStatus: 'ready',
        nextData: {
          adminEmail: OWNER_ADMIN_EMAIL,
          clubs: Array.isArray(data.clubs) ? data.clubs : [],
          brands: Array.isArray(data.brands) ? data.brands : [],
          brandOffers: Array.isArray(data.brandOffers) ? data.brandOffers : [],
          clubPitches: Array.isArray(data.clubPitches) ? data.clubPitches : [],
          inquiries: Array.isArray(data.inquiries) ? data.inquiries : [],
        },
        nextError: null,
      }
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'RequestTimeoutError'
      return {
        nextStatus: 'error',
        nextData: null,
        nextError: isTimeout
          ? 'Request timed out loading the admin directory. Please retry.'
          : 'Could not reach the admin directory. Check your connection and retry.',
      }
    }
  }, [adminToken])

  const fetchReviews = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride ?? adminToken
    if (!token) return
    try {
      const res = await fetchWithTimeout(
        '/api/admin/reviews',
        {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
        READ_TIMEOUT_MS,
      )
      if (!res.ok) {
        setReviewsError('Could not load user reviews.')
        return
      }
      const payload = (await res.json()) as { reviews?: AdminReviewRecord[] }
      setReviews(Array.isArray(payload.reviews) ? payload.reviews : [])
      setReviewsError(null)
    } catch {
      setReviewsError('Could not reach the server to load user reviews.')
    }
  }, [adminToken])

  const loadDirectory = useCallback(async () => {
    if (!adminToken) {
      setDirectory(null)
      setStatus(pendingToken ? 'challenge' : 'unauthorized')
      return
    }
    setStatus('loading')
    setFetchError(null)
    const outcome = await fetchDirectory(adminToken)
    if (outcome.nextStatus === 'unauthorized') {
      setAdminToken(null)
      setPendingToken(null)
    }
    setDirectory(outcome.nextData)
    setFetchError(outcome.nextError)
    setStatus(outcome.nextStatus)
    if (outcome.nextStatus === 'ready') {
      void fetchReviews(adminToken)
    }
  }, [adminToken, fetchDirectory, fetchReviews, pendingToken])

  useEffect(() => {
    if (!adminToken) return
    let active = true
    void fetchDirectory(adminToken).then((outcome) => {
      if (!active) return
      if (outcome.nextStatus === 'unauthorized') {
        setAdminToken(null)
        setPendingToken(null)
      }
      setDirectory(outcome.nextData)
      setFetchError(outcome.nextError)
      setStatus(outcome.nextStatus)
      if (outcome.nextStatus === 'ready') {
        void fetchReviews(adminToken)
      }
    })
    return () => {
      active = false
    }
  }, [adminToken, fetchDirectory, fetchReviews])

  const enrichedClubs = useMemo(() => {
    const raw = directory?.clubs ?? []
    return raw.map((club) => ({
      ...club,
      collegeName: club.collegeName || club.collegeId,
      city: club.city || '',
    }))
  }, [directory])

  const filteredClubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enrichedClubs.filter((club) => {
      if (cityFilter !== 'all' && club.city !== cityFilter) return false
      if (!q) return true
      return [
        club.clubName,
        club.collegeName,
        club.city,
        club.domainTag,
        club.headName,
        club.headEmail,
        club.headPhone,
        club.eventTitle,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [enrichedClubs, cityFilter, searchQuery])

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const raw = directory?.brands ?? []
    if (!q) return raw
    return raw.filter((brand) =>
      [
        brand.companyName,
        brand.name,
        brand.email,
        brand.roleTitle,
        brand.accountType,
        brand.brandLink,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [directory, searchQuery])

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const raw = directory?.inquiries ?? []
    if (!q) return raw
    return raw.filter((item) =>
      [
        item.brandName,
        item.brandContactName,
        item.brandEmail,
        item.brandPhone,
        item.brandWebsite,
        item.clubName,
        item.collegeName,
        item.industry,
        item.collaborationFormat,
        item.budgetRange,
        item.proposalNote,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [directory, searchQuery])

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const raw = directory?.brandOffers ?? []
    if (!q) return raw
    return raw.filter((offer) =>
      [
        offer.brandName,
        offer.brandCategory,
        offer.contributionType,
        offer.budgetRange,
        offer.ownerEmail,
        offer.offerSummary,
        offer.deliverablesRequired,
        ...(Array.isArray(offer.targetCities) ? offer.targetCities : []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [directory, searchQuery])

  const filteredPitches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const raw = directory?.clubPitches ?? []
    if (!q) return raw
    return raw.filter((pitch) =>
      [
        pitch.brandName,
        pitch.clubName,
        pitch.collegeName,
        pitch.leadEmail,
        pitch.pitchMessage,
        pitch.proposedDeliverables,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [directory, searchQuery])

  const activeCampusCount = useMemo(
    () => new Set(enrichedClubs.map((c) => c.collegeId).filter(Boolean)).size,
    [enrichedClubs],
  )

  const handleAdminSignIn = () => {
    window.location.assign('/api/auth/oauth/google/start?role=admin')
  }

  const handleModerateReview = async (
    id: string,
    nextStatus: 'approved' | 'rejected',
  ) => {
    if (!adminToken || moderatingReviewId) return
    setModeratingReviewId(id)
    setReviewsError(null)
    try {
      const res = await fetchWithTimeout(
        `/api/admin/reviews/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        },
        WRITE_TIMEOUT_MS,
      )
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setReviewsError(data.error || 'Could not update review status.')
        return
      }
      setReviews((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, reviewedAt: Date.now() }
            : item,
        ),
      )
      showToast({
        title: nextStatus === 'approved' ? 'Review approved' : 'Review rejected',
      })
    } catch {
      setReviewsError('Could not reach the server to update review status.')
    } finally {
      setModeratingReviewId(null)
    }
  }

  const handleDeleteReview = async (id: string, reviewerName: string) => {
    if (!adminToken || moderatingReviewId) return
    if (!window.confirm(`Delete review from "${reviewerName}" permanently?`)) {
      return
    }
    setModeratingReviewId(id)
    setReviewsError(null)
    try {
      const res = await fetchWithTimeout(
        `/api/admin/reviews/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
        },
        WRITE_TIMEOUT_MS,
      )
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setReviewsError(data.error || 'Could not delete review.')
        return
      }
      setReviews((prev) => prev.filter((item) => item.id !== id))
      showToast({ title: 'Review deleted' })
    } catch {
      setReviewsError('Could not reach the server to delete review.')
    } finally {
      setModeratingReviewId(null)
    }
  }

  const handleAdminSignOut = () => {
    setPendingToken(null)
    setAdminToken(null)
    setChallengeAnswer('')
    setChallengeError(null)
    setShowAnswer(false)
    setDirectory(null)
    setReviews([])
    setReviewsError(null)
    setFetchError(null)
    setDeleteError(null)
    setStatus('unauthorized')
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true })
    }
  }

  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pendingToken || verifyingChallenge) return

    setVerifyingChallenge(true)
    setChallengeError(null)

    try {
      const res = await fetchWithTimeout(
        '/api/admin/verify-challenge',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${pendingToken}`,
          },
          body: JSON.stringify({ answer: challengeAnswer }),
        },
        WRITE_TIMEOUT_MS,
      )

      const contentType = res.headers.get('content-type') ?? ''
      const payload = contentType.includes('application/json')
        ? ((await res.json()) as { adminToken?: string; error?: string })
        : {}

      if (!res.ok || !payload.adminToken) {
        const message = payload.error || 'Incorrect answer.'
        if (
          res.status === 401 &&
          message.toLowerCase().includes('session expired')
        ) {
          setPendingToken(null)
          setAdminToken(null)
          setChallengeAnswer('')
          setStatus('unauthorized')
          setFetchError(message)
          return
        }
        setChallengeError(message)
        return
      }

      setAdminToken(payload.adminToken)
      setPendingToken(null)
      setChallengeAnswer('')
      setShowAnswer(false)
      setStatus('loading')
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'RequestTimeoutError'
      setChallengeError(
        isTimeout
          ? 'Verification timed out. Please try again.'
          : 'Could not reach the server to verify your answer. Please try again.',
      )
    } finally {
      setVerifyingChallenge(false)
    }
  }

  const handleDeleteRecord = async (
    collection: AdminTab,
    id: string,
    label: string,
  ) => {
    if (!id || deletingKey || !adminToken) return
    const confirmed = window.confirm(
      `Delete "${label}" permanently from D1? This cannot be undone.`,
    )
    if (!confirmed) return

    const key = `${collection}:${id}`
    setDeletingKey(key)
    setDeleteError(null)

    try {
      const res = await fetchWithTimeout(
        `/api/admin/directory/${collection}/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
        },
        WRITE_TIMEOUT_MS,
      )

      if (res.status === 401 || res.status === 403) {
        let message = 'Admin session expired. Please sign in again.'
        try {
          const payload = (await res.json()) as { error?: string }
          if (payload?.error) message = payload.error
        } catch {
          // Keep default error
        }
        setAdminToken(null)
        setPendingToken(null)
        setDirectory(null)
        setStatus('unauthorized')
        setFetchError(message)
        return
      }

      const contentType = res.headers.get('content-type') ?? ''
      if (!res.ok) {
        let message = `Delete failed (HTTP ${res.status}).`
        if (contentType.includes('application/json')) {
          try {
            const payload = (await res.json()) as { error?: string }
            if (payload?.error) message = payload.error
          } catch {
            // Keep default HTTP message
          }
        }
        setDeleteError(message)
        return
      }

      setDirectory((prev) => {
        if (!prev) return prev
        if (collection === 'clubs') {
          return { ...prev, clubs: prev.clubs.filter((item) => item.id !== id) }
        }
        if (collection === 'brands') {
          return {
            ...prev,
            brands: prev.brands.filter(
              (item) => item.email.toLowerCase() !== id.toLowerCase(),
            ),
          }
        }
        if (collection === 'offers') {
          return {
            ...prev,
            brandOffers: prev.brandOffers.filter((item) => item.id !== id),
          }
        }
        if (collection === 'pitches') {
          return {
            ...prev,
            clubPitches: prev.clubPitches.filter((item) => item.id !== id),
          }
        }
        return {
          ...prev,
          inquiries: prev.inquiries.filter((item) => item.id !== id),
        }
      })

      const refreshed = await fetchDirectory()
      if (refreshed.nextStatus === 'ready' && refreshed.nextData) {
        setDirectory(refreshed.nextData)
      }
      showToast({
        title: 'Record deleted',
        description: `"${label}" was removed from D1.`,
      })
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'RequestTimeoutError'
      setDeleteError(
        isTimeout
          ? 'Delete request timed out. Refresh to verify whether the record was removed.'
          : 'Could not reach the server to delete this record. Please try again.',
      )
    } finally {
      setDeletingKey(null)
    }
  }

  const exportClubsCsv = () => {
    downloadCsv(
      'clubfolio-clubs-directory.csv',
      [
        'Club ID',
        'Club Name',
        'College Name',
        'City',
        'Domain Tag',
        'Head Name',
        'Head Email',
        'Head Phone',
        'Flagship Event',
        'Event Dates',
        'Expected Footfall',
        'Sponsorship Tiers',
        'Past Sponsors',
        'Brochure URL',
        'Created At',
      ],
      filteredClubs.map((club) => [
        club.id,
        club.clubName,
        club.collegeName,
        club.city,
        club.domainTag,
        club.headName,
        club.headEmail,
        club.headPhone,
        club.eventTitle,
        club.eventDates,
        club.expectedFootfall,
        club.sponsorshipTiers
          .map(
            (t) =>
              `${t.tierName ?? ''}: ₹${t.amountInr ?? 0} (${t.deliverables ?? ''})`,
          )
          .join(' | '),
        club.pastSponsors,
        club.brochureUrl,
        club.createdAt,
      ]),
    )
  }

  const exportBrandsCsv = () => {
    downloadCsv(
      'clubfolio-brands-directory.csv',
      [
        'Email',
        'Name',
        'Company Name',
        'Role Title',
        'Brand Link',
        'Account Type',
        'Joined At',
      ],
      filteredBrands.map((brand) => [
        brand.email,
        brand.name,
        brand.companyName,
        brand.roleTitle,
        brand.brandLink,
        brand.accountType,
        formatDateValue(brand.createdAt),
      ]),
    )
  }

  const exportInquiriesCsv = () => {
    downloadCsv(
      'clubfolio-inquiries-directory.csv',
      [
        'Inquiry ID',
        'Brand Name',
        'Contact Person',
        'Brand Email',
        'Phone / WhatsApp',
        'Website',
        'Target Club',
        'College Name',
        'Industry',
        'Collaboration Format',
        'Budget Range',
        'Proposal Note',
        'Submitted At',
      ],
      filteredInquiries.map((inq) => [
        inq.id,
        inq.brandName,
        inq.brandContactName,
        inq.brandEmail,
        inq.brandPhone,
        inq.brandWebsite,
        inq.clubName,
        inq.collegeName,
        inq.industry,
        inq.collaborationFormat,
        inq.budgetRange,
        inq.proposalNote,
        formatDateValue(inq.createdAt),
      ]),
    )
  }

  const exportOffersCsv = () => {
    downloadCsv(
      'clubfolio-brand-offers.csv',
      [
        'Offer ID',
        'Brand Name',
        'Category',
        'Contribution Type',
        'Budget / Perks',
        'Target Cities',
        'What Brand Contributes',
        'Deliverables Expected',
        'Owner Email',
        'Updated At',
      ],
      filteredOffers.map((offer) => [
        offer.id,
        offer.brandName,
        offer.brandCategory,
        offer.contributionType,
        offer.budgetRange,
        (offer.targetCities ?? []).join(', '),
        offer.offerSummary,
        offer.deliverablesRequired,
        offer.ownerEmail,
        formatDateValue(offer.updatedAt || offer.createdAt),
      ]),
    )
  }

  const exportPitchesCsv = () => {
    downloadCsv(
      'clubfolio-club-pitches.csv',
      [
        'Pitch ID',
        'Brand Name',
        'Club Name',
        'College Name',
        'Club Lead Email',
        'Pitch Message',
        'Proposed Deliverables',
        'Submitted At',
      ],
      filteredPitches.map((pitch) => [
        pitch.id,
        pitch.brandName,
        pitch.clubName,
        pitch.collegeName,
        pitch.leadEmail,
        pitch.pitchMessage,
        pitch.proposedDeliverables,
        formatDateValue(pitch.createdAt),
      ]),
    )
  }

  if (status === 'loading') {
    return (
      <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
        <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link to="/" aria-label="Clubfolio Home" className="inline-flex shrink-0 items-center">
              <ClubfolioLogo className="h-11 w-auto" decorative />
            </Link>
          </div>
        </header>
        <main>
          <AdminDirectorySkeleton count={5} />
        </main>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
        <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              to="/"
              aria-label="Clubfolio Home"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
            >
              <ClubfolioLogo className="h-8 w-auto sm:h-11" decorative />
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadDirectory()}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] sm:px-4"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <Link
                to="/"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Home</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-lg px-4 py-14 sm:px-6 sm:py-20">
          <div
            role="alert"
            className="isolate rounded-2xl border border-[#991B1B]/40 bg-[#FEF2F2] p-6 dark:border-red-500/40 dark:bg-red-950/35 sm:p-8"
          >
            <div className="flex min-w-0 items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B] dark:text-red-300"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h1 className="font-sf-display text-base font-bold text-[#991B1B] dark:text-red-300">
                  Failed to Load Admin Directory
                </h1>
                <p className="cf-wrap-anywhere mt-1.5 font-sf-text text-sm text-[#991B1B] dark:text-red-200">
                  {fetchError || 'Unexpected error communicating with the Cloudflare Worker API.'}
                </p>
                <button
                  type="button"
                  onClick={() => void loadDirectory()}
                  className="mt-4 inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (pendingToken && !adminToken && status === 'challenge') {
    return (
      <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
        <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              to="/"
              aria-label="Clubfolio Home"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
            >
              <ClubfolioLogo className="h-8 w-auto sm:h-11" decorative />
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAdminSignOut}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#CBD5E1] dark:hover:border-white/30 dark:hover:text-[#F8FAFC] sm:px-4"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
              <Link
                to="/"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
          <form
            onSubmit={(e) => void handleVerifyChallenge(e)}
            className="isolate rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 dark:border-white/[0.1] dark:bg-[#141B26] sm:p-8"
          >
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-[#60A5FA]">
              Step 2 of 2 · Verification
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              Co-Founder Security Check
            </h1>
            <p className="cf-wrap-anywhere mt-2 font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8]">
              Verified as <span className="font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">{OWNER_ADMIN_EMAIL}</span>. Answer the security check to continue.
            </p>

            <div className="mt-6">
              <label
                htmlFor="admin-security-answer"
                className="block font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0A0A0A] dark:text-[#E2E8F0]"
              >
                When was company formed?
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-security-answer"
                  type={showAnswer ? 'text' : 'password'}
                  autoFocus
                  required
                  aria-invalid={Boolean(challengeError)}
                  value={challengeAnswer}
                  onChange={(e) => {
                    setChallengeAnswer(e.target.value)
                    if (challengeError) setChallengeError(null)
                  }}
                  placeholder=""
                  className="min-h-[46px] w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] py-2.5 pl-3.5 pr-11 font-sf-text text-sm text-[#0A0A0A] focus:border-[#1D4ED8] dark:border-white/[0.12] dark:bg-[#0B0F17] dark:text-[#F8FAFC] dark:focus:border-[#3B82F6]"
                />
                <button
                  type="button"
                  onClick={() => setShowAnswer((prev) => !prev)}
                  aria-label={showAnswer ? 'Hide answer' : 'Show answer'}
                  className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#737373] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                >
                  {showAnswer ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {challengeError && (
              <div
                role="alert"
                className="mt-4 flex min-w-0 items-start gap-2 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] px-3.5 py-2.5 text-left text-xs font-medium text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B] dark:text-red-300" aria-hidden="true" />
                <span className="cf-wrap-anywhere min-w-0">{challengeError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={verifyingChallenge || !challengeAnswer.trim()}
              className="mt-6 inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              {verifyingChallenge ? 'Verifying...' : 'Verify & Enter Admin'}
            </button>
          </form>
        </main>
      </div>
    )
  }

  if (status === 'unauthorized' || !directory) {
    return (
      <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
        <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              to="/"
              aria-label="Clubfolio Home"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
            >
              <ClubfolioLogo className="h-8 w-auto sm:h-11" decorative />
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
          <div className="isolate rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 text-center dark:border-white/[0.1] dark:bg-[#141B26] sm:p-8">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-[#60A5FA]">
              Private Owner Console
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
              Admin Sign-In
            </h1>

            {(isUnauthorizedError || oauthError || fetchError) && (
              <div
                role="alert"
                className="mt-5 flex min-w-0 items-start gap-2 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] px-3.5 py-2.5 text-left text-xs font-medium text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B] dark:text-red-300" aria-hidden="true" />
                <span className="cf-wrap-anywhere min-w-0">
                  {isUnauthorizedError
                    ? 'Access Denied — Unauthorized Google account.'
                    : oauthError || fetchError}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleAdminSignIn}
              className="mt-6 inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.14] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#273549]"
            >
              <GoogleIcon />
              <span>Sign in with Google</span>
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo className="h-8 w-auto sm:h-11" decorative />
          </Link>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Signed in as {directory.adminEmail}</span>
            </span>

            <button
              type="button"
              onClick={() => void loadDirectory()}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:min-h-[40px]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleAdminSignOut}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#CBD5E1] dark:hover:border-white/30 dark:hover:text-[#F8FAFC] sm:min-h-[40px]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>

            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:min-h-[40px]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6 dark:border-white/[0.08]">
          <div>
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#60A5FA]">
              Private Owner Console
            </p>
            <h1 className="mt-1.5 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-4xl">
              Admin Directory
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={exportClubsCsv}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Export Clubs CSV</span>
            </button>

            <button
              type="button"
              onClick={exportBrandsCsv}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B]"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Export Brands CSV</span>
            </button>

            <button
              type="button"
              onClick={exportInquiriesCsv}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B]"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Export Inquiries CSV</span>
            </button>

            {filteredOffers.length > 0 && (
              <button
                type="button"
                onClick={exportOffersCsv}
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Export Brand Offers CSV</span>
              </button>
            )}

            {filteredPitches.length > 0 && (
              <button
                type="button"
                onClick={exportPitchesCsv}
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Export Pitches CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Counters */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
              Registered Clubs
            </p>
            <p className="cf-tabular-code mt-1 font-sf-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
              {enrichedClubs.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
              Brand Partners
            </p>
            <p className="cf-tabular-code mt-1 font-sf-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
              {directory.brands.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
              Active Campuses
            </p>
            <p className="cf-tabular-code mt-1 font-sf-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
              {activeCampusCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 dark:border-white/[0.08] dark:bg-[#141B26]">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
              Saved Inquiries
            </p>
            <p className="cf-tabular-code mt-1 font-sf-display text-2xl font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
              {directory.inquiries.length}
            </p>
          </div>
        </section>

        {deleteError && (
          <div
            role="alert"
            className="mt-5 flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
          >
            <div className="flex min-w-0 items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#991B1B] dark:text-red-300" aria-hidden="true" />
              <span className="cf-wrap-anywhere min-w-0">{deleteError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDeleteError(null)}
              className="shrink-0 cursor-pointer whitespace-nowrap font-sf-rounded text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs & Search Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Admin directory sections"
            className="inline-flex max-w-full flex-wrap rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-1 dark:border-white/[0.08] dark:bg-[#141B26]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'clubs'}
              onClick={() => setActiveTab('clubs')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'clubs'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Clubs ({filteredClubs.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'brands'}
              onClick={() => setActiveTab('brands')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'brands'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Brands ({filteredBrands.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'offers'}
              onClick={() => setActiveTab('offers')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'offers'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Brand Offers ({filteredOffers.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pitches'}
              onClick={() => setActiveTab('pitches')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'pitches'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Club Pitches ({filteredPitches.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inquiries'}
              onClick={() => setActiveTab('inquiries')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'inquiries'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Inquiries ({filteredInquiries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              className={cn(
                'cf-tabular-code shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
                activeTab === 'reviews'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] dark:bg-[#2563EB]'
                  : 'text-[#525252] hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]',
              )}
            >
              Reviews ({reviews.length})
            </button>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            {activeTab === 'clubs' && (
              <select
                aria-label="Filter clubs by city"
                value={cityFilter}
                onChange={(e) =>
                  setCityFilter(e.target.value as 'all' | CollegeCity)
                }
                className="min-h-[44px] w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-text text-base font-semibold text-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] sm:min-h-[40px] sm:w-auto sm:text-xs"
              >
                <option value="all">All Cities</option>
                {COLLEGE_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            )}

            <input
              type="search"
              aria-label="Search directory"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder=""
              className="min-h-[44px] w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-base text-[#0A0A0A] focus:border-[#1D4ED8] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:focus:border-[#3B82F6] sm:min-h-[40px] sm:w-64 sm:max-w-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Tab Panel: Clubs (Unredacted) */}
        {activeTab === 'clubs' && (
          <section className="mt-6 space-y-4">
            {filteredClubs.length === 0 ? (
              searchQuery.trim() || cityFilter !== 'all' ? (
                <EmptyState
                  icon={<SearchX className="h-5 w-5" />}
                  title="No matching clubs found"
                  description="No registered clubs matched your current search or city filter."
                  action={{
                    label: 'Clear filters',
                    onClick: () => {
                      setSearchQuery('')
                      setCityFilter('all')
                    },
                  }}
                />
              ) : (
                <EmptyState
                  icon={<Inbox className="h-5 w-5" />}
                  title="No registered clubs yet"
                  description="Submitted student club portfolios will appear here automatically."
                />
              )
            ) : (
              filteredClubs.map((club) => (
                <article
                  key={club.id}
                  className="isolate min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                        {club.collegeName}
                        {club.city ? ` · ${club.city}` : ''}
                        {club.domainTag ? ` · ${club.domainTag}` : ''}
                      </p>
                      <h2 className="cf-wrap-anywhere mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {club.clubName}
                      </h2>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="cf-tabular-code text-right font-sf-rounded text-xs text-[#525252] dark:text-[#94A3B8]">
                        <p>ID: {club.id}</p>
                        {club.createdAt && (
                          <p className="mt-0.5">{formatDateValue(club.createdAt)}</p>
                        )}
                      </div>
                      <AdminDeleteButton
                        isDeleting={deletingKey === `clubs:${club.id}`}
                        disabled={deletingKey !== null}
                        onClick={() =>
                          void handleDeleteRecord('clubs', club.id, club.clubName)
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Club Head
                      </p>
                      <p className="mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {club.headName || '—'}
                      </p>
                      <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                        {club.headEmail || '—'}
                      </p>
                      <p className="cf-tabular-code mt-0.5 font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {club.headPhone || '—'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Flagship Event
                      </p>
                      <p className="cf-wrap-anywhere mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {club.eventTitle || '—'}
                      </p>
                      <p className="cf-tabular-code mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                        {club.eventDates || '—'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Footfall &amp; Audience
                      </p>
                      <p className="cf-tabular-code mt-1 font-sf-rounded font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {club.expectedFootfall.toLocaleString('en-IN')} Students
                      </p>
                      {club.targetAudience && (
                        <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                          {club.targetAudience}
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Past Sponsors &amp; Deck
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {club.pastSponsors || 'None listed'}
                      </p>
                      {(() => {
                        const safeBrochureUrl = toSafeExternalUrl(club.brochureUrl)
                        if (!safeBrochureUrl) return null
                        return (
                          <a
                            href={safeBrochureUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={safeBrochureUrl}
                            className="mt-1.5 inline-flex max-w-full items-center gap-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                          >
                            <span className="truncate">
                              Brochure: {formatMiddleTruncate(safeBrochureUrl, 28)}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        )
                      })()}
                    </div>
                  </div>

                  {club.description && (
                    <div className="mt-4 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08]">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Event Overview
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {club.description}
                      </p>
                    </div>
                  )}

                  {club.sponsorshipTiers.length > 0 ? (
                    <div className="mt-4 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08]">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Sponsorship Tiers &amp; Deliverables
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {club.sponsorshipTiers.map((tier, idx) => (
                          <div
                            key={`${club.id}-tier-${idx}`}
                            className="min-w-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 dark:border-white/[0.08] dark:bg-[#0D121B]"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-sf-display text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                                {tier.tierName || 'Tier'}
                              </span>
                              <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                                ₹{Number(tier.amountInr ?? 0).toLocaleString('en-IN')}
                              </span>
                            </div>
                            {tier.deliverables && (
                              <p className="cf-wrap-anywhere mt-1 text-xs text-[#525252] dark:text-[#94A3B8]">
                                {tier.deliverables}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : club.deliverables ? (
                    <div className="mt-4 border-t border-[#E5E5E5] pt-4 dark:border-white/[0.08]">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Collaboration &amp; Sponsorship Opportunities
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {club.deliverables}
                      </p>
                    </div>
                  ) : null}
                </article>
              ))
            )}
          </section>
        )}

        {/* Tab Panel: Brands */}
        {activeTab === 'brands' && (
          <section className="mt-6">
            {filteredBrands.length === 0 ? (
              searchQuery.trim() ? (
                <EmptyState
                  icon={<SearchX className="h-5 w-5" />}
                  title="No matching brand partners found"
                  description={`No brand accounts matched "${searchQuery.trim()}".`}
                  action={{
                    label: 'Reset search',
                    onClick: () => setSearchQuery(''),
                  }}
                />
              ) : (
                <EmptyState
                  icon={<Inbox className="h-5 w-5" />}
                  title="No registered brand partners yet"
                  description="Brand accounts that sign in will appear here."
                />
              )
            ) : (
              <div className="isolate overflow-x-auto rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] dark:border-white/[0.08] dark:bg-[#141B26]">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:border-white/[0.08] dark:bg-[#0D121B] dark:text-[#94A3B8]">
                      <th className="px-4 py-3">Company / Brand</th>
                      <th className="px-4 py-3">Contact Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Account Type</th>
                      <th className="px-4 py-3">Role / Link</th>
                      <th className="px-4 py-3">Signed Up</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] dark:divide-white/[0.08]">
                    {filteredBrands.map((brand) => (
                      <tr key={brand.email} className="hover:bg-[#FAFAFA] dark:hover:bg-white/[0.04]">
                        <td className="px-4 py-3 font-sf-display font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {brand.companyName || brand.name || '—'}
                        </td>
                        <td className="px-4 py-3 text-[#0A0A0A] dark:text-[#E2E8F0]">
                          {brand.name || '—'}
                        </td>
                        <td className="cf-wrap-anywhere px-4 py-3 text-xs text-[#525252] dark:text-[#94A3B8]">
                          {brand.email}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-0.5 font-sf-rounded text-xs font-bold uppercase text-[#1D4ED8] dark:border-white/[0.12] dark:bg-[#0D121B] dark:text-[#60A5FA]">
                            {brand.accountType || 'standard'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#525252] dark:text-[#94A3B8]">
                          <span>{brand.roleTitle || '—'}</span>
                          {(() => {
                            const safeBrandLink = toSafeExternalUrl(brand.brandLink)
                            if (!safeBrandLink) return null
                            return (
                              <a
                                href={safeBrandLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                              >
                                Link
                              </a>
                            )
                          })()}
                        </td>
                        <td className="cf-tabular-code px-4 py-3 font-sf-rounded text-xs text-[#525252] dark:text-[#94A3B8]">
                          {formatDateValue(brand.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <AdminDeleteButton
                            compact
                            isDeleting={deletingKey === `brands:${brand.email}`}
                            disabled={
                              deletingKey !== null ||
                              brand.email.toLowerCase() === OWNER_ADMIN_EMAIL
                            }
                            onClick={() =>
                              void handleDeleteRecord(
                                'brands',
                                brand.email,
                                brand.companyName || brand.email,
                              )
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Tab Panel: Brand Offers */}
        {activeTab === 'offers' && (
          <section className="mt-6 space-y-4">
            {filteredOffers.length === 0 ? (
              searchQuery.trim() ? (
                <EmptyState
                  icon={<SearchX className="h-5 w-5" />}
                  title="No matching brand offers found"
                  description={`No sponsorship offers matched "${searchQuery.trim()}".`}
                  action={{
                    label: 'Reset search',
                    onClick: () => setSearchQuery(''),
                  }}
                />
              ) : (
                <EmptyState
                  icon={<Inbox className="h-5 w-5" />}
                  title="No brand sponsorship offers yet"
                  description="Submitted partner brand offers will appear here."
                />
              )
            ) : (
              filteredOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="isolate min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                    <div className="flex min-w-0 items-center gap-3">
                      {typeof offer.logoUrl === 'string' &&
                        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
                          offer.logoUrl,
                        ) && (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] dark:border-white/15">
                            <img
                              src={offer.logoUrl}
                              alt={`${offer.brandName} logo`}
                              width={48}
                              height={48}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </span>
                        )}
                      <div className="min-w-0">
                        <p className="cf-wrap-anywhere font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                          {offer.brandCategory} · {offer.contributionType}
                        </p>
                        <h2 className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {offer.brandName}
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="cf-tabular-code text-right font-sf-rounded text-xs text-[#525252] dark:text-[#94A3B8]">
                        <p className="font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {offer.budgetRange}
                        </p>
                        <p className="cf-wrap-anywhere mt-0.5">
                          {offer.contactEmail || offer.ownerEmail}
                        </p>
                        {offer.contactPhone && (
                          <p className="cf-wrap-anywhere mt-0.5">
                            {offer.contactPhone}
                          </p>
                        )}
                      </div>
                      <AdminDeleteButton
                        isDeleting={deletingKey === `offers:${offer.id}`}
                        disabled={deletingKey !== null}
                        onClick={() =>
                          void handleDeleteRecord('offers', offer.id, offer.brandName)
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Target Cities
                      </p>
                      <p className="cf-wrap-anywhere mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {(offer.targetCities ?? []).join(', ') || '—'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        What Brand Contributes
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {offer.offerSummary}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Deliverables Expected
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {offer.deliverablesRequired}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* Tab Panel: Club Pitches */}
        {activeTab === 'pitches' && (
          <section className="mt-6 space-y-4">
            {filteredPitches.length === 0 ? (
              searchQuery.trim() ? (
                <EmptyState
                  icon={<SearchX className="h-5 w-5" />}
                  title="No matching club pitches found"
                  description={`No club pitches matched "${searchQuery.trim()}".`}
                  action={{
                    label: 'Reset search',
                    onClick: () => setSearchQuery(''),
                  }}
                />
              ) : (
                <EmptyState
                  icon={<Inbox className="h-5 w-5" />}
                  title="No club sponsorship pitches yet"
                  description="Submitted club pitches will appear here."
                />
              )
            ) : (
              filteredPitches.map((pitch) => (
                <article
                  key={pitch.id}
                  className="isolate min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                        {pitch.collegeName} → {pitch.brandName}
                      </p>
                      <h2 className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {pitch.clubName}
                      </h2>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="cf-tabular-code text-right font-sf-rounded text-xs text-[#525252] dark:text-[#94A3B8]">
                        <p className="cf-wrap-anywhere">{pitch.leadEmail}</p>
                        <p className="mt-0.5">{formatDateValue(pitch.createdAt)}</p>
                      </div>
                      <AdminDeleteButton
                        isDeleting={deletingKey === `pitches:${pitch.id}`}
                        disabled={deletingKey !== null}
                        onClick={() =>
                          void handleDeleteRecord(
                            'pitches',
                            pitch.id,
                            `${pitch.clubName} → ${pitch.brandName}`,
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Pitch Summary
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {pitch.pitchMessage}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Proposed Deliverables
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {pitch.proposedDeliverables}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* Tab Panel: Inquiries */}
        {activeTab === 'inquiries' && (
          <section className="mt-6 space-y-4">
            {filteredInquiries.length === 0 ? (
              searchQuery.trim() ? (
                <EmptyState
                  icon={<SearchX className="h-5 w-5" />}
                  title="No matching sponsorship inquiries found"
                  description={`No inquiries matched "${searchQuery.trim()}".`}
                  action={{
                    label: 'Reset search',
                    onClick: () => setSearchQuery(''),
                  }}
                />
              ) : (
                <EmptyState
                  icon={<Inbox className="h-5 w-5" />}
                  title="No sponsorship inquiries yet"
                  description="Sponsorship inquiries stored in D1 will appear here."
                />
              )
            ) : (
              filteredInquiries.map((inq, idx) => (
                <article
                  key={inq.id || `inquiry-${idx}`}
                  className="isolate min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                        {inq.clubName || 'Target Club'}
                        {inq.collegeName ? ` · ${inq.collegeName}` : ''}
                      </p>
                      <h2 className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {inq.brandName || 'Brand Partner'}
                      </h2>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="cf-tabular-code text-right font-sf-rounded text-xs text-[#525252] dark:text-[#94A3B8]">
                        {inq.budgetRange && (
                          <p className="font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                            {inq.budgetRange}
                          </p>
                        )}
                        {inq.createdAt && (
                          <p className="mt-0.5">{formatDateValue(inq.createdAt)}</p>
                        )}
                      </div>
                      {inq.id && (
                        <AdminDeleteButton
                          isDeleting={deletingKey === `inquiries:${inq.id}`}
                          disabled={deletingKey !== null}
                          onClick={() =>
                            void handleDeleteRecord(
                              'inquiries',
                              inq.id,
                              `${inq.brandName || 'Brand'} → ${inq.clubName || 'Club'}`,
                            )
                          }
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Contact Person
                      </p>
                      <p className="mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {inq.brandContactName || '—'}
                      </p>
                      <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                        {inq.brandEmail || '—'}
                      </p>
                      <p className="cf-tabular-code mt-0.5 font-sf-rounded text-xs font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {inq.brandPhone || '—'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Industry &amp; Format
                      </p>
                      <p className="mt-1 font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {inq.industry || '—'}
                      </p>
                      <p className="cf-wrap-anywhere mt-0.5 text-xs text-[#525252] dark:text-[#94A3B8]">
                        {inq.collaborationFormat || '—'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Target Campus &amp; Website
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {inq.collegeName || '—'}
                      </p>
                      {(() => {
                        const safeInquiryWebsite = toSafeExternalUrl(inq.brandWebsite)
                        if (!safeInquiryWebsite) return null
                        return (
                          <a
                            href={safeInquiryWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={safeInquiryWebsite}
                            className="mt-1 inline-flex max-w-full items-center gap-1 font-sf-rounded text-xs font-bold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                          >
                            <span className="truncate">
                              {formatMiddleTruncate(inq.brandWebsite || safeInquiryWebsite, 28)}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        )
                      })()}
                    </div>

                    <div className="min-w-0">
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252] dark:text-[#94A3B8]">
                        Proposal Note
                      </p>
                      <p className="cf-wrap-anywhere mt-1 text-xs leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                        {inq.proposalNote || '—'}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* Tab Panel: User Reviews Moderation */}
        {activeTab === 'reviews' && (
          <section className="mt-6 space-y-4">
            {reviewsError && (
              <div
                role="alert"
                className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-300"
              >
                <span className="cf-wrap-anywhere min-w-0">{reviewsError}</span>
                <button
                  type="button"
                  onClick={() => setReviewsError(null)}
                  className="shrink-0 cursor-pointer font-sf-rounded text-xs font-bold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {reviews.length === 0 ? (
              <EmptyState
                icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
                title="No user reviews yet"
                description="Submitted reviews will appear here for approval or removal."
              />
            ) : (
              reviews.map((review) => {
                const isBusy = moderatingReviewId === review.id
                const createdLabel = review.createdAt
                  ? new Date(review.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '—'
                return (
                  <article
                    key={review.id}
                    className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 dark:border-white/[0.08] dark:bg-[#141B26] sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4 dark:border-white/[0.08]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-0.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider',
                              review.status === 'approved'
                                ? 'bg-[#F0FDF4] text-[#15803D] dark:bg-emerald-950/45 dark:text-emerald-300'
                                : review.status === 'rejected'
                                  ? 'bg-[#FEF2F2] text-[#991B1B] dark:bg-red-950/45 dark:text-red-300'
                                  : 'bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/45 dark:text-amber-300',
                            )}
                          >
                            {review.status}
                          </span>
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:bg-[#1E3A8A]/35 dark:text-[#93C5FD]">
                            {review.reviewerRole === 'brand' ? 'Brand' : 'Club'}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#0A0A0A] tabular-nums dark:text-[#F8FAFC]">
                            {review.rating} / 5
                          </span>
                          <span className="font-mono text-xs text-[#737373] dark:text-[#94A3B8]">
                            {createdLabel}
                          </span>
                        </div>
                        <h3 className="cf-wrap-anywhere mt-2 font-sf-display text-lg font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                          {review.reviewerName}
                          {review.organization ? (
                            <span className="font-sf-text text-sm font-medium text-[#525252] dark:text-[#94A3B8]">
                              {' '}
                              · {review.organization}
                            </span>
                          ) : null}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {review.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleModerateReview(review.id, 'approved')}
                            className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-50 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                          >
                            Approve
                          </button>
                        )}
                        {review.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleModerateReview(review.id, 'rejected')}
                            className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg border border-[#D4D4D4] bg-white px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] disabled:opacity-50 dark:border-white/[0.12] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-white/30"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleDeleteReview(review.id, review.reviewerName)
                          }
                          aria-label={`Delete review from ${review.reviewerName}`}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#991B1B]/40 bg-[#FEF2F2] px-3 py-1.5 font-sf-rounded text-xs font-bold text-[#991B1B] transition-colors hover:bg-[#FEE2E2] disabled:opacity-50 dark:border-red-500/40 dark:bg-red-950/35 dark:text-red-300 dark:hover:bg-red-950/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <p className="cf-wrap-anywhere mt-4 font-sf-text text-sm leading-relaxed text-[#0A0A0A] dark:text-[#E2E8F0]">
                      {review.reviewText}
                    </p>
                  </article>
                )
              })
            )}
          </section>
        )}
      </main>
    </div>
  )
}
