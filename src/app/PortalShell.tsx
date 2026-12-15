import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { PortalTone } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'
import { useAudience } from '../hooks/useAudience'
import { useAuthSession } from '../hooks/useAuthSession'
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
  lightHeader?: boolean
  children: ReactNode
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function PortalShell({
  portal,
  navItems,
  activeSectionId,
  lightHeader = false,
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
  const { brandSession, clubSession, signOutBrand, signOutClub } =
    useAuthSession()
  const drawerRef = useRef<HTMLDivElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)

  const isClub = portal === 'club'
  const isLightShell = isClub || lightHeader

  // Escape key, focus trap, and scroll lock for mobile drawer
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
    <div
      className={cn(
        'min-h-[100svh] flex flex-col',
        lightHeader
          ? 'bg-[#FFFFFF] text-[#0A0A0A]'
          : isClub
            ? 'bg-[#FAFAFA] text-[#0A0A0A]'
            : 'bg-[#0A0A0A] text-[#FAFAFA]',
      )}
    >
      <a href="#main-content" className="cf-skip-link">
        Skip to main content
      </a>

      {/* Sticky Editorial Header */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b',
          lightHeader
            ? 'border-[#E5E5E5] bg-[#FFFFFF]'
            : isClub
              ? 'border-[#E5E5E5] bg-[#FAFAFA]'
              : 'border-[rgba(255,255,255,0.12)] bg-[#0A0A0A]',
        )}
      >
        <div className="cf-container flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <Link
            to={isClub ? '/club' : '/brand'}
            aria-label={`Clubfolio ${isClub ? 'Club' : 'Brand'} Portal home`}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-[6px]"
          >
            <Logo variant={isLightShell ? 'light' : 'dark'} size="sm" decorative />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label={`${isClub ? 'Club' : 'Brand'} portal navigation`}
            className="hidden items-center gap-3.5 lg:flex xl:gap-7"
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
                    'cf-link-underline py-1.5 text-xs font-medium tracking-[-0.005em] transition-colors whitespace-nowrap xl:text-sm',
                    isLightShell
                      ? active
                        ? 'text-[#0A0A0A]'
                        : 'text-[#525252] hover:text-[#0A0A0A]'
                      : active
                        ? 'text-[#FAFAFA]'
                        : 'text-[#A3A3A3] hover:text-[#FAFAFA]',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              to="/faq"
              className={cn(
                'cf-link-underline py-1.5 text-xs font-medium tracking-[-0.005em] transition-colors whitespace-nowrap xl:text-sm',
                isLightShell
                  ? 'text-[#525252] hover:text-[#0A0A0A]'
                  : 'text-[#A3A3A3] hover:text-[#FAFAFA]',
              )}
            >
              FAQs
            </Link>
          </nav>

          {/* Right side controls */}
          <div className="flex items-center gap-2 shrink-0">
            {(isClub ? Boolean(clubSession) : Boolean(brandSession)) && (
              <button
                type="button"
                onClick={() => {
                  if (isClub) {
                    signOutClub()
                    navigate('/club/login')
                  } else {
                    signOutBrand()
                    navigate('/brand/login')
                  }
                }}
                className={cn(
                  'hidden md:inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3 py-2 font-sf-rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  isLightShell
                    ? 'border-[#E5E5E5] bg-[#FFFFFF] text-[#525252] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                    : 'border-[rgba(255,255,255,0.2)] text-[#A3A3A3] hover:text-[#FAFAFA]',
                )}
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Sign Out / Switch Account</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSwitchPortal}
              className={cn(
                'hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border px-3 py-2 font-sf-rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap xl:gap-2 xl:px-3.5',
                isLightShell
                  ? 'border-[rgba(16,20,38,0.18)] text-[#101426] hover:bg-[#ECE8DF]'
                  : 'border-[rgba(246,244,239,0.2)] text-[#F6F4EF] hover:bg-[#202231]',
              )}
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isClub ? 'Switch to Brand view' : 'Switch to Club view'}</span>
            </button>

            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-portal-drawer"
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center rounded-[8px] border lg:hidden cursor-pointer',
                isLightShell
                  ? 'border-[rgba(16,20,38,0.16)] text-[#101426] hover:bg-[#ECE8DF]'
                  : 'border-[rgba(246,244,239,0.18)] text-[#F6F4EF] hover:bg-[#202231]',
              )}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-height slide-in drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="fixed inset-0 bg-[#101426]/65"
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0.1 : 0.2 }}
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
              transition={{ duration: reduced ? 0.15 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'isolate fixed inset-y-0 right-0 flex w-full max-w-sm flex-col justify-between border-l p-6',
                isLightShell
                  ? 'border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A]'
                  : 'border-[rgba(255,255,255,0.14)] bg-[#0A0A0A] text-[#FAFAFA]',
              )}
            >
              <div>
                <div className="flex items-center justify-between border-b border-current/10 pb-4">
                  <Logo variant={isLightShell ? 'light' : 'dark'} size="sm" decorative />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      menuTriggerRef.current?.focus()
                    }}
                    aria-label="Close navigation menu"
                    className={cn(
                      'inline-flex h-11 w-11 items-center justify-center rounded-[8px] border cursor-pointer',
                      isLightShell
                        ? 'border-[#E5E5E5] hover:bg-[#FAFAFA]'
                        : 'border-[rgba(255,255,255,0.18)] hover:bg-[#171717]',
                    )}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav
                  aria-label="Mobile portal links"
                  className="mt-6 flex flex-col divide-y divide-current/10"
                >
                  {navItems.map((item, idx) => {
                    const active = isNavItemActive(item)
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => handleNavClick(item)}
                        className={cn(
                          'flex min-h-[48px] items-center justify-between -mx-3 px-3 py-1.5 rounded-lg text-base font-medium',
                          active
                            ? isLightShell
                              ? 'bg-[#FAFAFA] text-[#0A0A0A]'
                              : 'bg-[#171717] text-[#FAFAFA]'
                            : isLightShell
                              ? 'text-[#525252]'
                              : 'text-[#A3A3A3]',
                        )}
                      >
                        <span>{item.label}</span>
                        <span className="cf-mono-label text-xs opacity-65">
                          0{idx + 1}
                        </span>
                      </Link>
                    )
                  })}
                  <Link
                    to="/faq"
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex min-h-[48px] items-center justify-between -mx-3 px-3 py-1.5 rounded-lg text-base font-medium',
                      isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                    )}
                  >
                    <span>FAQs</span>
                    <span className="cf-mono-label text-xs opacity-65">FAQ</span>
                  </Link>
                </nav>
              </div>

              <div className="space-y-3 border-t border-current/10 pt-5">
                <button
                  type="button"
                  onClick={handleSwitchPortal}
                  className={cn(
                    'flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[8px] border px-4 py-2.5 text-sm font-medium cursor-pointer',
                    isLightShell
                      ? 'border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#FAFAFA]'
                      : 'border-[rgba(255,255,255,0.22)] text-[#FAFAFA] hover:bg-[#171717]',
                  )}
                >
                  <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isClub ? 'Switch to Brand view' : 'Switch to Club view'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleChangeSelection}
                  className={cn(
                    'flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] text-xs font-mono uppercase tracking-[0.12em] cursor-pointer',
                    isLightShell ? 'text-[#525252] hover:text-[#0A0A0A]' : 'text-[#A3A3A3] hover:text-[#FAFAFA]',
                  )}
                >
                  Change selection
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
      <footer
        className={cn(
          'border-t',
          isLightShell
            ? 'border-[#E5E5E5] bg-[#FAFAFA] text-[#0A0A0A]'
            : 'border-[rgba(255,255,255,0.12)] bg-[#0A0A0A] text-[#FAFAFA]',
        )}
      >
        <div className="cf-container py-12 md:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <Logo variant={isLightShell ? 'light' : 'dark'} size="md" />
              <p
                className={cn(
                  'cf-mono-label',
                  isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                )}
              >
                Where Brands Meet Campus.
              </p>
              <p
                className={cn(
                  'max-w-md text-sm leading-relaxed',
                  isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                )}
              >
                Clubfolio is an early-stage network. Brands shown are illustrative
                prospects, not confirmed partners.
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p
                className={cn(
                  'cf-mono-label',
                  isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                )}
              >
                {isClub ? 'Club Portal' : 'Brand Portal'}
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {navItems.map((item) => (
                  <li key={`footer-${item.to}`}>
                    <Link
                      to={item.to}
                      onClick={() => handleNavClick(item)}
                      className={cn(
                        'cf-link-underline py-1 text-sm',
                        isLightShell ? 'text-[#0A0A0A]' : 'text-[#FAFAFA]',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p
                className={cn(
                  'cf-mono-label',
                  isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                )}
              >
                Contact &amp; Switching
              </p>
              <div className="space-y-2 text-sm">
                <p>
                  <a
                    href="mailto:clubfolio01@gmail.com"
                    className="cf-link-underline py-0.5"
                  >
                    clubfolio01@gmail.com
                  </a>
                  <span
                    className={cn(
                      'block text-xs mt-0.5',
                      isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                    )}
                  >
                    ClubFolio · Navi Mumbai, Maharashtra, India
                  </span>
                </p>
                <div className="pt-2 flex flex-col items-start gap-1">
                  <button
                    type="button"
                    onClick={handleSwitchPortal}
                    className="cf-link-underline min-h-[44px] py-2 text-sm font-medium cursor-pointer"
                  >
                    {isClub ? 'Switch to Brand view' : 'Switch to Club view'}
                  </button>
                  <button
                    type="button"
                    onClick={handleChangeSelection}
                    className={cn(
                      'cf-link-underline min-h-[44px] py-2 text-sm cursor-pointer',
                      isLightShell ? 'text-[#525252]' : 'text-[#A3A3A3]',
                    )}
                  >
                    Change selection
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            className={cn(
              'mt-10 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between',
              isLightShell
                ? 'border-[#E5E5E5] text-[#525252]'
                : 'border-[rgba(255,255,255,0.1)] text-[#A3A3A3]',
            )}
          >
            <p>Clubfolio — Campus Partnership Network · Navi Mumbai, Maharashtra, India.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/faq" className="cf-link-underline">
                FAQs
              </Link>
              <Link to="/privacy" className="cf-link-underline">
                Privacy Policy
              </Link>
              <Link to="/terms" className="cf-link-underline">
                Terms of Service
              </Link>
              <Link to="/sponsorship-policy" className="cf-link-underline">
                Sponsorship Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
