import { LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { cn } from '../lib/cn'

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
  const trimmedEmail = (userEmail ?? '').trim()
  const hasAccountSection = Boolean(trimmedName || trimmedEmail || signOut)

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
              'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-sf-rounded text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-[#0A0A0A]',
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
                  <span className="shrink-0 text-gray-500" aria-hidden="true">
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
                <span className="shrink-0 text-gray-500" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {hasAccountSection && (
          <div className="mt-auto flex flex-col gap-2 border-t border-gray-100 pt-4">
            {(trimmedName || trimmedEmail) && (
              <div
                title={
                  trimmedName && trimmedEmail
                    ? `${trimmedName} · ${trimmedEmail}`
                    : trimmedName || trimmedEmail
                }
                className="min-w-0 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-2"
              >
                {trimmedName && (
                  <p className="max-w-full truncate font-sf-rounded text-xs font-bold text-[#1D4ED8]">
                    {trimmedName}
                  </p>
                )}
                {trimmedEmail && (
                  <p className="mt-0.5 max-w-full truncate font-sf-text text-[11px] text-[#525252]">
                    {trimmedEmail}
                  </p>
                )}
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
                  'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-sf-rounded text-sm font-medium text-gray-700 transition-colors hover:bg-[#FEF2F2] hover:text-[#991B1B]',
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
        'flex min-h-[100svh] w-full flex-col bg-[#FAFAFA] text-[#0A0A0A] lg:flex-row',
        shellClassName,
      )}
    >
      {/* Mobile & Tablet Compact Sticky Top Bar (< 1024px) */}
      <header className="cf-safe-top sticky top-0 z-30 flex min-h-14 shrink-0 items-center justify-between border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur lg:hidden">
        {renderLogo()}

        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="portal-mobile-drawer"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 font-sf-rounded text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
        >
          <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Menu</span>
        </button>
      </header>

      {/* Mobile & Tablet Left Slide-Over Drawer (< 1024px) */}
      {drawerOpen && (
        <div className="lg:hidden">
          <div
            aria-hidden="true"
            onClick={closeDrawer}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]"
          />
          <div
            id="portal-mobile-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
            className="cf-safe-top cf-safe-bottom fixed inset-y-0 left-0 z-50 flex w-[min(85vw,296px)] flex-col overflow-y-auto bg-white p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
              {renderLogo(closeDrawer)}
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition-colors hover:border-gray-900 hover:text-gray-900"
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
        className="sticky top-0 hidden h-[100svh] w-[252px] shrink-0 flex-col overflow-y-auto border-r border-gray-200/80 bg-white p-4 lg:flex xl:w-[264px]"
      >
        <div className="flex items-center pb-1">{renderLogo()}</div>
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
