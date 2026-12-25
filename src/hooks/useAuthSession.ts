import { useCallback, useEffect, useState } from 'react'
import {
  fetchWithTimeout,
  READ_TIMEOUT_MS,
  WRITE_TIMEOUT_MS,
} from '../lib/fetchWithTimeout'
import { extractEmailDomain, inferCompanyName, isPersonalEmailDomain } from '../lib/authValidation'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type { BrandAccountType, BrandSession, ClubSession } from '../types/auth'

export const UNIFIED_SESSION_KEY = 'clubfolio_user_session'
// Legacy per-role keys retained strictly for one-time migration & global cleanup on logout
export const BRAND_SESSION_KEY = 'clubfolio_brand_session'
export const LEGACY_BRAND_SESSION_KEY = 'clubfolio:brand_session'
export const CLUB_SESSION_KEY = 'clubfolio_club_session'
export const LEGACY_CLUB_SESSION_KEY = 'clubfolio:club_session'
const AUTH_EVENT = 'clubfolio:auth-updated'

export interface UnifiedUserSession {
  email: string
  name: string
  /** Optional entry/signup role metadata from server; never used to lock portal access. */
  role: 'brand' | 'club'
  provider?: string
  collegeId?: string
  collegeName?: string
  companyName?: string
  companyDomain?: string
  roleTitle?: string
  brandLink?: string
  accountType?: BrandAccountType
  verified: true
  loggedInAt: string
}

interface RawSessionShape {
  kind?: string
  role?: string
  name?: string
  email?: string
  studentName?: string
  studentEmail?: string
  collegeId?: string
  collegeName?: string
  college?: { id?: string; name?: string }
  companyName?: string
  companyDomain?: string
  designation?: string
  roleTitle?: string
  brandLink?: string
  accountType?: string
  provider?: string
  verified?: boolean
  loggedInAt?: string
}

let authEpoch = 0
let inFlightServerCheck: Promise<{
  known: boolean
  authenticated: boolean
  email?: string
  name?: string
  role?: 'brand' | 'club'
  user: ServerAuthUser | null
}> | null = null

function removeLegacyRoleKeys() {
  try {
    window.localStorage.removeItem(BRAND_SESSION_KEY)
    window.localStorage.removeItem(LEGACY_BRAND_SESSION_KEY)
    window.localStorage.removeItem(CLUB_SESSION_KEY)
    window.localStorage.removeItem(LEGACY_CLUB_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

function normalizeUnifiedSession(raw: RawSessionShape | null): UnifiedUserSession | null {
  if (!raw || typeof raw !== 'object') return null
  const email = (raw.email ?? raw.studentEmail ?? '').trim().toLowerCase()
  const rawName = (raw.name ?? raw.studentName ?? raw.companyName ?? '').trim()
  if (!email && !rawName) return null

  const domain = extractEmailDomain(email)
  const isStandard = !domain || isPersonalEmailDomain(domain)
  const accountType: BrandAccountType =
    raw.accountType === 'corporate' || (!isStandard && raw.accountType !== 'standard')
      ? 'corporate'
      : 'standard'
  const name = rawName || email.split('@')[0] || 'Account'
  const companyName =
    (raw.companyName ?? '').trim() || (!isStandard ? inferCompanyName(domain) : name)
  const role: 'brand' | 'club' =
    raw.role === 'brand' || raw.kind === 'brand' ? 'brand' : 'club'
  const collegeId = (raw.collegeId ?? raw.college?.id ?? '').trim() || undefined
  const collegeName =
    (raw.collegeName ?? raw.college?.name ?? '').trim() || undefined

  return {
    email,
    name,
    role,
    provider: raw.provider,
    collegeId,
    collegeName,
    companyName,
    companyDomain: isStandard ? '' : domain,
    roleTitle: (raw.roleTitle ?? raw.designation ?? '').trim() || undefined,
    brandLink: raw.brandLink?.trim() || undefined,
    accountType,
    verified: true,
    loggedInAt: raw.loggedInAt || new Date().toISOString(),
  }
}

function readUnifiedSession(): UnifiedUserSession | null {
  const unified = safeGetLocalJson<RawSessionShape | null>(UNIFIED_SESSION_KEY, null)
  const normalizedUnified = normalizeUnifiedSession(unified)
  if (normalizedUnified) return normalizedUnified

  // One-time read fallback from legacy split keys (migrated once server verifies cookie)
  const legacyBrand = safeGetLocalJson<RawSessionShape | null>(BRAND_SESSION_KEY, null)
    ?? safeGetLocalJson<RawSessionShape | null>(LEGACY_BRAND_SESSION_KEY, null)
  const legacyClub = safeGetLocalJson<RawSessionShape | null>(CLUB_SESSION_KEY, null)
    ?? safeGetLocalJson<RawSessionShape | null>(LEGACY_CLUB_SESSION_KEY, null)
  return normalizeUnifiedSession(legacyBrand) ?? normalizeUnifiedSession(legacyClub)
}

function projectBrandSession(user: UnifiedUserSession | null): BrandSession | null {
  if (!user) return null
  const designation = user.roleTitle ?? ''
  return {
    kind: 'brand',
    role: 'brand',
    name: user.name || 'Brand Partner',
    designation,
    roleTitle: designation,
    email: user.email,
    companyName: user.companyName || user.name || 'Brand Partner',
    companyDomain: user.companyDomain ?? '',
    accountType: user.accountType ?? 'standard',
    brandLink: user.brandLink,
    verified: true,
    loggedInAt: user.loggedInAt,
  }
}

function projectClubSession(user: UnifiedUserSession | null): ClubSession | null {
  if (!user) return null
  const name = user.name || 'Club Lead'
  return {
    kind: 'club',
    role: 'club',
    name,
    email: user.email,
    studentName: name,
    collegeId: user.collegeId,
    collegeName: user.collegeName,
    studentEmail: user.email,
    verified: true,
    loggedInAt: user.loggedInAt,
  }
}

function emitAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT))
  }
}

function writeUnifiedSession(session: UnifiedUserSession): UnifiedUserSession {
  safeSetLocalJson(UNIFIED_SESSION_KEY, session)
  removeLegacyRoleKeys()
  emitAuthChange()
  return session
}

export function clearStoredBrandSession() {
  clearUnifiedSession()
}

export function clearStoredClubSession() {
  clearUnifiedSession()
}

export function clearUnifiedSession() {
  authEpoch += 1
  inFlightServerCheck = null
  try {
    window.localStorage.removeItem(UNIFIED_SESSION_KEY)
    window.localStorage.removeItem('clubfolio:brand_offers_local')
    window.localStorage.removeItem('clubfolio:club_pitches_local')
    window.sessionStorage.removeItem('clubfolio:session_private_vault')
  } catch {
    // Ignore storage errors
  }
  removeLegacyRoleKeys()
  emitAuthChange()
}

export function setStoredBrandSession(
  session: Omit<BrandSession, 'role' | 'roleTitle'> & {
    role?: 'brand'
    roleTitle?: string
  },
): BrandSession {
  const unified = normalizeUnifiedSession({
    ...session,
    kind: 'brand',
    role: 'brand',
    roleTitle: session.roleTitle ?? session.designation,
  })!
  writeUnifiedSession(unified)
  return projectBrandSession(unified)!
}

export function setStoredClubSession(
  session: Omit<ClubSession, 'role' | 'name' | 'email'> & {
    role?: 'club'
    name?: string
    email?: string
  },
): ClubSession {
  const unified = normalizeUnifiedSession({
    ...session,
    kind: 'club',
    role: 'club',
    name: session.name ?? session.studentName,
    email: session.email ?? session.studentEmail,
  })!
  writeUnifiedSession(unified)
  return projectClubSession(unified)!
}

export interface ServerAuthUser {
  email: string
  name: string
  role: 'brand' | 'club'
  provider?: string
  collegeId?: string
  collegeName?: string
  companyName?: string
  roleTitle?: string
  brandLink?: string
  accountType?: string
}

export async function fetchServerSession(force = false): Promise<{
  known: boolean
  authenticated: boolean
  email?: string
  name?: string
  role?: 'brand' | 'club'
  user: ServerAuthUser | null
}> {
  if (!force && inFlightServerCheck) {
    return inFlightServerCheck
  }

  const requestPromise = (async () => {
    try {
      const res = await fetchWithTimeout(
        '/api/auth/me',
        {
          cache: 'no-store',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        },
        READ_TIMEOUT_MS,
      )
      const contentType = res.headers.get('content-type') ?? ''
      if (!res.ok || !contentType.includes('application/json')) {
        return {
          known: false,
          authenticated: false,
          user: null,
        }
      }
      const data = (await res.json()) as {
        authenticated?: boolean
        email?: string
        name?: string
        role?: 'brand' | 'club'
        user?: ServerAuthUser | null
      }
      return {
        known: true,
        authenticated: Boolean(data.authenticated && data.user),
        email: data.email ?? data.user?.email,
        name: data.name ?? data.user?.name,
        role: data.role ?? data.user?.role,
        user: data.user ?? null,
      }
    } catch {
      return {
        known: false,
        authenticated: false,
        user: null,
      }
    }
  })()

  inFlightServerCheck = requestPromise
  void requestPromise.finally(() => {
    if (inFlightServerCheck === requestPromise) {
      inFlightServerCheck = null
    }
  })
  return requestPromise
}

export function applyServerUserToStorage(user: ServerAuthUser): {
  user: UnifiedUserSession | null
  brandSession: BrandSession | null
  clubSession: ClubSession | null
} {
  const unified = normalizeUnifiedSession({
    email: user.email,
    name: user.name,
    role: user.role === 'brand' ? 'brand' : 'club',
    provider: user.provider,
    collegeId: user.collegeId,
    collegeName: user.collegeName,
    companyName: user.companyName,
    roleTitle: user.roleTitle,
    brandLink: user.brandLink,
    accountType: user.accountType,
    verified: true,
    loggedInAt: new Date().toISOString(),
  })
  if (!unified) {
    return { user: null, brandSession: null, clubSession: null }
  }
  writeUnifiedSession(unified)
  return {
    user: unified,
    brandSession: projectBrandSession(unified),
    clubSession: projectClubSession(unified),
  }
}

export function useAuthSession() {
  const [user, setUser] = useState<UnifiedUserSession | null>(readUnifiedSession)
  const [isLoading, setIsLoading] = useState<boolean>(() => readUnifiedSession() === null)

  useEffect(() => {
    let active = true
    const sync = () => {
      setUser(readUnifiedSession())
    }
    window.addEventListener(AUTH_EVENT, sync)
    window.addEventListener('storage', sync)

    const epochAtStart = authEpoch
    void fetchServerSession().then((result) => {
      if (!active || epochAtStart !== authEpoch) return
      if (!result.known) {
        setIsLoading(false)
        return
      }
      if (result.authenticated && result.user) {
        const applied = applyServerUserToStorage(result.user)
        setUser(applied.user)
      } else {
        clearUnifiedSession()
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => {
      active = false
      window.removeEventListener(AUTH_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const saveBrandSession = useCallback(
    (
      session: Omit<BrandSession, 'role' | 'roleTitle'> & {
        role?: 'brand'
        roleTitle?: string
      },
    ) => {
      setStoredBrandSession(session)
      setUser(readUnifiedSession())
    },
    [],
  )

  const saveClubSession = useCallback(
    (
      session: Omit<ClubSession, 'role' | 'name' | 'email'> & {
        role?: 'club'
        name?: string
        email?: string
      },
    ) => {
      setStoredClubSession(session)
      setUser(readUnifiedSession())
    },
    [],
  )

  const signOut = useCallback(() => {
    clearUnifiedSession()
    setUser(null)
    void fetchWithTimeout(
      '/api/auth/logout',
      { method: 'POST', credentials: 'include' },
      READ_TIMEOUT_MS,
    ).catch(() => {})
  }, [])

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetchWithTimeout(
        '/api/account',
        {
          method: 'DELETE',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        },
        WRITE_TIMEOUT_MS,
      )
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        return { ok: false, error: data.error || 'Could not delete account.' }
      }
      clearUnifiedSession()
      try {
        window.localStorage.removeItem('clubfolio_cookie_consent')
        window.localStorage.removeItem('clubfolio_comm_prefs')
        window.localStorage.removeItem('clubfolio:club_portfolios')
      } catch {
        // Ignore storage cleanup error
      }
      setUser(null)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error && err.name === 'RequestTimeoutError'
            ? err.message
            : 'Network error deleting account.',
      }
    }
  }, [])

  const brandSession = projectBrandSession(user)
  const clubSession = projectClubSession(user)

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    brandSession,
    clubSession,
    saveBrandSession,
    saveClubSession,
    signOut,
    // Both aliases trigger the single global sign-out across both portals.
    signOutBrand: signOut,
    signOutClub: signOut,
    deleteAccount,
  }
}
