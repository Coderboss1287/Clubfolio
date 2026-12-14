import { useCallback, useEffect, useState } from 'react'
import { COLLEGES } from '../data/colleges'
import { extractEmailDomain, inferCompanyName, isPersonalEmailDomain } from '../lib/authValidation'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type { BrandAccountType, BrandSession, ClubSession } from '../types/auth'

export const BRAND_SESSION_KEY = 'clubfolio_brand_session'
export const LEGACY_BRAND_SESSION_KEY = 'clubfolio:brand_session'
export const CLUB_SESSION_KEY = 'clubfolio_club_session'
export const LEGACY_CLUB_SESSION_KEY = 'clubfolio:club_session'
const AUTH_EVENT = 'clubfolio:auth-updated'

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
  verified?: boolean
  loggedInAt?: string
}

function normalizeBrandSession(raw: RawSessionShape | null): BrandSession | null {
  if (!raw || typeof raw !== 'object') return null
  if (raw.kind && raw.kind !== 'brand' && raw.role !== 'brand') return null
  const email = (raw.email ?? '').trim().toLowerCase()
  const companyName = (raw.companyName ?? '').trim()
  if (!email && !companyName) return null
  const designation = (raw.designation ?? raw.roleTitle ?? '').trim()
  return {
    kind: 'brand',
    role: 'brand',
    name: (raw.name ?? '').trim() || 'Brand Partner',
    designation,
    roleTitle: (raw.roleTitle ?? designation).trim(),
    email,
    companyName: companyName || 'Brand Partner',
    companyDomain: (raw.companyDomain ?? '').trim(),
    accountType: raw.accountType === 'standard' ? 'standard' : 'corporate',
    brandLink: raw.brandLink?.trim() || undefined,
    verified: true,
    loggedInAt: raw.loggedInAt || new Date().toISOString(),
  }
}

function normalizeClubSession(raw: RawSessionShape | null): ClubSession | null {
  if (!raw || typeof raw !== 'object') return null
  if (raw.kind && raw.kind !== 'club' && raw.role !== 'club') return null

  const email = (raw.email ?? raw.studentEmail ?? '').trim().toLowerCase()
  const name = (raw.name ?? raw.studentName ?? '').trim() || email.split('@')[0] || ''
  if (!email && !name) return null

  const collegeId = (raw.collegeId ?? raw.college?.id ?? '').trim() || undefined
  const matchedCollege = collegeId
    ? COLLEGES.find((c) => c.id === collegeId)
    : undefined
  const collegeName =
    (raw.collegeName ?? raw.college?.name ?? matchedCollege?.name ?? '').trim() ||
    undefined

  return {
    kind: 'club',
    role: 'club',
    name: name || 'Club Lead',
    email,
    studentName: name || 'Club Lead',
    collegeId,
    collegeName,
    studentEmail: email,
    verified: true,
    loggedInAt: raw.loggedInAt || new Date().toISOString(),
  }
}

function readBrandSession(): BrandSession | null {
  const primary = safeGetLocalJson<RawSessionShape | null>(BRAND_SESSION_KEY, null)
  const legacy = safeGetLocalJson<RawSessionShape | null>(
    LEGACY_BRAND_SESSION_KEY,
    null,
  )
  return normalizeBrandSession(primary) ?? normalizeBrandSession(legacy)
}

function readClubSession(): ClubSession | null {
  const primary = safeGetLocalJson<RawSessionShape | null>(CLUB_SESSION_KEY, null)
  const legacy = safeGetLocalJson<RawSessionShape | null>(
    LEGACY_CLUB_SESSION_KEY,
    null,
  )
  return normalizeClubSession(primary) ?? normalizeClubSession(legacy)
}

function emitAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT))
  }
}

export function setStoredBrandSession(
  session: Omit<BrandSession, 'role' | 'roleTitle'> & {
    role?: 'brand'
    roleTitle?: string
  },
): BrandSession {
  const normalized = normalizeBrandSession({
    ...session,
    kind: 'brand',
    role: 'brand',
    roleTitle: session.roleTitle ?? session.designation,
  })!
  safeSetLocalJson(BRAND_SESSION_KEY, normalized)
  safeSetLocalJson(LEGACY_BRAND_SESSION_KEY, normalized)
  emitAuthChange()
  return normalized
}

export function clearStoredBrandSession() {
  try {
    window.localStorage.removeItem(BRAND_SESSION_KEY)
    window.localStorage.removeItem(LEGACY_BRAND_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
  emitAuthChange()
}

export function setStoredClubSession(
  session: Omit<ClubSession, 'role' | 'name' | 'email'> & {
    role?: 'club'
    name?: string
    email?: string
  },
): ClubSession {
  const normalized = normalizeClubSession({
    ...session,
    kind: 'club',
    role: 'club',
    name: session.name ?? session.studentName,
    email: session.email ?? session.studentEmail,
  })!
  safeSetLocalJson(CLUB_SESSION_KEY, normalized)
  safeSetLocalJson(LEGACY_CLUB_SESSION_KEY, normalized)
  emitAuthChange()
  return normalized
}

export function clearStoredClubSession() {
  try {
    window.localStorage.removeItem(CLUB_SESSION_KEY)
    window.localStorage.removeItem(LEGACY_CLUB_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
  emitAuthChange()
}

export interface ServerAuthUser {
  email: string
  name: string
  role: 'brand' | 'club' | 'maintenance'
  provider?: string
  collegeId?: string
  collegeName?: string
  companyName?: string
  roleTitle?: string
  brandLink?: string
  accountType?: string
}

export async function fetchServerSession(): Promise<{
  known: boolean
  authenticated: boolean
  maintenanceAuthorized: boolean
  email?: string
  name?: string
  role?: 'brand' | 'club' | 'maintenance'
  user: ServerAuthUser | null
}> {
  try {
    const res = await fetch('/api/auth/me', {
      cache: 'no-store',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
    const contentType = res.headers.get('content-type') ?? ''
    if (!res.ok || !contentType.includes('application/json')) {
      return {
        known: false,
        authenticated: false,
        maintenanceAuthorized: false,
        user: null,
      }
    }
    const data = (await res.json()) as {
      authenticated?: boolean
      maintenanceAuthorized?: boolean
      email?: string
      name?: string
      role?: 'brand' | 'club' | 'maintenance'
      user?: ServerAuthUser | null
    }
    return {
      known: true,
      authenticated: Boolean(data.authenticated && data.user),
      maintenanceAuthorized: Boolean(data.maintenanceAuthorized),
      email: data.email ?? data.user?.email,
      name: data.name ?? data.user?.name,
      role: data.role ?? data.user?.role,
      user: data.user ?? null,
    }
  } catch {
    return {
      known: false,
      authenticated: false,
      maintenanceAuthorized: false,
      user: null,
    }
  }
}

export function applyServerUserToStorage(user: ServerAuthUser): {
  brandSession: BrandSession | null
  clubSession: ClubSession | null
} {
  if (user.role === 'brand') {
    const domain = extractEmailDomain(user.email)
    const isStandard = !domain || isPersonalEmailDomain(domain)
    const accountType: BrandAccountType =
      user.accountType === 'corporate' || (!isStandard && user.accountType !== 'standard')
        ? 'corporate'
        : 'standard'
    const resolvedName = user.name || user.email.split('@')[0] || 'Brand Partner'
    const resolvedCompanyName =
      user.companyName || (!isStandard ? inferCompanyName(domain) : resolvedName)
    const saved = setStoredBrandSession({
      kind: 'brand',
      role: 'brand',
      name: resolvedName,
      designation: user.roleTitle ?? '',
      roleTitle: user.roleTitle ?? '',
      email: user.email,
      companyName: resolvedCompanyName,
      companyDomain: isStandard ? '' : domain,
      brandLink: user.brandLink ?? undefined,
      accountType,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    return { brandSession: saved, clubSession: null }
  }

  if (user.role === 'club') {
    const savedClub = setStoredClubSession({
      kind: 'club',
      role: 'club',
      name: user.name || user.email.split('@')[0] || 'Club Lead',
      email: user.email,
      studentName: user.name || user.email.split('@')[0] || 'Club Lead',
      studentEmail: user.email,
      collegeId: user.collegeId ?? undefined,
      collegeName: user.collegeName ?? undefined,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    return { brandSession: null, clubSession: savedClub }
  }

  return { brandSession: null, clubSession: null }
}

export function useAuthSession() {
  const [brandSession, setBrandState] = useState<BrandSession | null>(readBrandSession)
  const [clubSession, setClubState] = useState<ClubSession | null>(readClubSession)

  useEffect(() => {
    let active = true
    const sync = () => {
      setBrandState(readBrandSession())
      setClubState(readClubSession())
    }
    window.addEventListener(AUTH_EVENT, sync)
    window.addEventListener('storage', sync)

    void fetchServerSession().then((result) => {
      if (!active || !result.known) return
      if (result.authenticated && result.user) {
        applyServerUserToStorage(result.user)
        if (result.user.role === 'brand') {
          setBrandState(readBrandSession())
        } else if (result.user.role === 'club') {
          setClubState(readClubSession())
        }
      } else {
        clearStoredBrandSession()
        clearStoredClubSession()
        setBrandState(null)
        setClubState(null)
      }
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
      const normalized = setStoredBrandSession(session)
      setBrandState(normalized)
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
      const normalized = setStoredClubSession(session)
      setClubState(normalized)
    },
    [],
  )

  const signOutBrand = useCallback(() => {
    clearStoredBrandSession()
    setBrandState(null)
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
  }, [])

  const signOutClub = useCallback(() => {
    clearStoredClubSession()
    setClubState(null)
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
  }, [])

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/account', {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        return { ok: false, error: data.error || 'Could not delete account.' }
      }
      clearStoredBrandSession()
      clearStoredClubSession()
      try {
        window.localStorage.removeItem('clubfolio_cookie_consent')
        window.localStorage.removeItem('clubfolio_comm_prefs')
        window.localStorage.removeItem('clubfolio:club_portfolios')
        window.localStorage.removeItem('clubfolio:brand_offers_local')
        window.localStorage.removeItem('clubfolio:club_pitches_local')
        window.sessionStorage.removeItem('clubfolio:session_private_vault')
      } catch {
        // Ignore storage cleanup error
      }
      setBrandState(null)
      setClubState(null)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Network error deleting account.' }
    }
  }, [])

  return {
    brandSession,
    clubSession,
    saveBrandSession,
    saveClubSession,
    signOutBrand,
    signOutClub,
    deleteAccount,
  }
}
