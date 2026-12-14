import { Download, MailCheck, Shield, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'

const COMM_PREFS_LOCAL_KEY = 'clubfolio_comm_prefs'

export interface AccountSettingsModalProps {
  open: boolean
  userEmail: string
  roleLabel: string
  onClose: () => void
  onDeleteAccount: () => Promise<{ ok: boolean; error?: string }>
  onDeleted: () => void
}

export function AccountSettingsModal({
  open,
  userEmail,
  roleLabel,
  onClose,
  onDeleteAccount,
  onDeleted,
}: AccountSettingsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(open, onClose, dialogRef)

  const [marketingOptIn, setMarketingOptIn] = useState(false)
  const [loadingPrefs, setLoadingPrefs] = useState(false)
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    let active = true

    const loadPrefs = async () => {
      setLoadingPrefs(true)
      setErrorMsg(null)
      setStatusMsg(null)

      try {
        const res = await fetch('/api/account/preferences', {
          cache: 'no-store',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        })
        if (active && res.ok) {
          const data = (await res.json()) as { marketingOptIn?: boolean }
          const nextOptIn = Boolean(data.marketingOptIn)
          setMarketingOptIn(nextOptIn)
          try {
            window.localStorage.setItem(
              COMM_PREFS_LOCAL_KEY,
              JSON.stringify({ marketingOptIn: nextOptIn }),
            )
          } catch {
            // Ignore local storage errors
          }
          setLoadingPrefs(false)
          return
        }
      } catch {
        // Fallback to localStorage preference below
      }

      if (active) {
        try {
          const raw = window.localStorage.getItem(COMM_PREFS_LOCAL_KEY)
          if (raw) {
            const parsed = JSON.parse(raw) as { marketingOptIn?: boolean }
            setMarketingOptIn(Boolean(parsed.marketingOptIn))
          }
        } catch {
          // Keep default false
        }
        setLoadingPrefs(false)
      }
    }

    void loadPrefs()
    return () => {
      active = false
    }
  }, [open])

  if (!open) return null

  const handleToggleMarketing = async (nextValue: boolean) => {
    setMarketingOptIn(nextValue)
    setSavingPrefs(true)
    setErrorMsg(null)
    setStatusMsg(null)

    try {
      window.localStorage.setItem(
        COMM_PREFS_LOCAL_KEY,
        JSON.stringify({ marketingOptIn: nextValue }),
      )
    } catch {
      // Ignore storage error
    }

    try {
      const res = await fetch('/api/account/preferences', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ marketingOptIn: nextValue }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setErrorMsg(data.error || 'Could not save communication preference.')
      } else {
        setStatusMsg(
          nextValue
            ? 'Opted in to optional platform & campaign updates.'
            : 'Opted out of optional updates. Transactional inquiry & pitch alerts remain active.',
        )
      }
    } catch {
      setErrorMsg('Network error saving preference. Retry when online.')
    } finally {
      setSavingPrefs(false)
    }
  }

  const handleDownloadExport = async () => {
    setExporting(true)
    setErrorMsg(null)
    setStatusMsg(null)
    try {
      const res = await fetch('/api/account/export', {
        cache: 'no-store',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setErrorMsg(data.error || 'Unable to export account data.')
        setExporting(false)
        return
      }
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `clubfolio-data-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      window.URL.revokeObjectURL(url)
      setStatusMsg('Your Clubfolio JSON data export has been downloaded.')
    } catch {
      setErrorMsg('Network error exporting account data.')
    } finally {
      setExporting(false)
    }
  }

  const handleDelete = async () => {
    if (
      !window.confirm(
        'Permanently delete your Clubfolio account and all portfolios, offers, pitches, and inquiries linked to your email?',
      )
    ) {
      return
    }
    setDeleting(true)
    setErrorMsg(null)
    const res = await onDeleteAccount()
    setDeleting(false)
    if (res.ok) {
      onClose()
      onDeleted()
    } else {
      setErrorMsg(res.error || 'Could not delete account.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-settings-title"
        tabIndex={-1}
        className="isolate max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D4D4D4] bg-[#FFFFFF] p-6 text-[#0A0A0A] shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              {roleLabel} · Account &amp; Privacy
            </p>
            <h2
              id="account-settings-title"
              className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]"
            >
              Privacy, Export &amp; Notifications
            </h2>
            {userEmail && (
              <p className="cf-wrap-anywhere mt-1 font-sf-text text-xs font-medium text-[#525252]">
                Signed in as <strong className="text-[#0A0A0A]">{userEmail}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account and privacy settings"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-[#D4D4D4] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {errorMsg && (
            <p
              role="alert"
              className="cf-wrap-anywhere rounded-lg border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
            >
              {errorMsg}
            </p>
          )}
          {statusMsg && (
            <p
              role="status"
              className="rounded-lg border border-[#15803D] bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-medium text-[#166534]"
            >
              {statusMsg}
            </p>
          )}

          {/* Communication Preferences */}
          <section className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="flex items-start gap-2.5">
              <MailCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-sf-display text-sm font-bold text-[#0A0A0A]">
                  Notification &amp; Communication Preferences
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                  Transactional partnership alerts (direct sponsorship inquiries and
                  club pitch notifications) remain active so you never miss an active
                  request.
                </p>

                <label
                  htmlFor="account-marketing-opt-in"
                  className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3"
                >
                  <input
                    id="account-marketing-opt-in"
                    type="checkbox"
                    checked={marketingOptIn}
                    disabled={loadingPrefs || savingPrefs}
                    onChange={(e) => void handleToggleMarketing(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1D4ED8]"
                  />
                  <span className="min-w-0 text-xs leading-snug text-[#0A0A0A]">
                    <span className="block font-semibold">
                      Optional campaign &amp; platform updates
                    </span>
                    <span className="mt-0.5 block text-[#525252]">
                      Receive occasional announcements about new campuses, fest seasons,
                      and feature releases. Unchecked by default.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </section>

          {/* Self-Service Data Export */}
          <section className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <Shield
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <h3 className="font-sf-display text-sm font-bold text-[#0A0A0A]">
                    Export Your Personal Data
                  </h3>
                  <p className="mt-1 text-xs text-[#525252]">
                    Download a JSON copy of your profile, club portfolios, brand
                    offers, pitches, and inquiries stored in D1.
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleDownloadExport()}
              className="mt-3 inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {exporting ? 'Preparing JSON...' : 'Download My Data (JSON)'}
              </span>
            </button>
          </section>

          {/* Self-Service Deletion */}
          <section className="rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4">
            <h3 className="font-sf-display text-sm font-bold text-[#991B1B]">
              Delete Account &amp; Data
            </h3>
            <p className="mt-1 text-xs text-[#991B1B]">
              Permanent action: deletes your user record, club portfolios, brand offers,
              club pitches, and inquiries from Cloudflare D1 and clears your session.
            </p>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="mt-3 inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#991B1B] bg-[#991B1B] px-4 py-2 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#7F1D1D] disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{deleting ? 'Deleting Account...' : 'Delete Account & Data'}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
