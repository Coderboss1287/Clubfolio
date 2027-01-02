import { RefreshCw, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  API_CONNECTION_ERROR_EVENT,
  API_CONNECTION_OK_EVENT,
} from '../lib/apiStatusEvents'

export function ApiStatusBanner({ onRetry }: { onRetry?: () => void }) {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    const onOffline = () => setIsOffline(true)
    const onOnline = () => {
      setIsOffline(false)
      setApiError(null)
    }
    const onApiError = (event: Event) => {
      const custom = event as CustomEvent<{ message?: string }>
      setApiError(
        custom.detail?.message ||
          'Unable to reach Clubfolio servers. Check your connection and retry.',
      )
    }
    const onApiOk = () => setApiError(null)

    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    window.addEventListener(API_CONNECTION_ERROR_EVENT, onApiError)
    window.addEventListener(API_CONNECTION_OK_EVENT, onApiOk)

    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
      window.removeEventListener(API_CONNECTION_ERROR_EVENT, onApiError)
      window.removeEventListener(API_CONNECTION_OK_EVENT, onApiOk)
    }
  }, [])

  if (!isOffline && !apiError) return null

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-3 z-50 mx-auto w-[min(92vw,560px)] px-3"
    >
      <div className="isolate flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] shadow-md dark:border-red-500/50 dark:bg-[#2A1215] dark:text-red-200">
        <div className="flex min-w-0 items-center gap-2.5">
          <WifiOff className="h-4 w-4 shrink-0 text-[#991B1B] dark:text-red-300" aria-hidden="true" />
          <span className="cf-wrap-anywhere font-medium">
            {isOffline
              ? 'You appear to be offline. Some club or brand actions need an internet connection.'
              : apiError}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setApiError(null)
            if (onRetry) {
              onRetry()
            } else {
              window.location.reload()
            }
          }}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#991B1B] bg-[#FFFFFF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#991B1B] hover:bg-[#FEE2E2] dark:border-red-500/50 dark:bg-red-950/60 dark:text-red-200 dark:hover:bg-red-900/60 sm:min-h-[36px]"
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  )
}
