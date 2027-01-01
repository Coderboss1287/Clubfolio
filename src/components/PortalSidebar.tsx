import { LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { cn } from '../lib/cn'
import { ThemeToggle } from './ThemeToggle'

export interface PortalSidebarNavItem {
  label: string
  icon: ReactNode
  onClick?: () => void
  to?: string
}

export interface PortalSidebarAction {
  label: string
  icon?: ReactNode
  onClick?: () => void
  to?: string
}

export interface PortalSidebarProps {
  logo: ReactNode
  onLogoClick?: () => void
  logoTo?: string
  logoAriaLabel: string
  primaryAction?: PortalSidebarAction
  navItems: PortalSidebarNavItem[]
  userName?: string
  userEmail?: string
  signOut?: {
    label: string
    onClick: () => void
  }
  children: ReactNode
  footer: ReactNode
  shellClassName?: string
  mainClassName?: string
}

export function PortalSidebar({
  logo,
  onLogoClick,
  logoTo,
  logoAriaLabel,
  primaryAction,
  navItems,
  userName,
  userEmail,
  signOut,
  children,
  footer,
  shellClassName,
  mainClassName,
}: PortalSidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  const closeDrawer = () => setDrawerOpen(false)
  useDialogFocusTrap(drawerOpen, closeDrawer, drawerRef)

  // Lock background scroll cleanly while mobile/tablet drawer is open.
  useEffect(() => {
    if (!drawerOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [drawerOpen])

  const trimmedName = (userName ?? '').trim()
  const hasUserIdentity = Boolean(trimmedName || (userEmail ?? '').trim())
  const displayName = trimmedName || (hasUserIdentity ? 'Account' : '')
  const hasAccountSection = Boolean(displayName || signOut)

  const renderLogo = (onNavigate?: () => void) => {
    const cls =
      'inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]'
    if (logoTo) {
      return (
        <Link
          to={logoTo}
          aria-label={logoAriaLabel}
          onClick={onNavigate}
          className={cls}
        >
          {logo}
        </Link>
      )
    }
    return (
      <button
        type="button"
        aria-label={logoAriaLabel}
        onClick={() => {
          onNavigate?.()
          onLogoClick?.()
        }}
        className={cn(cls, 'appearance-none border-0 bg-transparent p-0')}
      >
        {logo}
      </button>
    )
  }

  const renderSidebarControls = (isDrawer: boolean) => {
    const closeIfDrawer = isDrawer ? closeDrawer : undefined
    const itemHeight = isDrawer ? 'min-h-[44px]' : 'min-h-[42px]'

    return (
      <>
        {primaryAction &&
          (primaryAction.to ? (
            <Link
              to={primaryAction.to}
              onClick={closeIfDrawer}
              className={cn(
                'mt-5 inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-center font-sf-rounded text-xs font-bold leading-snug text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]',
                itemHeight,
              )}
            >
              {primaryAction.icon && (
                <span className="shrink-0" aria-hidden="true">
                  {primaryAction.icon}
                </span>
              )}
              <span>{primaryAction.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                closeIfDrawer?.()
                primaryAction.onClick?.()
              }}
              className={cn(
                'mt-5 inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-center font-sf-rounded text-xs font-bold leading-snug text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]',
                itemHeight,
              )}
            >
              {primaryAction.icon && (
                <span className="shrink-0" aria-hidden="true">
                  {primaryAction.icon}
                </span>
              )}
              <span>{primaryAction.label}</span>
            </button>
          ))}

        <nav
          aria-label="Portal navigation"
          className="mt-4 flex flex-col gap-1.5"
        >
          {navItems.map((item) => {
            const cls = cn(
              'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-sf-rounded text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:bg-white/[0.06] dark:hover:text-[#F8FAFC]',
              itemHeight,
            )
            if (item.to) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={closeIfDrawer}
                  className={cls}
                >
                  <span className="shrink-0 text-gray-500 dark:text-[#64748B]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </Link>
              )
            }
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  closeIfDrawer?.()
                  item.onClick?.()
                }}
                className={cls}
              >
                <span className="shrink-0 text-gray-500 dark:text-[#64748B]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {hasAccountSection && (
          <div className="mt-auto flex flex-col gap-2 border-t border-gray-100 pt-4 dark:border-white/[0.08]">
            {displayName && (
              <div
                title={displayName}
                className="min-w-0 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-2.5 dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15"
              >
                <p className="max-w-full truncate font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                  {displayName}
                </p>
              </div>
            )}

            {signOut && (
              <button
                type="button"
                onClick={() => {
                  closeIfDrawer?.()
                  signOut.onClick()
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-sf-rounded text-sm font-medium text-gray-700 transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:text-[#94A3B8] dark:hover:bg-[#7F1D1D]/25 dark:hover:text-[#FCA5A5]',
                  itemHeight,
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{signOut.label}</span>
              </button>
            )}
          </div>
        )}
      </>
    )
  }

  return (
    <div
      className={cn(
        'flex min-h-[100svh] w-full flex-col bg-[#FAFAFA] text-[#0A0A0A] transition-colors duration-200 dark:bg-[#0B0F17] dark:text-[#F8FAFC] lg:flex-row',
        shellClassName,
      )}
    >
      {/* Mobile & Tablet Compact Sticky Top Bar (< 1024px) */}
      <header className="cf-safe-top sticky top-0 z-30 flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0D121B]/95 lg:hidden">
        {renderLogo()}

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="portal-mobile-drawer"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 font-sf-rounded text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-white/10 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30"
          >
            <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Left Slide-Over Drawer (< 1024px) */}
      {drawerOpen && (
        <div className="lg:hidden">
          <div
            aria-hidden="true"
            onClick={closeDrawer}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] dark:bg-black/60"
          />
          <div
            id="portal-mobile-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
            className="cf-safe-top cf-safe-bottom fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[min(86vw,300px)] flex-col overflow-y-auto bg-white p-4 shadow-2xl dark:border-r dark:border-white/[0.08] dark:bg-[#0D121B]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3 dark:border-white/[0.08]">
              {renderLogo(closeDrawer)}
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition-colors hover:border-gray-900 hover:text-gray-900 dark:border-white/10 dark:bg-[#141B26] dark:text-[#94A3B8] dark:hover:border-white/30 dark:hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {renderSidebarControls(true)}
          </div>
        </div>
      )}

      {/* Desktop Left Sticky Sidebar (>= 1024px) */}
      <aside
        aria-label="Portal sidebar"
        className="sticky top-0 hidden h-[100svh] w-[236px] shrink-0 flex-col overflow-y-auto border-r border-gray-200/80 bg-white p-4 transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0D121B] lg:flex xl:w-[260px]"
      >
        <div className="flex items-center justify-between gap-2 pb-1">
          {renderLogo()}
          <ThemeToggle />
        </div>
        {renderSidebarControls(false)}
      </aside>

      {/* Main Content Area */}
      <div
        className={cn(
          'flex min-h-0 min-w-0 flex-1 flex-col overflow-x-clip',
          mainClassName,
        )}
      >
        <main className="flex flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
        <div className="mt-auto">{footer}</div>
      </div>
    </div>
  )
}
