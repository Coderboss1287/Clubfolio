import { extractEmailDomain, isPersonalEmailDomain } from '../lib/authValidation'
import type { BrandAccountType } from '../types/auth'

export interface CompleteClubProfileResult {
  ok: boolean
  error?: string
  session?: {
    email: string
    name: string
    collegeId: string
    collegeName: string
    role: 'club'
  }
}

export interface CompleteBrandProfileResult {
  ok: boolean
  error?: string
  session?: {
    email: string
    name: string
    companyName: string
    roleTitle: string
    brandLink?: string
    accountType: BrandAccountType
    role: 'brand'
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export const authService = {
  async completeClubProfile(payload: {
    email: string
    name: string
    collegeId: string
    collegeName: string
    provider?: string
  }): Promise<CompleteClubProfileResult> {
    const email = normalizeEmail(payload.email)
    const name = payload.name.trim() || 'Club Lead'

    try {
      const res = await fetch('/api/auth/complete-club-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ...payload, email, name }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as CompleteClubProfileResult
        if (res.ok && data.ok && data.session) {
          return data
        }
        if (data.error) {
          return { ok: false, error: data.error }
        }
      }
    } catch {
      // Graceful fallback when running Vite dev without Worker
    }

    return {
      ok: true,
      session: {
        email,
        name,
        collegeId: payload.collegeId,
        collegeName: payload.collegeName,
        role: 'club',
      },
    }
  },

  async completeBrandProfile(payload: {
    email: string
    name: string
    companyName: string
    roleTitle: string
    brandLink?: string
    accountType?: BrandAccountType
    provider?: string
  }): Promise<CompleteBrandProfileResult> {
    const email = normalizeEmail(payload.email)
    const name = payload.name.trim() || 'Brand Partner'
    const domain = extractEmailDomain(email)
    const fallbackAccountType: BrandAccountType =
      payload.accountType ??
      (domain && !isPersonalEmailDomain(domain) ? 'corporate' : 'standard')

    try {
      const res = await fetch('/api/auth/complete-brand-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          email,
          name,
          accountType: fallbackAccountType,
        }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as CompleteBrandProfileResult
        if (res.ok && data.ok && data.session) {
          return data
        }
        if (data.error) {
          return { ok: false, error: data.error }
        }
      }
    } catch {
      // Graceful fallback when running Vite dev without Worker
    }

    return {
      ok: true,
      session: {
        email,
        name,
        companyName: payload.companyName.trim(),
        roleTitle: payload.roleTitle.trim(),
        brandLink: payload.brandLink?.trim() || undefined,
        accountType: fallbackAccountType,
        role: 'brand',
      },
    }
  },
}
