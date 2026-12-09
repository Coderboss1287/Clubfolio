import { useCallback, useState } from 'react'
import {
  safeGetSessionItem,
  safeRemoveSessionItem,
  safeSetSessionItem,
} from '../lib/storage'

export type AudienceSide = 'club' | 'brand'

export const AUDIENCE_STORAGE_KEY = 'clubfolio:audience'

function readStoredAudience(): AudienceSide | null {
  const value = safeGetSessionItem(AUDIENCE_STORAGE_KEY)
  if (value === 'club' || value === 'brand') {
    return value
  }
  return null
}

export function useAudience() {
  const [audience, setAudienceState] = useState<AudienceSide | null>(
    readStoredAudience,
  )

  const selectAudience = useCallback((side: AudienceSide) => {
    safeSetSessionItem(AUDIENCE_STORAGE_KEY, side)
    setAudienceState(side)
  }, [])

  const clearAudience = useCallback(() => {
    safeRemoveSessionItem(AUDIENCE_STORAGE_KEY)
    setAudienceState(null)
  }, [])

  return {
    audience,
    selectAudience,
    clearAudience,
  }
}
