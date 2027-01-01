import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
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
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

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
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-3 font-sf-rounded text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
      >
        <span>{triggerLabel}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-150',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 max-h-[80dvh] w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-2 shadow-lg dark:border-white/[0.08] dark:bg-[#141B26]"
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
                    ? 'font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] dark:text-[#60A5FA] dark:hover:bg-[#3B82F6]/15'
                    : item.tone === 'danger'
                      ? 'text-[#991B1B] hover:bg-[#FEF2F2] dark:text-[#FCA5A5] dark:hover:bg-[#7F1D1D]/25'
                      : 'text-[#0A0A0A] hover:bg-[#FAFAFA] dark:text-[#F8FAFC] dark:hover:bg-white/[0.06]',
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
        </div>
      )}
    </div>
  )
}
