import { slugifyClubName } from '../data/colleges'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type {
  AssociateClubFormValues,
  BrandNetworkFormValues,
} from '../lib/validation'
import type { BrandAccountType } from '../types/auth'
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

export interface PortfolioVerifyUnlockResult {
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
    },
  ): Promise<SubmissionReceipt<StoredBrandSubmission>>
  listClubApplications(): StoredClubSubmission[]
  listBrandInquiries(): StoredBrandSubmission[]
  listPortfolios(filter?: PortfolioFilter): Promise<ClubPortfolio[]>
  getCachedPortfolios(filter?: PortfolioFilter): ClubPortfolio[]
  findDuplicateClub(collegeSlug: string, clubName: string): ClubPortfolio | undefined
  createPortfolio(input: ClubPortfolioInput): Promise<PortfolioCreateResult>
  verifyPortfolioPasscode(
    id: string,
    passcode: string,
  ): Promise<PortfolioVerifyUnlockResult>
  updatePortfolio(input: ClubPortfolioUpdateInput): Promise<PortfolioUpdateResult>
  deletePortfolio(id: string): Promise<void>
}

interface SessionPrivateRecord {
  portfolio: ClubPortfolioPrivate
  passcodeHash: string
}

const CLUB_SUBMISSIONS_KEY = 'clubfolio:club_submissions'
const BRAND_SUBMISSIONS_KEY = 'clubfolio:brand_submissions'
/**
 * Stores ONLY sanitized non-sensitive public club metadata (id, collegeSlug, clubSlug, clubName, domainTag).
 * Never stores passcodes, contactPhone, contactEmail, leadName, or private portfolio details in localStorage.
 */
const CLUB_PORTFOLIOS_PUBLIC_KEY = 'clubfolio:club_portfolios'
const SESSION_PRIVATE_VAULT_KEY = 'clubfolio:session_private_vault'

const memoryPrivateVault = new Map<string, SessionPrivateRecord>()

function createSubmissionId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

function normalizeClubName(name: string): string {
  return name.trim().toLowerCase()
}

async function hashLocalPasscode(id: string, passcode: string): Promise<string> {
  const trimmed = passcode.trim()
  if (!trimmed) return ''
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const bytes = new TextEncoder().encode(`clubfolio-pin:${id}:${trimmed}`)
      const digest = await crypto.subtle.digest('SHA-256', bytes)
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    }
  } catch {
    // SubtleCrypto unavailable on non-secure origin fallback
  }
  let h = 2166136261
  const raw = `${id}:${trimmed}`
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `fnv:${(h >>> 0).toString(16)}`
}

function sanitizeToPublic(item: {
  id?: unknown
  collegeSlug?: unknown
  clubSlug?: unknown
  committeeSlug?: unknown
  clubName?: unknown
  domainTag?: unknown
  hasPasscode?: unknown
  createdAt?: unknown
  updatedAt?: unknown
}): ClubPortfolio {
  const clubName = typeof item.clubName === 'string' ? item.clubName : ''
  const collegeSlug = typeof item.collegeSlug === 'string' ? item.collegeSlug : ''
  const id = typeof item.id === 'string' ? item.id : ''
  const rawClubSlug = typeof item.clubSlug === 'string' ? item.clubSlug : ''
  const rawCommitteeSlug =
    typeof item.committeeSlug === 'string' ? item.committeeSlug : ''
  const resolvedSlug =
    rawClubSlug || rawCommitteeSlug || (clubName ? slugifyClubName(clubName) : '')
  return {
    id,
    collegeSlug,
    clubSlug: resolvedSlug,
    committeeSlug: rawCommitteeSlug || resolvedSlug,
    clubName,
    domainTag: typeof item.domainTag === 'string' ? item.domainTag : undefined,
    hasPasscode: typeof item.hasPasscode === 'boolean' ? item.hasPasscode : true,
    createdAt:
      typeof item.createdAt === 'string'
        ? item.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof item.updatedAt === 'string'
        ? item.updatedAt
        : new Date().toISOString(),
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

function saveSessionPrivateRecord(record: SessionPrivateRecord) {
  memoryPrivateVault.set(record.portfolio.id, record)
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    const parsed = raw ? (JSON.parse(raw) as Record<string, SessionPrivateRecord>) : {}
    parsed[record.portfolio.id] = record
    window.sessionStorage.setItem(SESSION_PRIVATE_VAULT_KEY, JSON.stringify(parsed))
  } catch {
    // Ignore storage quota errors
  }
}

function getSessionPrivateRecord(id: string): SessionPrivateRecord | undefined {
  const mem = memoryPrivateVault.get(id)
  if (mem) return mem
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as Record<string, SessionPrivateRecord>
    return parsed[id]
  } catch {
    return undefined
  }
}

function deleteSessionPrivateRecord(id: string) {
  memoryPrivateVault.delete(id)
  try {
    const raw = window.sessionStorage.getItem(SESSION_PRIVATE_VAULT_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, SessionPrivateRecord>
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
    if (filter?.collegeSlug && item.collegeSlug !== filter.collegeSlug) {
      return false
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
    },
  ): Promise<SubmissionReceipt<StoredBrandSubmission>> {
    await new Promise((resolve) => window.setTimeout(resolve, 300))

    const existing = this.listBrandInquiries()
    const record: StoredBrandSubmission = {
      ...values,
      id: createSubmissionId('BRND'),
      submittedAt: new Date().toISOString(),
    }
    safeSetLocalJson<StoredBrandSubmission[]>(BRAND_SUBMISSIONS_KEY, [
      record,
      ...existing,
    ])

    return {
      record,
      mode: 'demo-local',
      notice: values.targetClubName
        ? `Sponsorship inquiry saved for ${values.targetClubName}.`
        : 'Sponsorship inquiry saved on this device.',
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

  async listPortfolios(filter?: PortfolioFilter): Promise<ClubPortfolio[]> {
    const local = readPublicLocalList()

    try {
      const params = new URLSearchParams()
      if (filter?.collegeSlug) params.set('college', filter.collegeSlug)
      if (filter?.committeeSlug) params.set('club', filter.committeeSlug)
      const query = params.toString()
      const res = await fetch(`/api/portfolios${query ? `?${query}` : ''}`, {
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
            (data.persisted !== false) &&
            Array.isArray(data.portfolios))
        if (hasPersistedPortfolios) {
          const sanitized = normalizePortfolioArray(data)
          if (!filter?.collegeSlug && !filter?.committeeSlug) {
            writePublicLocalList(sanitized)
          }
          return filterPortfolios(sanitized, filter)
        }
      }
    } catch {
      // Fallback cleanly to sanitized localStorage
    }

    return filterPortfolios(local, filter)
  }

  async createPortfolio(
    input: ClubPortfolioInput,
  ): Promise<PortfolioCreateResult> {
    const local = readPublicLocalList()
    const normalizedInput = normalizeClubName(input.clubName)

    const localDuplicate = local.find(
      (item) =>
        item.collegeSlug === input.collegeSlug &&
        normalizeClubName(item.clubName) === normalizedInput,
    )
    if (localDuplicate) {
      return {
        ok: false,
        duplicate: localDuplicate,
        error: 'This club is already registered under the selected college.',
      }
    }

    const now = new Date().toISOString()
    const id = createSubmissionId('PORT')
    const computedClubSlug =
      input.clubSlug?.trim() || slugifyClubName(input.clubName)
    const computedCommitteeSlug =
      input.committeeSlug?.trim() || computedClubSlug

    const privatePortfolio: ClubPortfolioPrivate = {
      id,
      collegeSlug: input.collegeSlug,
      clubSlug: computedClubSlug,
      committeeSlug: computedCommitteeSlug,
      clubName: input.clubName.trim(),
      domainTag: input.domainTag,
      hasPasscode: Boolean(input.passcode?.trim()),
      leadName: input.leadName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      eventTitle: input.eventTitle,
      eventSchedule: input.eventSchedule,
      expectedFootfall: input.expectedFootfall,
      targetAudience: input.targetAudience,
      sponsorshipTiers: input.sponsorshipTiers,
      pastTrackRecord: input.pastTrackRecord,
      deckUrl: input.deckUrl,
      createdAt: now,
      updatedAt: now,
    }

    const passcodeHash = await hashLocalPasscode(id, input.passcode ?? '')

    try {
      const res = await fetch('/api/portfolios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...privatePortfolio,
          passcode: input.passcode?.trim(),
        }),
      })
      const contentType = res.headers.get('content-type') ?? ''

      if (res.status === 409 && contentType.includes('application/json')) {
        const errData = (await res.json()) as {
          existingPortfolio?: ClubPortfolio
        }
        return {
          ok: false,
          duplicate: errData.existingPortfolio
            ? sanitizeToPublic(errData.existingPortfolio)
            : undefined,
          error: 'This club is already registered under the selected college.',
        }
      }

      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolioPrivate
        }
        if (data.persisted && data.portfolio) {
          writePublicLocalList([sanitizeToPublic(data.portfolio), ...local])
          saveSessionPrivateRecord({
            portfolio: data.portfolio,
            passcodeHash,
          })
          emitPortfolioUpdate()
          return {
            ok: true,
            receipt: {
              record: data.portfolio,
              mode: 'cloud-api',
              notice: 'Club registered and portfolio published.',
            },
          }
        }
      }
    } catch {
      // Fall back cleanly to local sanitized public + session private vault
    }

    writePublicLocalList([sanitizeToPublic(privatePortfolio), ...local])
    saveSessionPrivateRecord({
      portfolio: privatePortfolio,
      passcodeHash,
    })
    emitPortfolioUpdate()

    return {
      ok: true,
      receipt: {
        record: privatePortfolio,
        mode: 'demo-local',
        notice: 'Club registered and portfolio published locally.',
      },
    }
  }

  async verifyPortfolioPasscode(
    id: string,
    passcode: string,
  ): Promise<PortfolioVerifyUnlockResult> {
    const trimmed = passcode.trim()
    if (!trimmed) {
      return { ok: false, error: 'Enter the Club Management Passcode.' }
    }

    try {
      const res = await fetch('/api/portfolios/verify-passcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id, passcode: trimmed }),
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
            return { ok: true, portfolio: data.portfolio }
          }
          return {
            ok: false,
            error:
              data.error ??
              'Incorrect club management passcode. Please verify with the previous club head.',
          }
        }
      }
    } catch {
      // Fallback to session vault verification
    }

    const sessionRecord = getSessionPrivateRecord(id)
    if (!sessionRecord) {
      return {
        ok: false,
        error:
          'Unable to verify this club record locally. Please connect to the server or register again on this session.',
      }
    }

    const enteredHash = await hashLocalPasscode(id, trimmed)
    if (sessionRecord.passcodeHash && sessionRecord.passcodeHash !== enteredHash) {
      return {
        ok: false,
        error:
          'Incorrect club management passcode. Please verify with the previous club head.',
      }
    }

    return { ok: true, portfolio: sessionRecord.portfolio }
  }

  async updatePortfolio(
    input: ClubPortfolioUpdateInput,
  ): Promise<PortfolioUpdateResult> {
    const local = readPublicLocalList()

    try {
      const res = await fetch(
        `/api/portfolios/${encodeURIComponent(input.id)}`,
        {
          method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(input),
      })
      const contentType = res.headers.get('content-type') ?? ''

      if (res.status === 401 && contentType.includes('application/json')) {
        const errData = (await res.json()) as { error?: string }
        return {
          ok: false,
          error: errData.error ?? 'Incorrect club management passcode.',
        }
      }

      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolioPrivate
        }
        if (data.persisted && data.portfolio) {
          const nextHash = await hashLocalPasscode(
            data.portfolio.id,
            input.newPasscode?.trim() || input.currentPasscode,
          )
          writePublicLocalList([
            sanitizeToPublic(data.portfolio),
            ...local.filter((item) => item.id !== input.id),
          ])
          saveSessionPrivateRecord({
            portfolio: data.portfolio,
            passcodeHash: nextHash,
          })
          emitPortfolioUpdate()
          return {
            ok: true,
            receipt: {
              record: data.portfolio,
              mode: 'cloud-api',
              notice: 'Club leadership & upcoming event portfolio updated.',
            },
          }
        }
      }
    } catch {
      // Fallback to session vault update
    }

    const existing = getSessionPrivateRecord(input.id)
    if (!existing) {
      return {
        ok: false,
        error: 'Club record could not be verified on this device.',
      }
    }

    const currentHash = await hashLocalPasscode(
      input.id,
      input.currentPasscode.trim(),
    )
    if (existing.passcodeHash && existing.passcodeHash !== currentHash) {
      return {
        ok: false,
        error: 'Incorrect club management passcode.',
      }
    }

    const updatedPrivate: ClubPortfolioPrivate = {
      ...existing.portfolio,
      domainTag: input.domainTag ?? existing.portfolio.domainTag,
      leadName: input.leadName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      eventTitle: input.eventTitle,
      eventSchedule: input.eventSchedule,
      expectedFootfall: input.expectedFootfall,
      targetAudience: input.targetAudience,
      sponsorshipTiers: input.sponsorshipTiers,
      pastTrackRecord: input.pastTrackRecord,
      deckUrl: input.deckUrl,
      updatedAt: new Date().toISOString(),
    }

    const nextHash = input.newPasscode?.trim()
      ? await hashLocalPasscode(input.id, input.newPasscode.trim())
      : existing.passcodeHash

    writePublicLocalList([
      sanitizeToPublic(updatedPrivate),
      ...local.filter((item) => item.id !== input.id),
    ])
    saveSessionPrivateRecord({
      portfolio: updatedPrivate,
      passcodeHash: nextHash,
    })
    emitPortfolioUpdate()

    return {
      ok: true,
      receipt: {
        record: updatedPrivate,
        mode: 'demo-local',
        notice: 'Club leadership & event portfolio updated locally.',
      },
    }
  }

  async deletePortfolio(id: string): Promise<void> {
    const local = readPublicLocalList()
    writePublicLocalList(local.filter((item) => item.id !== id))
    deleteSessionPrivateRecord(id)
    emitPortfolioUpdate()

    try {
      await fetch(`/api/portfolios?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })
    } catch {
      // Local delete already applied
    }
  }
}

export const clubfolioService: ClubfolioService = new HybridPortfolioAdapter()
