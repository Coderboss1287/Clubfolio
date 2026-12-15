export type CookieConsentChoice = 'essential' | 'all'

export const COOKIE_CONSENT_STORAGE_KEY = 'clubfolio_cookie_consent'
export const COOKIE_CONSENT_EVENT = 'clubfolio:cookie-consent'

export function getCookieConsent(): CookieConsentChoice | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)
    if (raw === 'essential' || raw === 'all') {
      return raw
    }
    return null
  } catch {
    return null
  }
}

export function setCookieConsentChoice(choice: CookieConsentChoice): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice)
  } catch {
    // Ignore storage failures in restricted browser modes
  }
  window.dispatchEvent(
    new CustomEvent<CookieConsentChoice>(COOKIE_CONSENT_EVENT, {
      detail: choice,
    }),
  )
}
