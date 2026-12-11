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
  receipt?: SubmissionReceipt<ClubPortfolio>
  duplicate?: ClubPortfolio
  error?: string
}

export interface PortfolioUpdateResult {
  ok: boolean
  receipt?: SubmissionReceipt<ClubPortfolio>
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
  ): Promise<{ ok: boolean; error?: string }>
  updatePortfolio(input: ClubPortfolioUpdateInput): Promise<PortfolioUpdateResult>
  deletePortfolio(id: string): Promise<void>
}

interface StoredClubPortfolio extends ClubPortfolio {
  passcode?: string
}

const CLUB_SUBMISSIONS_KEY = 'clubfolio:club_submissions'
const BRAND_SUBMISSIONS_KEY = 'clubfolio:brand_submissions'
const CLUB_PORTFOLIOS_KEY = 'clubfolio:club_portfolios'

function createSubmissionId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

function normalizeClubName(name: string): string {
  return name.trim().toLowerCase()
}

function toPublicPortfolio(record: StoredClubPortfolio): ClubPortfolio {
  const { passcode, ...rest } = record
  return {
    ...rest,
    hasPasscode: Boolean((passcode && passcode.length > 0) || record.hasPasscode),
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
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    return filterPortfolios(local.map(toPublicPortfolio), filter)
  }

  findDuplicateClub(
    collegeSlug: string,
    clubName: string,
  ): ClubPortfolio | undefined {
    const normalized = normalizeClubName(clubName)
    if (!collegeSlug || !normalized) return undefined
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const match = local.find(
      (item) =>
        item.collegeSlug === collegeSlug &&
        normalizeClubName(item.clubName) === normalized,
    )
    return match ? toPublicPortfolio(match) : undefined
  }

  async listPortfolios(filter?: PortfolioFilter): Promise<ClubPortfolio[]> {
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])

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
          portfolios?: ClubPortfolio[]
        }
        if (data.persisted && Array.isArray(data.portfolios)) {
          if (!filter?.collegeSlug && !filter?.committeeSlug) {
            // Preserve local passcode metadata while syncing server records
            const localPasscodes = new Map<string, string>()
            for (const entry of local) {
              if (entry.passcode) localPasscodes.set(entry.id, entry.passcode)
            }
            const merged: StoredClubPortfolio[] = data.portfolios.map((item) => ({
              ...item,
              passcode: localPasscodes.get(item.id),
            }))
            safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, merged)
          }
          return data.portfolios
        }
      }
    } catch {
      // Fallback cleanly to localStorage
    }

    return filterPortfolios(local.map(toPublicPortfolio), filter)
  }

  async createPortfolio(
    input: ClubPortfolioInput,
  ): Promise<PortfolioCreateResult> {
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const normalizedInput = normalizeClubName(input.clubName)

    const localDuplicate = local.find(
      (item) =>
        item.collegeSlug === input.collegeSlug &&
        normalizeClubName(item.clubName) === normalizedInput,
    )
    if (localDuplicate) {
      return {
        ok: false,
        duplicate: toPublicPortfolio(localDuplicate),
        error: 'This club is already registered under the selected college.',
      }
    }

    const now = new Date().toISOString()
    const computedClubSlug =
      input.clubSlug?.trim() || slugifyClubName(input.clubName)
    const computedCommitteeSlug =
      input.committeeSlug?.trim() || computedClubSlug

    const storedRecord: StoredClubPortfolio = {
      ...input,
      id: createSubmissionId('PORT'),
      clubSlug: computedClubSlug,
      committeeSlug: computedCommitteeSlug,
      clubName: input.clubName.trim(),
      hasPasscode: Boolean(input.passcode?.trim()),
      createdAt: now,
      updatedAt: now,
    }

    try {
      const res = await fetch('/api/portfolios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(storedRecord),
      })
      const contentType = res.headers.get('content-type') ?? ''

      if (res.status === 409 && contentType.includes('application/json')) {
        const errData = (await res.json()) as {
          existingPortfolio?: ClubPortfolio
        }
        return {
          ok: false,
          duplicate: errData.existingPortfolio,
          error: 'This club is already registered under the selected college.',
        }
      }

      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolio
        }
        if (data.persisted && data.portfolio) {
          const syncedRecord: StoredClubPortfolio = {
            ...data.portfolio,
            passcode: input.passcode?.trim(),
          }
          safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [
            syncedRecord,
            ...local,
          ])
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
      // Fall back to local persistence
    }

    safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [
      storedRecord,
      ...local,
    ])
    emitPortfolioUpdate()

    return {
      ok: true,
      receipt: {
        record: toPublicPortfolio(storedRecord),
        mode: 'demo-local',
        notice: 'Club registered and portfolio published locally.',
      },
    }
  }

  async verifyPortfolioPasscode(
    id: string,
    passcode: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const trimmed = passcode.trim()
    if (!trimmed) {
      return { ok: false, error: 'Enter the Club Management Passcode.' }
    }

    try {
      const res = await fetch('/api/portfolios/verify', {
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
          error?: string
        }
        if (data.persisted) {
          return {
            ok: Boolean(data.verified),
            error: data.error,
          }
        }
      }
    } catch {
      // Fallback to local passcode verification
    }

    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const existing = local.find((item) => item.id === id)
    if (!existing) {
      return { ok: false, error: 'Selected club record was not found.' }
    }

    if (existing.passcode && existing.passcode !== trimmed) {
      return {
        ok: false,
        error: 'Incorrect club management passcode. Please verify with the previous club head.',
      }
    }

    return { ok: true }
  }

  async updatePortfolio(
    input: ClubPortfolioUpdateInput,
  ): Promise<PortfolioUpdateResult> {
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const existing = local.find((item) => item.id === input.id)

    try {
      const res = await fetch('/api/portfolios', {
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
          portfolio?: ClubPortfolio
        }
        if (data.persisted && data.portfolio) {
          const nextPasscode =
            input.newPasscode?.trim() || existing?.passcode || input.currentPasscode
          const nextStored: StoredClubPortfolio = {
            ...data.portfolio,
            passcode: nextPasscode,
          }
          safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [
            nextStored,
            ...local.filter((item) => item.id !== input.id),
          ])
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
      // Fallback to local update
    }

    if (!existing) {
      return { ok: false, error: 'Club record not found locally.' }
    }

    if (existing.passcode && existing.passcode !== input.currentPasscode.trim()) {
      return {
        ok: false,
        error: 'Incorrect club management passcode.',
      }
    }

    const updatedRecord: StoredClubPortfolio = {
      ...existing,
      domainTag: input.domainTag ?? existing.domainTag,
      leadName: input.leadName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      passcode:
        input.newPasscode?.trim() || existing.passcode || input.currentPasscode,
      hasPasscode: true,
      eventTitle: input.eventTitle,
      eventSchedule: input.eventSchedule,
      expectedFootfall: input.expectedFootfall,
      targetAudience: input.targetAudience,
      sponsorshipTiers: input.sponsorshipTiers,
      pastTrackRecord: input.pastTrackRecord,
      deckUrl: input.deckUrl,
      updatedAt: new Date().toISOString(),
    }

    safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [
      updatedRecord,
      ...local.filter((item) => item.id !== input.id),
    ])
    emitPortfolioUpdate()

    return {
      ok: true,
      receipt: {
        record: toPublicPortfolio(updatedRecord),
        mode: 'demo-local',
        notice: 'Club leadership & event portfolio updated locally.',
      },
    }
  }

  async deletePortfolio(id: string): Promise<void> {
    const local = safeGetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const nextLocal = local.filter((item) => item.id !== id)
    safeSetLocalJson<StoredClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, nextLocal)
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
