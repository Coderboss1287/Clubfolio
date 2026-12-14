import { Cookie, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

const CONSENT_STORAGE_KEY = 'clubfolio_cookie_consent'

interface StoredConsent {
  choice: 'essential' | 'all'
  updatedAt: string
}

function readStoredConsent(): StoredConsent | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredConsent>
    if (parsed.choice === 'essential' || parsed.choice === 'all') {
      return {
        choice: parsed.choice,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      }
    }
    return null
  } catch {
    return null
  }
}

export function CookieConsentBanner() {
  const [dismissed, setDismissed] = useState<boolean>(() => Boolean(readStoredConsent()))

  if (dismissed) return null

  const saveChoice = (choice: 'essential' | 'all') => {
    try {
      const payload: StoredConsent = {
        choice,
        updatedAt: new Date().toISOString(),
      }
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage failures in restricted browser modes
    }
    setDismissed(true)
  }

  return (
    <aside
      role="region"
      aria-label="Cookie and storage preferences"
      className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[min(92vw,760px)] px-3"
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-[#CBD5E1] bg-[#FFFFFF] p-4 shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] text-[#0047FF]">
            <Cookie className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="text-xs leading-relaxed text-[#334155]">
            <p className="font-sf-display font-bold text-[#0F172A]">
              Essential Cookies &amp; Local Preferences
            </p>
            <p className="mt-0.5">
              Clubfolio uses strictly essential{' '}
              <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-[11px] text-[#0F172A]">
                cf_user_session
              </code>{' '}
              and{' '}
              <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-[11px] text-[#0F172A]">
                cf_oauth_state
              </code>{' '}
              <code className="text-[11px]">HttpOnly</code> cookies for Google
              authentication, and <code className="text-[11px]">localStorage</code>{' '}
              only for optional UI preferences. Zero ad trackers.{' '}
              <Link
                to="/privacy"
                className="font-semibold text-[#0047FF] underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="min-h-[38px] cursor-pointer rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('all')}
            className="min-h-[38px] cursor-pointer rounded-lg bg-[#0047FF] px-3.5 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC]"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            aria-label="Dismiss cookie notice with essential storage only"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#000000]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  )
}
