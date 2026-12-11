import { slugifyClubName } from '../data/colleges'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type {
  AssociateClubFormValues,
  BrandNetworkFormValues,
} from '../lib/validation'
import type { ClubPortfolio, ClubPortfolioInput } from '../types/portfolio'

export interface StoredClubSubmission extends AssociateClubFormValues {
  id: string
  submittedAt: string
}

export interface StoredBrandSubmission extends BrandNetworkFormValues {
  id: string
  submittedAt: string
  targetPortfolioId?: string
  targetClubName?: string
  targetEventTitle?: string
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

export interface ClubfolioService {
  submitClubApplication(
    values: AssociateClubFormValues,
  ): Promise<SubmissionReceipt<StoredClubSubmission>>
  submitBrandInquiry(
    values: BrandNetworkFormValues & {
      targetPortfolioId?: string
      targetClubName?: string
      targetEventTitle?: string
    },
  ): Promise<SubmissionReceipt<StoredBrandSubmission>>
  listClubApplications(): StoredClubSubmission[]
  listBrandInquiries(): StoredBrandSubmission[]
  listPortfolios(filter?: PortfolioFilter): Promise<ClubPortfolio[]>
  getCachedPortfolios(filter?: PortfolioFilter): ClubPortfolio[]
  savePortfolio(
    input: ClubPortfolioInput,
    existingId?: string,
  ): Promise<SubmissionReceipt<ClubPortfolio>>
  deletePortfolio(id: string): Promise<void>
}

const CLUB_SUBMISSIONS_KEY = 'clubfolio:club_submissions'
const BRAND_SUBMISSIONS_KEY = 'clubfolio:brand_submissions'
const CLUB_PORTFOLIOS_KEY = 'clubfolio:club_portfolios'

function createSubmissionId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

function filterPortfolios(
  items: ClubPortfolio[],
  filter?: PortfolioFilter,
): ClubPortfolio[] {
  return items.filter((item) => {
    if (filter?.collegeSlug && item.collegeSlug !== filter.collegeSlug) {
      return false
    }
    if (filter?.committeeSlug && item.committeeSlug !== filter.committeeSlug) {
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
        'Saved on this device. Use Portfolio Builder to publish your event deck for brands.',
    }
  }

  async submitBrandInquiry(
    values: BrandNetworkFormValues & {
      targetPortfolioId?: string
      targetClubName?: string
      targetEventTitle?: string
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
    const local = safeGetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    return filterPortfolios(local, filter)
  }

  async listPortfolios(filter?: PortfolioFilter): Promise<ClubPortfolio[]> {
    const local = safeGetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])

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
          // Merge server results with any local-only records when listing full set
          if (!filter?.collegeSlug && !filter?.committeeSlug) {
            safeSetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, data.portfolios)
          }
          return data.portfolios
        }
      }
    } catch {
      // Fallback cleanly to localStorage
    }

    return filterPortfolios(local, filter)
  }

  async savePortfolio(
    input: ClubPortfolioInput,
    existingId?: string,
  ): Promise<SubmissionReceipt<ClubPortfolio>> {
    const now = new Date().toISOString()
    const local = safeGetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const existingRecord = existingId
      ? local.find((item) => item.id === existingId)
      : undefined

    const computedClubSlug =
      input.clubSlug?.trim() || slugifyClubName(input.clubName)
    const computedCommitteeSlug =
      input.committeeSlug?.trim() || computedClubSlug

    const record: ClubPortfolio = {
      ...input,
      id: existingId ?? createSubmissionId('PORT'),
      clubSlug: computedClubSlug,
      committeeSlug: computedCommitteeSlug,
      createdAt: existingRecord?.createdAt ?? now,
      updatedAt: now,
    }

    const nextLocal = existingId
      ? [record, ...local.filter((item) => item.id !== existingId)]
      : [record, ...local]

    safeSetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, nextLocal)
    emitPortfolioUpdate()

    try {
      const res = await fetch('/api/portfolios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(record),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as {
          persisted?: boolean
          portfolio?: ClubPortfolio
        }
        if (data.persisted && data.portfolio) {
          return {
            record: data.portfolio,
            mode: 'cloud-api',
            notice: existingId
              ? 'Club portfolio updated and synced.'
              : 'Club portfolio published and synced.',
          }
        }
      }
    } catch {
      // Saved locally when offline / dev server
    }

    return {
      record,
      mode: 'demo-local',
      notice: existingId
        ? 'Club portfolio updated and saved locally.'
        : 'Club portfolio published and saved locally.',
    }
  }

  async deletePortfolio(id: string): Promise<void> {
    const local = safeGetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, [])
    const nextLocal = local.filter((item) => item.id !== id)
    safeSetLocalJson<ClubPortfolio[]>(CLUB_PORTFOLIOS_KEY, nextLocal)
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
