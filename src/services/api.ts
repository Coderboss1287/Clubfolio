import { normalizeCityName, slugifyClubName } from '../data/colleges'
import { reportApiFailure, reportApiSuccess } from '../lib/apiStatusEvents'
import {
  fetchWithTimeout as fetchWithBodyTimeout,
  isAbortError,
  READ_TIMEOUT_MS,
  RequestTimeoutError,
  WRITE_TIMEOUT_MS,
} from '../lib/fetchWithTimeout'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type {
  AssociateClubFormValues,
  BrandNetworkFormValues,
} from '../lib/validation'
import type { BrandAccountType } from '../types/auth'
import type {
  BrandOfferInput,
  BrandOfferPublic,
  ClubPitchInput,
  ClubPitchRecord,
} from '../types/marketplace'
import type {
  ClubPortfolio,
  ClubPortfolioInput,
  ClubPortfolioPrivate,
  ClubPortfolioUpdateInput,
} from '../types/portfolio'

export interface StoredClubSubmission extends AssociateClubFormValues {
  id: string
  submittedAt: string
}

export type BrandVerificationTier =
  | 'Verified Corporate Domain'
  | 'Startup / Standard Email'

export interface StoredBrandSubmission extends BrandNetworkFormValues {
  id: string
  submittedAt: string
  targetPortfolioId?: string
  targetClubName?: string
  targetEventTitle?: string
  brandLink?: string
  accountType?: BrandAccountType
  verificationTier?: BrandVerificationTier
}

export interface SubmissionReceipt<T> {
  record: T
  mode: 'demo-local' | 'cloud-api'
  notice: string
}

export interface PortfolioFilter {
  collegeSlug?: string
  committeeSlug?: string
}

export interface PortfolioCreateResult {
  ok: boolean
  receipt?: SubmissionReceipt<ClubPortfolioPrivate>
  duplicate?: ClubPortfolio
  error?: string
}

export interface PortfolioClaimEditResult {
  ok: boolean
  portfolio?: ClubPortfolioPrivate
  error?: string
}

export interface PortfolioUpdateResult {
  ok: boolean
  receipt?: SubmissionReceipt<ClubPortfolioPrivate>
  error?: string
}

export interface ClubfolioService {
  submitClubApplication(
    values: AssociateClubFormValues,
  ): Promise<SubmissionReceipt<StoredClubSubmission>>
  submitBrandInquiry(
    values: BrandNetworkFormValues & {
      targetPortfolioId?: string
      targetClubName?: string
      targetEventTitle?: string
      brandLink?: string
      accountType?: BrandAccountType
      verificationTier?: BrandVerificationTier
      eligibilityConfirmed?: boolean
    },
  ): Promise<SubmissionReceipt<StoredBrandSubmission>>
  listClubApplications(): StoredClubSubmission[]
  listBrandInquiries(): StoredBrandSubmission[]
  listPortfolios(
    filter?: PortfolioFilter,
    options?: { throwOnError?: boolean },
  ): Promise<ClubPortfolio[]>
  getCachedPortfolios(filter?: PortfolioFilter): ClubPortfolio[]
  findDuplicateClub(collegeSlug: string, clubName: string): ClubPortfolio | undefined
  createPortfolio(input: ClubPortfolioInput): Promise<PortfolioCreateResult>
  claimClubPortfolioEdit(
    id: string,
    email: string,
  ): Promise<PortfolioClaimEditResult>
  updatePortfolio(input: ClubPortfolioUpdateInput): Promise<PortfolioUpdateResult>
  deletePortfolio(id: string): Promise<void>
  listBrandOffers(options?: {
    throwOnError?: boolean
  }): Promise<BrandOfferPublic[]>
  getMyBrandOffer(email: string): Promise<BrandOfferPublic | null>
  saveBrandOffer(input: BrandOfferInput): Promise<{
    ok: boolean
    offer?: BrandOfferPublic
    error?: string
  }>
  listMyClubPortfolios(email: string): Promise<ClubPortfolioPrivate[]>
  submitBrandPitch(input: ClubPitchInput): Promise<{
    ok: boolean
    pitch?: ClubPitchRecord
    error?: string
  }>
}

const CLUB_SUBMISSIONS_KEY = 'clubfolio:club_submissions'
const BRAND_SUBMISSIONS_KEY = 'clubfolio:brand_submissions'
const BRAND_OFFERS_LOCAL_KEY = 'clubfolio:brand_offers_local'
const CLUB_PITCHES_LOCAL_KEY = 'clubfolio:club_pitches_local'
/**
 * Stores ONLY sanitized non-sensitive public club metadata (id, collegeSlug, clubSlug, clubName, domainTag).
 * Never stores contactPhone, contactEmail, ownerEmail, leadName, or private portfolio details in localStorage.
 */
const CLUB_PORTFOLIOS_PUBLIC_KEY = 'clubfolio:club_portfolios'
const SESSION_PRIVATE_VAULT_KEY = 'clubfolio:session_private_vault'

const memoryPrivateVault = new Map<string, ClubPortfolioPrivate>()

function createSubmissionId(prefix: string): string {
  const bytes = new Uint8Array(4)
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
  }
  const random = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs?: number,
): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase()
  const resolvedTimeout =
    timeoutMs ??
    (method === 'GET' || method === 'HEAD' ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS)
  try {
    const res = await fetchWithBodyTimeout(input, init, resolvedTimeout)
    if (res.status >= 500 && res.status !== 503) {
      reportApiFailure('Clubfolio server temporarily unavailable. Please retry.')
    } else if (res.ok) {
      reportApiSuccess()
    }
    return res
  } catch (err) {
    if (!isAbortError(err)) {
      reportApiFailure(
        err instanceof RequestTimeoutError
          ? err.message
          : 'Request timed out or network unavailable. Retry when connected.',
      )
    }
    throw err
  }
}

function normalizeClubName(name: string): string {
  return name.trim().toLowerCase()
}

function normalizeEmail(email: string | undefined): string {
  return (email ?? '').trim().toLowerCase()
}

function resolveCanonicalCollege(
  rawId?: unknown,
  rawName?: unknown,
  rawCity?: unknown,
): { collegeId: string; collegeSlug: string; collegeName: string; city: string } {
  const cleanId = typeof rawId === 'string' ? rawId.trim() : ''
  const cleanName = typeof rawName === 'string' ? rawName.trim() : ''
  const cleanCity = typeof rawCity === 'string' ? normalizeCityName(rawCity) || rawCity.trim() : ''
  const derivedSlug = cleanId || (cleanName ? slugifyClubName(cleanName) : '')

  return {
    collegeId: derivedSlug,
    collegeSlug: derivedSlug,
    collegeName: cleanName || cleanId,
    city: cleanCity,
  }
}

function summarizeDeliverablesList(
  tiers: unknown,
  explicit?: unknown,
): string | undefined {
  const cleanExplicit = typeof explicit === 'string' ? explicit.trim() : ''
  if (cleanExplicit) return cleanExplicit
  if (!Array.isArray(tiers) || tiers.length === 0) return undefined
  const summary = tiers
    .filter((t): t is Record<string, unknown> => Boolean(t) && typeof t === 'object')
    .map((t) => {
      const name = typeof t.tierName === 'string' ? t.tierName.trim() : ''
      const deliverables =
        typeof t.deliverables === 'string' ? t.deliverables.trim() : ''
      const amount = Number(t.amountInr ?? 0)
      if (!name && !deliverables) return ''
      const amountStr =
        Number.isFinite(amount) && amount > 0
          ? ` (₹${amount.toLocaleString('en-IN')})`
          : ''
      return `${name}${amountStr}: ${deliverables}`
    })
    .filter(Boolean)
    .join(' · ')
  return summary || undefined
}

const PUBLIC_DESCRIPTION_BLOCKED_PATTERN =
  /₹|\brs\.?\b|\binr\b|\brupees?\b|\$|\busd\b|\blakhs?\b|\bcrores?\b|\bthousands?\b|\bsponsorship\s+(?:tier|tiers|amount|fee|fees|budget|cost|price|pricing|package|packages|deck|ask)\b|\b(?:tier\s+(?:pricing|details|amounts?|benefits)|title\s+sponsor|associate\s+partner|gold\s+partner|silver\s+partner|platinum\s+partner|bronze\s+partner|cash\s+ask|target\s+amount|powered\s+by\b)|\b(?:budget|fee|fees|cost|price|pricing|amount)\s*[:=-]\s*\d|\S+@\S+\.\S+|https?:\/\/\S+|www\.\S+|(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/i

function sanitizePublicEventDescription(raw?: unknown): string {
  const text = typeof raw === 'string' ? raw.trim() : ''
  if (!text) return ''

  const keptLines: string[] = []
  for (const rawLine of text.split(/\r?\n+/)) {
    const line = rawLine.trim()
    if (!line) continue
    const sentences = line.split(/(?<=[.!?])\s+/)
    const safeSentences = sentences
      .map((s) => s.trim())
      .filter((s) => s && !PUBLIC_DESCRIPTION_BLOCKED_PATTERN.test(s))
    if (safeSentences.length > 0) {
      keptLines.push(safeSentences.join(' '))
    }
  }

  const joined = keptLines.join('\n').replace(/[ \t]{2,}/g, ' ').trim()
  if (!joined) return ''
  if (joined.length <= 1200) return joined
  const sliced = joined.slice(0, 1200)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 800 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function sanitizeToPublic(rawItem: object): ClubPortfolio {
  const item = rawItem as Record<string, unknown>
  const clubName = typeof item.clubName === 'string' ? item.clubName : ''
  const college = resolveCanonicalCollege(
    typeof item.collegeId === 'string' && item.collegeId.trim()
      ? item.collegeId
      : item.collegeSlug,
    item.collegeName,
    item.city,
  )
  const id = typeof item.id === 'string' ? item.id : ''
  const rawClubSlug = typeof item.clubSlug === 'string' ? item.clubSlug : ''
  const rawCommitteeSlug =
    typeof item.committeeSlug === 'string' ? item.committeeSlug : ''
  const resolvedSlug =
    rawClubSlug || rawCommitteeSlug || (clubName ? slugifyClubName(clubName) : '')
  const rawEventName =
    typeof item.eventName === 'string' && item.eventName.trim()
      ? item.eventName.trim()
      : typeof item.eventTitle === 'string'
        ? item.eventTitle.trim()
        : ''
  const rawEventDescription = sanitizePublicEventDescription(
    typeof item.eventDescription === 'string' && item.eventDescription.trim()
      ? item.eventDescription
      : item.description,
  )

  return {
    id,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    city: college.city,
    stream: typeof item.stream === 'string' ? item.stream.trim() : '',
    clubSlug: resolvedSlug,
    committeeSlug: rawCommitteeSlug || resolvedSlug,
    clubName,
    domainTag: typeof item.domainTag === 'string' ? item.domainTag : undefined,
    logoUrl:
      typeof item.logoUrl === 'string' && item.logoUrl.trim()
        ? item.logoUrl.trim()
        : undefined,
    eventName: rawEventName,
    eventDescription: rawEventDescription || undefined,
  }
}

function normalizePortfolioArray(raw: unknown): ClubPortfolio[] {
  const list = Array.isArray(raw)
    ? raw
    : raw &&
        typeof raw === 'object' &&
        Array.isArray((raw as { portfolios?: unknown }).portfolios)
      ? (raw as { portfolios: unknown[] }).portfolios
      : []

  return list
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object',
    )
    .map((item) => sanitizeToPublic(item))
    .filter((item) => Boolean(item.id && item.collegeSlug && item.clubName))
}

function writePublicLocalList(items: ClubPortfolio[]) {
  safeSetLocalJson<ClubPortfolio[]>(
    CLUB_PORTFOLIOS_PUBLIC_KEY,
    normalizePortfolioArray(items),
  )
}

function readPublicLocalList(): ClubPortfolio[] {
  const raw = safeGetLocalJson<unknown>(CLUB_PORTFOLIOS_PUBLIC_KEY, [])
  return normalizePortfolioArray(raw)
}

function saveSessionPrivateRecord(portfolio: ClubPortfolioPrivate) {
  memoryPrivateVault.set(portfolio.id, portfolio)
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    const parsed = raw ? (JSON.parse(raw) as Record<string, ClubPortfolioPrivate>) : {}
    parsed[portfolio.id] = portfolio
    window.sessionStorage.setItem(SESSION_PRIVATE_VAULT_KEY, JSON.stringify(parsed))
  } catch {
    // Ignore storage quota errors
  }
}

function getSessionPrivateRecord(id: string): ClubPortfolioPrivate | undefined {
  const mem = memoryPrivateVault.get(id)
  if (mem) return mem
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as Record<
      string,
      ClubPortfolioPrivate | { portfolio?: ClubPortfolioPrivate }
    >
    const entry = parsed[id]
    if (!entry) return undefined
    if ('portfolio' in entry && entry.portfolio) return entry.portfolio
    return entry as ClubPortfolioPrivate
  } catch {
    return undefined
  }
}

function deleteSessionPrivateRecord(id: string) {
  memoryPrivateVault.delete(id)
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, unknown>
    delete parsed[id]
    window.sessionStorage.setItem(SESSION_PRIVATE_VAULT_KEY, JSON.stringify(parsed))
  } catch {
    // Ignore
  }
}

function filterPortfolios(
  items: ClubPortfolio[],
  filter?: PortfolioFilter,
): ClubPortfolio[] {
  return items.filter((item) => {
    if (filter?.collegeSlug) {
      const target = resolveCanonicalCollege(filter.collegeSlug)
      const itemCollegeId = (item.collegeId || item.collegeSlug || '').trim().toLowerCase()
      const itemCollegeName = (item.collegeName || '').trim().toLowerCase()
      const matchesCollege =
        itemCollegeId === target.collegeId.toLowerCase() ||
        item.collegeSlug.trim().toLowerCase() === target.collegeId.toLowerCase() ||
        (Boolean(itemCollegeName) &&
          itemCollegeName === target.collegeName.trim().toLowerCase())
      if (!matchesCollege) return false
    }
    if (
      filter?.committeeSlug &&
      item.id !== filter.committeeSlug &&
      item.clubSlug !== filter.committeeSlug &&
      item.committeeSlug !== filter.committeeSlug
    ) {
      return false
    }
    return true
  })
}

function emitPortfolioUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('clubfolio:portfolios-updated'))
  }
}

class HybridPortfolioAdapter implements ClubfolioService {
  async submitClubApplication(
    values: AssociateClubFormValues,
  ): Promise<SubmissionReceipt<StoredClubSubmission>> {
    await new Promise((resolve) => window.setTimeout(resolve, 300))

    const existing = this.listClubApplications()
    const record: StoredClubSubmission = {
      ...values,
      id: createSubmissionId('CLUB'),
      submittedAt: new Date().toISOString(),
    }
    safeSetLocalJson<StoredClubSubmission[]>(CLUB_SUBMISSIONS_KEY, [
      record,
      ...existing,
    ])

    return {
      record,
      mode: 'demo-local',
      notice:
        'Saved on this device. Use Manage Club Portfolio to publish your event deck for brands.',
    }
  }

  async submitBrandInquiry(
    values: BrandNetworkFormValues & {
      targetPortfolioId?: string
      targetClubName?: string
      targetEventTitle?: string
      brandLink?: string
      accountType?: BrandAccountType
      verificationTier?: BrandVerificationTier
      eligibilityConfirmed?: boolean
    },
  ): Promise<SubmissionReceipt<StoredBrandSubmission>> {
    const res = await fetchWithTimeout('/api/inquiries', {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        clubId: values.targetPortfolioId ?? '',
        clubName: values.targetClubName ?? '',
        collegeName: values.preferredAudience ?? '',
        brandContactName: values.contactPerson,
        brandName: values.companyName,
        brandEmail: values.workEmail,
        brandWebsite: values.brandLink || values.website || '',
        brandPhone: values.phoneNumber,
        industry: values.industry,
        collaborationFormat: values.collaborationInterests.join(', '),
        budgetRange: values.approximateBudget ?? '',
        proposalNote: values.marketingObjective,
        eligibilityConfirmed: values.eligibilityConfirmed === true,
      }),
    })

    const contentType = res.headers.get('content-type') ?? ''
    const data = contentType.includes('application/json')
      ? ((await res.json()) as {
          ok?: boolean
          error?: string
          inquiry?: { id?: string; createdAt?: number | string }
        })
      : null

    if (!res.ok || !data?.ok) {
      throw new Error(
        data?.error ||
          `Failed to save sponsorship inquiry (HTTP ${res.status}).`,
      )
    }

    const record: StoredBrandSubmission = {
      ...values,
      id: data.inquiry?.id || createSubmissionId('BRND'),
      submittedAt: new Date().toISOString(),
    }

    return {
      record,
      mode: 'cloud-api',
      notice: values.targetClubName
        ? `Sponsorship inquiry saved for ${values.targetClubName}.`
        : 'Sponsorship inquiry saved to Cloudflare D1.',
    }
  }

  listClubApplications(): StoredClubSubmission[] {
    return safeGetLocalJson<StoredClubSubmission[]>(CLUB_SUBMISSIONS_KEY, [])
  }

  listBrandInquiries(): StoredBrandSubmission[] {
    return safeGetLocalJson<StoredBrandSubmission[]>(BRAND_SUBMISSIONS_KEY, [])
  }

  getCachedPortfolios(filter?: PortfolioFilter): ClubPortfolio[] {
    return filterPortfolios(readPublicLocalList(), filter)
  }

  findDuplicateClub(
    collegeSlug: string,
    clubName: string,
  ): ClubPortfolio | undefined {
    const normalized = normalizeClubName(clubName)
    if (!collegeSlug || !normalized) return undefined
    const local = readPublicLocalList()
    return local.find(
      (item) =>
        item.collegeSlug === collegeSlug &&
        normalizeClubName(item.clubName) === normalized,
    )
  }

  async listPortfolios(
    filter?: PortfolioFilter,
    options?: { throwOnError?: boolean },
  ): Promise<ClubPortfolio[]> {
    const local = readPublicLocalList()

    try {
      const params = new URLSearchParams()
      if (filter?.collegeSlug) params.set('college', filter.collegeSlug)
      if (filter?.committeeSlug) params.set('club', filter.committeeSlug)
      const query = params.toString()
      const res = await fetchWithTimeout(`/api/club-portfolios${query ? `?${query}` : ''}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })

      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolios?: unknown
        } | unknown[]
        const hasPersistedPortfolios =
          Array.isArray(data) ||
          (Boolean(data) &&
            typeof data === 'object' &&
            data.persisted !== false &&
            Array.isArray(data.portfolios))
        if (hasPersistedPortfolios) {
          const sanitized = normalizePortfolioArray(data)
          if (!filter?.collegeSlug && !filter?.committeeSlug) {
            writePublicLocalList(sanitized)
          }
          return filterPortfolios(sanitized, filter)
        }
      }
      if (options?.throwOnError) {
        throw new Error('Could not load college club portfolios.')
      }
    } catch (err) {
      if (options?.throwOnError) {
        throw err instanceof Error
          ? err
          : new Error('Could not load college club portfolios.')
      }
      // Fallback cleanly to sanitized localStorage
    }

    return filterPortfolios(local, filter)
  }

  async createPortfolio(
    input: ClubPortfolioInput,
  ): Promise<PortfolioCreateResult> {
    const local = readPublicLocalList()
    const college = resolveCanonicalCollege(
      input.collegeId || input.collegeSlug,
      input.collegeName,
      input.city,
    )

    const now = new Date().toISOString()
    const id = createSubmissionId('PORT')
    const computedClubSlug =
      input.clubSlug?.trim() || slugifyClubName(input.clubName)
    const computedCommitteeSlug =
      input.committeeSlug?.trim() || computedClubSlug

    const normalizedOwnerEmail = normalizeEmail(
      input.ownerEmail || input.contactEmail,
    )
    const resolvedEventName = (input.eventName || input.eventTitle || '').trim()
    const resolvedDeliverables = summarizeDeliverablesList(
      input.sponsorshipTiers,
    )

    const privatePortfolio: ClubPortfolioPrivate = {
      id,
      collegeId: college.collegeId,
      collegeSlug: college.collegeSlug,
      collegeName: college.collegeName,
      city: college.city || input.city,
      stream: input.stream.trim(),
      clubSlug: computedClubSlug,
      committeeSlug: computedCommitteeSlug,
      clubName: input.clubName.trim(),
      domainTag: input.domainTag,
      ownerEmail: normalizedOwnerEmail,
      headName: input.leadName,
      headEmail: input.contactEmail.trim(),
      headPhone: input.contactPhone.trim(),
      leadName: input.leadName,
      contactEmail: input.contactEmail.trim(),
      contactPhone: input.contactPhone.trim(),
      eventName: resolvedEventName,
      eventTitle: resolvedEventName,
      eventDates: input.eventSchedule,
      eventSchedule: input.eventSchedule,
      eventStartDate: input.eventStartDate,
      eventEndDate: input.eventEndDate,
      description: input.description?.trim() || undefined,
      footfall: input.expectedFootfall,
      expectedFootfall: input.expectedFootfall,
      targetAudience: input.targetAudience,
      deliverables: resolvedDeliverables,
      sponsorshipTiers: input.sponsorshipTiers,
      pastSponsors: input.pastTrackRecord,
      pastTrackRecord: input.pastTrackRecord,
      brochureUrl: input.deckUrl,
      deckUrl: input.deckUrl,
      createdAt: now,
      updatedAt: now,
    }

    try {
      const res = await fetchWithTimeout('/api/club-portfolios', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...privatePortfolio,
          eligibilityConfirmed: Boolean(input.eligibilityConfirmed),
          ...(input.policyVersion
            ? { policyVersion: input.policyVersion }
            : {}),
        }),
      })
      const contentType = res.headers.get('content-type') ?? ''

      if (res.status === 409 && contentType.includes('application/json')) {
        const errData = (await res.json()) as {
          error?: string
          existingPortfolio?: ClubPortfolio
        }
        return {
          ok: false,
          duplicate: errData.existingPortfolio
            ? sanitizeToPublic(errData.existingPortfolio)
            : undefined,
          error:
            errData.error ||
            'This club is already registered under the selected college.',
        }
      }

      if (!res.ok) {
        let serverError = `Failed to save club portfolio (HTTP ${res.status}).`
        if (contentType.includes('application/json')) {
          try {
            const errData = (await res.json()) as { error?: string }
            if (errData?.error) serverError = errData.error
          } catch {
            // Keep HTTP status fallback
          }
        }
        return { ok: false, error: serverError }
      }

      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolioPrivate
          error?: string
        }
        if (data.persisted && data.portfolio) {
          writePublicLocalList([
            sanitizeToPublic(data.portfolio),
            ...local.filter((item) => item.id !== data.portfolio!.id),
          ])
          saveSessionPrivateRecord(data.portfolio)
          emitPortfolioUpdate()
          return {
            ok: true,
            receipt: {
              record: data.portfolio,
              mode: 'cloud-api',
              notice: 'Club registered and portfolio saved to Cloudflare D1.',
            },
          }
        }
        return {
          ok: false,
          error:
            data.error ||
            'Server did not confirm Cloudflare D1 persistence. Portfolio was not saved.',
        }
      }

      return {
        ok: false,
        error: 'Unexpected non-JSON response from /api/portfolios.',
      }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Network error saving club portfolio: ${err.message}`
            : 'Network error saving club portfolio to Cloudflare Worker.',
      }
    }
  }

  async claimClubPortfolioEdit(
    id: string,
    email: string,
  ): Promise<PortfolioClaimEditResult> {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail) {
      return {
        ok: false,
        error: 'Only the registered Club Head email can edit this club portfolio.',
      }
    }

    try {
      const res = await fetchWithTimeout('/api/portfolios/claim-edit', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          verified?: boolean
          portfolio?: ClubPortfolioPrivate
          error?: string
        }
        if (data.persisted) {
          if (data.verified && data.portfolio) {
            saveSessionPrivateRecord(data.portfolio)
            return { ok: true, portfolio: data.portfolio }
          }
          return {
            ok: false,
            error:
              data.error ??
              'Only the registered Club Head email can edit this club portfolio.',
          }
        }
      }
    } catch {
      // Fallback to session vault check
    }

    const sessionRecord = getSessionPrivateRecord(id)
    if (!sessionRecord) {
      return {
        ok: false,
        error: 'Only the registered Club Head email can edit this club portfolio.',
      }
    }

    const ownerMatch = normalizeEmail(sessionRecord.ownerEmail) === cleanEmail
    const headMatch = normalizeEmail(sessionRecord.contactEmail) === cleanEmail
    if (!ownerMatch && !headMatch) {
      return {
        ok: false,
        error: 'Only the registered Club Head email can edit this club portfolio.',
      }
    }

    return { ok: true, portfolio: sessionRecord }
  }

  async updatePortfolio(
    input: ClubPortfolioUpdateInput,
  ): Promise<PortfolioUpdateResult> {
    const local = readPublicLocalList()

    try {
      const res = await fetchWithTimeout(
        `/api/club-portfolios/${encodeURIComponent(input.id)}`,
        {
          method: 'PUT',
          cache: 'no-store',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(input),
        },
      )
      const contentType = res.headers.get('content-type') ?? ''

      if (!res.ok) {
        let serverError = `Failed to update club portfolio (HTTP ${res.status}).`
        if (contentType.includes('application/json')) {
          try {
            const errData = (await res.json()) as { error?: string }
            if (errData?.error) serverError = errData.error
          } catch {
            // Keep HTTP status fallback
          }
        }
        return { ok: false, error: serverError }
      }

      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolioPrivate
          error?: string
        }
        if (data.persisted && data.portfolio) {
          writePublicLocalList([
            sanitizeToPublic(data.portfolio),
            ...local.filter((item) => item.id !== input.id),
          ])
          saveSessionPrivateRecord(data.portfolio)
          emitPortfolioUpdate()
          return {
            ok: true,
            receipt: {
              record: data.portfolio,
              mode: 'cloud-api',
              notice: 'Club portfolio updates saved to Cloudflare D1.',
            },
          }
        }
        return {
          ok: false,
          error:
            data.error ||
            'Server did not confirm Cloudflare D1 persistence. Updates were not saved.',
        }
      }

      return {
        ok: false,
        error: 'Unexpected non-JSON response updating club portfolio.',
      }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Network error updating club portfolio: ${err.message}`
            : 'Network error updating club portfolio on Cloudflare Worker.',
      }
    }
  }

  async deletePortfolio(id: string): Promise<void> {
    const local = readPublicLocalList()
    writePublicLocalList(local.filter((item) => item.id !== id))
    deleteSessionPrivateRecord(id)
    emitPortfolioUpdate()

    try {
      await fetchWithTimeout(`/api/portfolios?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
    } catch {
      // Local delete already applied
    }
  }

  async listBrandOffers(options?: {
    throwOnError?: boolean
  }): Promise<BrandOfferPublic[]> {
    const local = safeGetLocalJson<
      Array<BrandOfferPublic & { ownerEmail?: string }>
    >(BRAND_OFFERS_LOCAL_KEY, [])

    try {
      const res = await fetchWithTimeout('/api/brand-offers', {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          offers?: BrandOfferPublic[]
        }
        if (data.persisted && Array.isArray(data.offers)) {
          return data.offers.map(
            ({
              websiteUrl: _omitWebsite,
              instagramUrl: _omitInstagram,
              contactPhone: _omitPhone,
              contactEmail: _omitEmail,
              budgetRange: _omitBudget,
              ...item
            }) => ({
              ...item,
              ...(typeof item.founder === 'string' && item.founder.trim()
                ? { founder: item.founder.trim() }
                : { founder: undefined }),
              contributionDetails:
                item.contributionSummary ?? item.contributionDetails ?? '',
              deliverables:
                item.deliverablesExpected ?? item.deliverables ?? '',
            }),
          )
        }
      }
      if (options?.throwOnError) {
        throw new Error('Could not load partner brand offers.')
      }
    } catch (err) {
      if (options?.throwOnError) {
        throw err instanceof Error
          ? err
          : new Error('Could not load partner brand offers.')
      }
      // Fallback to local offers
    }

    return Array.isArray(local)
      ? local.map(
          ({
            ownerEmail: _omit,
            websiteUrl: _omitWebsite,
            instagramUrl: _omitInstagram,
            contactPhone: _omitPhone,
            contactEmail: _omitEmail,
            budgetRange: _omitBudget,
            ...rest
          }) => ({
            ...rest,
            ...(typeof rest.founder === 'string' && rest.founder.trim()
              ? { founder: rest.founder.trim() }
              : { founder: undefined }),
            contributionDetails:
              rest.contributionSummary ?? rest.contributionDetails ?? '',
            deliverables:
              rest.deliverablesExpected ?? rest.deliverables ?? '',
          }),
        )
      : []
  }

  async getMyBrandOffer(email: string): Promise<BrandOfferPublic | null> {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail) return null

    try {
      const res = await fetchWithTimeout('/api/brand-offers/mine', {
        cache: 'no-store',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          offer?: BrandOfferPublic | null
        }
        if (data.persisted) {
          return data.offer ?? null
        }
      }
    } catch {
      // Fallback to local offers
    }

    const local = safeGetLocalJson<
      Array<BrandOfferPublic & { ownerEmail?: string }>
    >(BRAND_OFFERS_LOCAL_KEY, [])
    const matched = Array.isArray(local)
      ? local.find((o) => normalizeEmail(o.ownerEmail) === cleanEmail)
      : undefined
    if (!matched) return null
    const { ownerEmail: _omit, ...rest } = matched
    return rest
  }

  async saveBrandOffer(input: BrandOfferInput): Promise<{
    ok: boolean
    offer?: BrandOfferPublic
    error?: string
  }> {
    const cleanEmail = normalizeEmail(input.ownerEmail)
    const cleanFounder =
      typeof input.founder === 'string' && input.founder.trim()
        ? input.founder.trim().slice(0, 140)
        : null
    const cleanLogoUrl =
      typeof input.logoUrl === 'string' &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
        input.logoUrl.trim(),
      ) &&
      input.logoUrl.trim().length <= 160000
        ? input.logoUrl.trim()
        : undefined
    const cleanWebsiteUrl =
      typeof input.websiteUrl === 'string' && input.websiteUrl.trim()
        ? input.websiteUrl.trim()
        : null
    const cleanInstagramUrl =
      typeof input.instagramUrl === 'string' && input.instagramUrl.trim()
        ? input.instagramUrl.trim()
        : null
    const cleanContactPhone =
      typeof input.contactPhone === 'string' ? input.contactPhone.trim() : ''
    const cleanContactEmail =
      typeof input.contactEmail === 'string'
        ? input.contactEmail.trim().toLowerCase()
        : ''
    try {
      const res = await fetchWithTimeout('/api/brand-offers', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...input,
          ownerEmail: cleanEmail,
          founder: cleanFounder,
          logoUrl: cleanLogoUrl ?? '',
          websiteUrl: cleanWebsiteUrl,
          instagramUrl: cleanInstagramUrl,
          contactPhone: cleanContactPhone,
          contactEmail: cleanContactEmail,
        }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          ok?: boolean
          offer?: BrandOfferPublic
          error?: string
        }
        if (!res.ok) {
          return {
            ok: false,
            error: data.error ?? 'Could not publish Brand Offer.',
          }
        }
        if (data.persisted && data.offer) {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('clubfolio:brand-offers-updated'))
          }
          return { ok: true, offer: data.offer }
        }
      }
    } catch {
      // Fallback locally
    }

    const local = safeGetLocalJson<
      Array<BrandOfferPublic & { ownerEmail?: string }>
    >(BRAND_OFFERS_LOCAL_KEY, [])
    const existing = Array.isArray(local)
      ? local.find((o) => normalizeEmail(o.ownerEmail) === cleanEmail)
      : undefined
    const now = Date.now()
    const offer: BrandOfferPublic & {
      ownerEmail: string
      contactPhone: string
      contactEmail: string
    } = {
      id: existing?.id ?? createSubmissionId('BO'),
      ownerEmail: cleanEmail,
      brandName: input.brandName.trim(),
      ...(cleanFounder ? { founder: cleanFounder } : {}),
      ...(cleanLogoUrl ? { logoUrl: cleanLogoUrl } : {}),
      ...(cleanWebsiteUrl ? { websiteUrl: cleanWebsiteUrl } : {}),
      ...(cleanInstagramUrl ? { instagramUrl: cleanInstagramUrl } : {}),
      contactPhone: cleanContactPhone,
      contactEmail: cleanContactEmail,
      category: input.category,
      contributionType: input.contributionType,
      budgetRange: input.budgetRange,
      targetCities: input.targetCities,
      contributionSummary: input.contributionDetails.trim(),
      deliverablesExpected: input.deliverables.trim(),
      contributionDetails: input.contributionDetails.trim(),
      deliverables: input.deliverables.trim(),
      createdAt: existing?.createdAt ?? existing?.updatedAt ?? now,
      updatedAt: now,
    }
    const next = [
      offer,
      ...(Array.isArray(local)
        ? local.filter((o) => normalizeEmail(o.ownerEmail) !== cleanEmail)
        : []),
    ]
    safeSetLocalJson(BRAND_OFFERS_LOCAL_KEY, next)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clubfolio:brand-offers-updated'))
    }
    const {
      ownerEmail: _omit,
      contactPhone: _omitPhone,
      contactEmail: _omitEmail,
      ...publicOffer
    } = offer
    return { ok: true, offer: publicOffer }
  }

  async listMyClubPortfolios(email: string): Promise<ClubPortfolioPrivate[]> {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail) return []

    try {
      const res = await fetchWithTimeout('/api/portfolios/mine', {
        cache: 'no-store',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          clubs?: ClubPortfolioPrivate[]
        }
        if (data.persisted && Array.isArray(data.clubs)) {
          const normalized = data.clubs.map((club) => {
            const college = resolveCanonicalCollege(
              club.collegeId || club.collegeSlug,
              club.collegeName,
              club.city,
            )
            return {
              ...club,
              collegeId: college.collegeId,
              collegeSlug: college.collegeSlug,
              collegeName: college.collegeName,
              city: college.city || club.city || '',
              stream: club.stream || '',
              leadName: club.leadName || club.headName || '',
              contactEmail: club.contactEmail || club.headEmail || '',
              contactPhone: club.contactPhone || club.headPhone || '',
              eventName: club.eventName || club.eventTitle || '',
              eventTitle: club.eventTitle || club.eventName || '',
              eventSchedule: club.eventSchedule || club.eventDates || '',
              footfall: Number(club.footfall ?? club.expectedFootfall ?? 0),
              expectedFootfall: Number(
                club.expectedFootfall ?? club.footfall ?? 0,
              ),
              pastTrackRecord: club.pastTrackRecord ?? club.pastSponsors ?? '',
              brochureUrl: club.brochureUrl ?? club.deckUrl ?? '',
              deckUrl: club.deckUrl ?? club.brochureUrl ?? '',
            }
          })
          for (const club of normalized) {
            saveSessionPrivateRecord(club)
          }
          return normalized
        }
      }
    } catch {
      // Fallback to session vault
    }

    const mine: ClubPortfolioPrivate[] = []
    try {
      const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Record<
          string,
          ClubPortfolioPrivate | { portfolio?: ClubPortfolioPrivate }
        >
        for (const val of Object.values(parsed)) {
          const item =
            val && typeof val === 'object' && 'portfolio' in val && val.portfolio
              ? val.portfolio
              : (val as ClubPortfolioPrivate)
          if (
            item &&
            (normalizeEmail(item.ownerEmail) === cleanEmail ||
              normalizeEmail(item.contactEmail) === cleanEmail)
          ) {
            mine.push(item)
          }
        }
      }
    } catch {
      // Ignore storage error
    }
    return mine
  }

  async submitBrandPitch(input: ClubPitchInput): Promise<{
    ok: boolean
    pitch?: ClubPitchRecord
    error?: string
  }> {
    try {
      const res = await fetchWithTimeout('/api/brand-pitches', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(input),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          ok?: boolean
          pitch?: ClubPitchRecord
          error?: string
        }
        if (!res.ok) {
          return { ok: false, error: data.error ?? 'Could not submit pitch.' }
        }
        if (data.persisted && data.pitch) {
          return { ok: true, pitch: data.pitch }
        }
      }
    } catch {
      // Fallback locally
    }

    const pitch: ClubPitchRecord = {
      ...input,
      id: createSubmissionId('PITCH'),
      createdAt: Date.now(),
    }
    const existing = safeGetLocalJson<ClubPitchRecord[]>(
      CLUB_PITCHES_LOCAL_KEY,
      [],
    )
    safeSetLocalJson(CLUB_PITCHES_LOCAL_KEY, [
      pitch,
      ...(Array.isArray(existing) ? existing : []),
    ])
    return { ok: true, pitch }
  }
}

export const clubfolioService: ClubfolioService = new HybridPortfolioAdapter()
