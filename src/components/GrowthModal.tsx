import { ArrowRight, TrendingUp, X } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'

export interface GrowthModalProps {
  open: boolean
  onClose: () => void
}

export function GrowthModal({ open, onClose }: GrowthModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(open, onClose, dialogRef)

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="growth-modal-title"
        tabIndex={-1}
        className="isolate flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] shadow-xl outline-none transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#141B26] dark:text-[#F8FAFC]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4 dark:border-white/[0.08] sm:px-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4ED8] dark:text-[#3B82F6]">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Live Growth</span>
            </div>
            <h2
              id="growth-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-2xl"
            >
              Clubfolio Network Activity
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close live growth modal"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-white/10 dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Minimal Empty Body */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]"
          >
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 font-sf-text text-sm text-[#525252] dark:text-[#94A3B8]">
            Growth updates will appear here soon.
          </p>
        </div>

        {/* Compact Footer CTA */}
        <div className="flex shrink-0 flex-col gap-2 border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#0D121B] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between sm:px-6">
          <Link
            to="/club"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
          >
            <span>Browse Brand Offers</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/?role=brand"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#D4D4D4] bg-white px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
          >
            <span>Brand Access</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
