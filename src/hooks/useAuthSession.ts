import { useCallback, useEffect, useState } from 'react'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'
import type { BrandSession, ClubSession } from '../types/auth'

const BRAND_SESSION_KEY = 'clubfolio:brand_session'
const CLUB_SESSION_KEY = 'clubfolio:club_session'
const AUTH_EVENT = 'clubfolio:auth-updated'

function readBrandSession(): BrandSession | null {
  const data = safeGetLocalJson<BrandSession | null>(BRAND_SESSION_KEY, null)
  if (!data || data.kind !== 'brand' || !data.verified) return null
  return {
    ...data,
    accountType: data.accountType ?? 'corporate',
  }
}

function readClubSession(): ClubSession | null {
  const data = safeGetLocalJson<ClubSession | null>(CLUB_SESSION_KEY, null)
  return data && data.kind === 'club' && data.verified ? data : null
}

function emitAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT))
  }
}

export function setStoredBrandSession(session: BrandSession) {
  safeSetLocalJson(BRAND_SESSION_KEY, session)
  emitAuthChange()
}

export function clearStoredBrandSession() {
  try {
    window.localStorage.removeItem(BRAND_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
  emitAuthChange()
}

export function setStoredClubSession(session: ClubSession) {
  safeSetLocalJson(CLUB_SESSION_KEY, session)
  emitAuthChange()
}

export function clearStoredClubSession() {
  try {
    window.localStorage.removeItem(CLUB_SESSION_KEY)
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

  const saveBrandSession = useCallback((session: BrandSession) => {
    setStoredBrandSession(session)
    setBrandState(session)
  }, [])

  const saveClubSession = useCallback((session: ClubSession) => {
    setStoredClubSession(session)
    setClubState(session)
  }, [])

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
