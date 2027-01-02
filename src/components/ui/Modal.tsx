import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

export interface ModalProps {
  open: boolean
  onClose: () => void
  titleId: string
  children: ReactNode
  surface?: 'paper' | 'ink'
  maxWidthClass?: string
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Modal({
  open,
  onClose,
  titleId,
  children,
  surface = 'paper',
  maxWidthClass = 'max-w-2xl',
}: ModalProps) {
  const reduced = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  const wasOpenRef = useRef(false)

  // Keep latest close handler in a ref so parent re-renders never re-run the
  // focus effect or steal focus onto the Close button.
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false
      return
    }

    const isOpeningTransition = !wasOpenRef.current
    wasOpenRef.current = true

    previousFocusRef.current = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    let rafId: number | null = null
    if (isOpeningTransition) {
      rafId = window.requestAnimationFrame(() => {
        const container = dialogRef.current
        if (!container) return
        if (!container.contains(document.activeElement)) {
          container.focus({ preventScroll: true })
        }
      })
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        )
        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement

        if (event.shiftKey && (active === first || active === dialogRef.current)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && active === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      wasOpenRef.current = false
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [open])

  const isPaper = surface === 'paper'

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            className="fixed inset-0 bg-[#101426]/65"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.2 }}
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn(
              'relative z-10 max-h-[88dvh] w-full overflow-y-auto rounded-[12px] border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8',
              maxWidthClass,
              isPaper
                ? 'border-[rgba(16,20,38,0.14)] bg-[#F6F4EF] text-[#101426] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC]'
                : 'border-[rgba(246,244,239,0.16)] bg-[#202231] text-[#F6F4EF]',
            )}
            style={{ boxShadow: 'var(--cf-shadow)' }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: reduced ? 0.14 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details dialog"
              className={cn(
                'absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-[8px] border transition-colors cursor-pointer',
                isPaper
                  ? 'border-[rgba(16,20,38,0.12)] text-[#101426] hover:bg-[#ECE8DF] dark:border-white/[0.12] dark:text-[#94A3B8] dark:hover:bg-white/[0.08] dark:hover:text-[#F8FAFC]'
                  : 'border-[rgba(246,244,239,0.14)] text-[#F6F4EF] hover:bg-[#101426]',
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
