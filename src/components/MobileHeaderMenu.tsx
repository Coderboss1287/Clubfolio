import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { formatMiddleTruncate } from '../utils/formatMiddleTruncate'

export interface MobileMenuItem {
  label: string
  onSelect: () => void
  icon?: ReactNode
  tone?: 'default' | 'primary' | 'danger'
  dividerBefore?: boolean
}

export interface MobileHeaderMenuProps {
  userName: string
  userEmail?: string
  items: MobileMenuItem[]
  triggerLabel?: string
  containerClassName?: string
}

export function MobileHeaderMenu({
  userName,
  userEmail,
  items,
  triggerLabel = 'Menu',
  containerClassName = 'lg:hidden',
}: MobileHeaderMenuProps) {
  const { pathname, search, hash } = useLocation()
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const routeKeyRef = useRef(`${pathname}${search}${hash}`)

  // Automatically close menu when the route changes.
  useEffect(() => {
    const nextKey = `${pathname}${search}${hash}`
    if (routeKeyRef.current !== nextKey) {
      routeKeyRef.current = nextKey
      const timerId = window.setTimeout(() => setOpen(false), 0)
      return () => window.clearTimeout(timerId)
    }
  }, [pathname, search, hash])

  // Lock body scroll and close on outside click or Escape.
  useEffect(() => {
    if (!open) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const trimmedEmail = (userEmail ?? '').trim()

  return (
    <div ref={containerRef} className={cn('relative shrink-0', containerClassName)}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-rounded text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
      >
        {open ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{triggerLabel}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: reduced ? 0.1 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-50 mt-2 max-h-[80dvh] w-64 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-2 shadow-lg dark:border-white/[0.12] dark:bg-[#141B26]"
          >
            {(userName || trimmedEmail) && (
              <div className="mb-1 border-b border-[#E5E5E5] px-3 py-2 dark:border-white/[0.08]">
                {userName && (
                  <p className="truncate font-sf-display text-sm font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                    {userName}
                  </p>
                )}
                {trimmedEmail && (
                  <p className="mt-0.5 truncate font-sf-text text-xs text-[#525252] dark:text-[#94A3B8]">
                    {formatMiddleTruncate(trimmedEmail, 26)}
                  </p>
                )}
              </div>
            )}

            {items.map((item) => (
              <div key={item.label}>
                {item.dividerBefore && (
                  <div className="my-1 border-t border-[#E5E5E5] dark:border-white/[0.08]" />
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    item.onSelect()
                  }}
                  className={cn(
                    'flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left font-sf-rounded text-sm font-medium transition-colors',
                    item.tone === 'primary'
                      ? 'font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] dark:text-[#60A5FA] dark:hover:bg-[#1E3A8A]/30'
                      : item.tone === 'danger'
                        ? 'text-[#991B1B] hover:bg-[#FEF2F2] dark:text-red-300 dark:hover:bg-red-950/40'
                        : 'text-[#0A0A0A] hover:bg-[#FAFAFA] dark:text-[#F8FAFC] dark:hover:bg-white/[0.08]',
                  )}
                >
                  {item.icon && (
                    <span className="shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
