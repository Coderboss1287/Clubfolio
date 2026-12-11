import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Check, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
import { ToastContext, type ToastPayload } from './toastContext'

interface ToastItem extends ToastPayload {
  id: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())
  const reduced = useReducedMotion()

  const dismissToast = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id)
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    (payload: ToastPayload) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [...prev.slice(-2), { ...payload, id }])

      const timerId = window.setTimeout(() => {
        dismissToast(id)
      }, 5000)
      timersRef.current.set(id, timerId)
    },
    [dismissToast],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId)
      }
      timers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-center gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px] sm:items-end"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isError = toast.tone === 'error'
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 14, scale: 0.98 }
                }
                animate={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scale: 0.98 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'pointer-events-auto flex w-full items-start gap-3 rounded-[10px] border px-4 py-3.5',
                  isError
                    ? 'border-[#B82A1B] bg-[#101426] text-[#F6F4EF]'
                    : 'border-[rgba(246,244,239,0.2)] bg-[#101426] text-[#F6F4EF]',
                )}
                style={{ boxShadow: 'var(--cf-shadow)' }}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border',
                    isError
                      ? 'border-[#FF8E7E]/50 text-[#FF8E7E]'
                      : 'border-[rgba(246,244,239,0.24)] text-[#F6F4EF]',
                  )}
                  aria-hidden="true"
                >
                  {isError ? (
                    <AlertCircle className="h-3.5 w-3.5" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug text-[#F6F4EF]">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#B5B3AC]">
                      {toast.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#B5B3AC] transition-colors hover:bg-[#202231] hover:text-[#F6F4EF] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
