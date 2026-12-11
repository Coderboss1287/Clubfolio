import { useCallback, useEffect, useState } from 'react'
import { COLLEGES } from '../data/colleges'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type { BrandSession, ClubSession } from '../types/auth'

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

export function useAuthSession() {
  const [brandSession, setBrandState] = useState<BrandSession | null>(readBrandSession)
  const [clubSession, setClubState] = useState<ClubSession | null>(readClubSession)

  useEffect(() => {
    const sync = () => {
      setBrandState(readBrandSession())
      setClubState(readClubSession())
    }
    window.addEventListener(AUTH_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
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
  }, [])

  const signOutClub = useCallback(() => {
    clearStoredClubSession()
    setClubState(null)
  }, [])

  return {
    brandSession,
    clubSession,
    saveBrandSession,
    saveClubSession,
    signOutBrand,
    signOutClub,
  }
}
