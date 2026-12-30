import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useDialogFocusTrap(
  open: boolean,
  onClose: () => void,
  dialogRef: RefObject<HTMLElement | null>,
) {
  const onCloseRef = useRef(onClose)
  const wasOpenRef = useRef(false)

  // Keep latest close handler in a ref so parent/keystroke re-renders never
  // re-run the focus effect or yank focus onto the Close button.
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

    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    let rafId: number | null = null
    if (isOpeningTransition) {
      rafId = window.requestAnimationFrame(() => {
        const container = dialogRef.current
        if (!container) return
        // Keep focus neutral on open instead of forcing focus onto the Close button,
        // and never steal focus if the user already focused a field inside the dialog.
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
      previousFocus?.focus()
    }
  }, [open, dialogRef])
}
