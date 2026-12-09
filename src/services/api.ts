import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type {
  AssociateClubFormValues,
  BrandNetworkFormValues,
} from '../lib/validation'

export interface StoredClubSubmission extends AssociateClubFormValues {
  id: string
  submittedAt: string
}

export interface StoredBrandSubmission extends BrandNetworkFormValues {
  id: string
  submittedAt: string
}

export interface SubmissionReceipt<T> {
  record: T
  mode: 'demo-local'
  notice: string
}

export interface ClubfolioService {
  submitClubApplication(
    values: AssociateClubFormValues,
  ): Promise<SubmissionReceipt<StoredClubSubmission>>
  submitBrandInquiry(
    values: BrandNetworkFormValues,
  ): Promise<SubmissionReceipt<StoredBrandSubmission>>
  listClubApplications(): StoredClubSubmission[]
  listBrandInquiries(): StoredBrandSubmission[]
}

const CLUB_SUBMISSIONS_KEY = 'clubfolio:club_submissions'
const BRAND_SUBMISSIONS_KEY = 'clubfolio:brand_submissions'

function createSubmissionId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

/**
 * LocalStorageAdapter keeps demo submissions purely on the user's device.
 * TODO: Replace this adapter with an authenticated REST API client when
 * Clubfolio's backend endpoint is connected.
 */
class LocalStorageAdapter implements ClubfolioService {
  async submitClubApplication(
    values: AssociateClubFormValues,
  ): Promise<SubmissionReceipt<StoredClubSubmission>> {
    // Brief async delay so button loading state is observable and intentional
    await new Promise((resolve) => window.setTimeout(resolve, 420))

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
        'Saved on this device (demo mode). Nothing has been sent to a server yet.',
    }
  }

  async submitBrandInquiry(
    values: BrandNetworkFormValues,
  ): Promise<SubmissionReceipt<StoredBrandSubmission>> {
    await new Promise((resolve) => window.setTimeout(resolve, 420))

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
      notice:
        'Saved on this device (demo mode). Nothing has been sent to a server yet.',
    }
  }

  listClubApplications(): StoredClubSubmission[] {
    return safeGetLocalJson<StoredClubSubmission[]>(CLUB_SUBMISSIONS_KEY, [])
  }

  listBrandInquiries(): StoredBrandSubmission[] {
    return safeGetLocalJson<StoredBrandSubmission[]>(BRAND_SUBMISSIONS_KEY, [])
  }
}

export const clubfolioService: ClubfolioService = new LocalStorageAdapter()
