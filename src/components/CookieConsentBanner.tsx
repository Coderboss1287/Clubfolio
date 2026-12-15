import { Cookie } from 'lucide-react'
import { useState } from 'react'
import {
  getCookieConsent,
  setCookieConsentChoice,
  type CookieConsentChoice,
} from '../lib/cookieConsent'

export function CookieConsentBanner() {
  const [consent, setConsent] = useState<CookieConsentChoice | null>(() =>
    getCookieConsent(),
  )

  if (consent === 'essential' || consent === 'all') return null

  const handleEssentialOnly = () => {
    setCookieConsentChoice('essential')
    setConsent('essential')
  }

  const handleAcceptAll = () => {
    setCookieConsentChoice('all')
    setConsent('all')
  }

  return (
    <aside
      role="region"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[min(94vw,680px)] px-2 sm:bottom-4 sm:px-3"
    >
      <div className="isolate flex flex-col gap-3.5 rounded-2xl border border-[#262626] bg-[#0A0A0A] p-4 text-[#FAFAFA] shadow-xl sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#FAFAFA]">
              <Cookie className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-sf-display text-sm font-bold leading-snug tracking-[-0.015em] text-[#FFFFFF] sm:text-base">
              You’re on the Clubfolio guest list.
            </p>
          </div>
          <p className="mt-1.5 font-sf-text text-xs leading-relaxed text-[#D4D4D4] sm:text-[13px]">
            We use cookies to keep you signed in, speed up browsing, and help
            clubs and brands connect smoothly.
          </p>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 min-[360px]:flex-row min-[360px]:items-center">
          <button
            type="button"
            onClick={handleEssentialOnly}
            className="min-h-[40px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#E5E5E5] transition-colors hover:border-white/30 hover:bg-white/10 hover:text-[#FFFFFF] min-[360px]:w-auto"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={handleAcceptAll}
            className="min-h-[40px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.40)] transition-colors hover:bg-[#1E40AF] min-[360px]:w-auto"
          >
            Enter the club
          </button>
        </div>
      </div>
    </aside>
  )
}
