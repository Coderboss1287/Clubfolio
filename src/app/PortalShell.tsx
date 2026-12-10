import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { PortalTone } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'
import { useAudience } from '../hooks/useAudience'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

export interface NavItem {
  label: string
  to: string
  sectionId?: string
  exactPath?: string
}

export interface PortalShellProps {
  portal: PortalTone
  navItems: NavItem[]
  activeSectionId?: string
  children: ReactNode
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function PortalShell({
  portal,
  navItems,
  activeSectionId,
  children,
}: PortalShellProps) {
  const location = useLocation()
  const currentRouteKey = `${location.pathname}${location.hash}`
  const [openRouteKey, setOpenRouteKey] = useState<string | null>(null)
  const menuOpen = openRouteKey === currentRouteKey
  const setMenuOpen = (next: boolean) =>
    setOpenRouteKey(next ? currentRouteKey : null)

  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const { selectAudience, clearAudience } = useAudience()
  const drawerRef = useRef<HTMLDivElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)

  const isClub = portal === 'club'

  useEffect(() => {
    if (!menuOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const rafId = window.requestAnimationFrame(() => {
      const container = drawerRef.current
      if (!container) return
      const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      focusables[0]?.focus()
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpenRouteKey(null)
        menuTriggerRef.current?.focus()
        return
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        )
        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(rafId)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const handleSwitchPortal = () => {
    const nextSide = isClub ? 'brand' : 'club'
    selectAudience(nextSide)
    navigate(nextSide === 'club' ? '/club' : '/brand')
  }

  const handleChangeSelection = () => {
    clearAudience()
    navigate('/')
  }

  const isNavItemActive = (item: NavItem): boolean => {
    if (item.exactPath) {
      return location.pathname === item.exactPath
    }
    const baseRoute = isClub ? '/club' : '/brand'
    if (location.pathname !== baseRoute) return false
    if (item.sectionId && activeSectionId) {
      return item.sectionId === activeSectionId
    }
    return false
  }

  const handleNavClick = (item: NavItem) => {
    setMenuOpen(false)
    if (item.sectionId && location.pathname === (isClub ? '/club' : '/brand')) {
      const target = document.getElementById(item.sectionId)
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0F172A]">
      <a href="#main-content" className="cf-skip-link">
        Skip to main content
      </a>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="cf-container flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <Link
            to={isClub ? '/club' : '/brand'}
            aria-label={`Clubfolio ${isClub ? 'Club' : 'Brand'} Portal home`}
            className="inline-flex min-h-[40px] items-center rounded-lg"
          >
            <Logo variant="light" size="sm" decorative />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label={`${isClub ? 'Club' : 'Brand'} portal navigation`}
            className="hidden items-center gap-4 lg:flex xl:gap-6"
          >
            {navItems.map((item) => {
              const active = isNavItemActive(item)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item)}
                  data-active={active ? 'true' : 'false'}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'cf-link-underline py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap',
                    active
                      ? 'text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Right side controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSwitchPortal}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] hover:border-[#CBD5E1] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-[#475569]" aria-hidden="true" />
              <span>{isClub ? 'Switch to Sponsor view' : 'Switch to Club view'}</span>
            </button>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-portal-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="fixed inset-0 bg-[#0F172A]/45"
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.1 : 0.18 }}
            />

            <motion.div
              ref={drawerRef}
              id="mobile-portal-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={reduced ? { opacity: 0 } : { x: '100%' }}
              animate={reduced ? { opacity: 1 } : { x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: reduced ? 0.14 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col justify-between border-l border-[#E2E8F0] bg-[#FFFFFF] p-6 text-[#0F172A]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                  <Logo variant="light" size="sm" decorative />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      menuTriggerRef.current?.focus()
                    }}
                    aria-label="Close navigation menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav
                  aria-label="Mobile portal links"
                  className="mt-6 flex flex-col divide-y divide-[#E2E8F0]"
                >
                  {navItems.map((item, idx) => {
                    const active = isNavItemActive(item)
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => handleNavClick(item)}
                        className={cn(
                          'flex min-h-[48px] items-center justify-between py-3 text-base font-medium',
                          active ? 'text-[#2563EB]' : 'text-[#475569]',
                        )}
                      >
                        <span>{item.label}</span>
                        <span className="cf-mono-label text-[11px] tabular-nums text-[#94A3B8]">
                          0{idx + 1}
                        </span>
                      </Link>
                    )
                  })}
                </nav>
              </div>

              <div className="space-y-3 border-t border-[#E2E8F0] pt-5">
                <button
                  type="button"
                  onClick={handleSwitchPortal}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                  <span>{isClub ? 'Switch to Sponsor view' : 'Switch to Club view'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleChangeSelection}
                  className="flex min-h-[40px] w-full items-center justify-center rounded-lg text-xs font-mono uppercase tracking-[0.08em] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Back to role select
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
        <div className="cf-container py-12 md:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-3">
              <Logo variant="light" size="md" />
              <p className="cf-mono-label text-[#475569]">
                Campus Sponsorship Directory
              </p>
              <p className="max-w-md text-sm leading-relaxed text-[#475569]">
                Clubfolio lists campus event calendars, verified footfall data,
                and sponsor categories for direct partnership outreach.
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="cf-mono-label text-[#475569]">
                {isClub ? 'Club Portal' : 'Sponsor Portal'}
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {navItems.map((item) => (
                  <li key={`footer-${item.to}`}>
                    <Link
                      to={item.to}
                      onClick={() => handleNavClick(item)}
                      className="cf-link-underline py-1 text-sm text-[#0F172A]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="cf-mono-label text-[#475569]">
                Contact &amp; Navigation
              </p>
              <div className="space-y-2 text-sm">
                <p>
                  <a
                    href="mailto:hello@clubfolio.example"
                    className="cf-link-underline py-0.5 text-[#0F172A]"
                  >
                    hello@clubfolio.example
                  </a>
                  <span className="mt-0.5 block text-xs text-[#475569]">
                    Direct partnership inquiries
                  </span>
                </p>
                <div className="pt-2 flex flex-col items-start gap-1">
                  <button
                    type="button"
                    onClick={handleSwitchPortal}
                    className="cf-link-underline min-h-[40px] py-1.5 text-sm font-medium text-[#2563EB] cursor-pointer"
                  >
                    {isClub ? 'Switch to Sponsor view' : 'Switch to Club view'}
                  </button>
                  <button
                    type="button"
                    onClick={handleChangeSelection}
                    className="cf-link-underline min-h-[40px] py-1.5 text-sm text-[#475569] cursor-pointer"
                  >
                    Back to role select
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-[#E2E8F0] pt-6 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
            <p>Clubfolio — Campus &amp; Corporate Sponsorship Directory.</p>
            <p className="cf-mono-label text-[11px]">Directory Preview</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
