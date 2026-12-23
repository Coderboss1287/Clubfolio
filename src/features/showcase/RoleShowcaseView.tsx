import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, LogOut, Plus, Shield, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountSettingsModal } from '../../components/AccountSettingsModal'
import { BrandOfferModal } from '../../components/BrandOfferModal'
import { MobileHeaderMenu, type MobileMenuItem } from '../../components/MobileHeaderMenu'
import { Logo } from '../../components/ui/Logo'
import { HoverExpand_001 } from '../../components/ui/skiper-ui/skiper52'
import { PARTNER_BRAND_PANELS } from '../../data/showcase'
import type { AudienceSide } from '../../hooks/useAudience'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'
import { clubfolioService } from '../../services/api'
import type { BrandOfferPublic } from '../../types/marketplace'
import type { ClubPortfolio } from '../../types/portfolio'
import { PartnerCollegesScrollShowcase } from './PartnerCollegesScrollShowcase'

export interface RoleShowcaseViewProps {
  role: AudienceSide
  selectedCollegeId?: string | null
  onSelectCollege?: (collegeId: string) => void
  onBackToColleges?: () => void
  onBackToSelect: () => void
}

export function RoleShowcaseView({
  role,
  selectedCollegeId = null,
  onBackToColleges,
  onBackToSelect,
}: RoleShowcaseViewProps) {
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const { brandSession, clubSession, signOutBrand, signOutClub, deleteAccount } =
    useAuthSession()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const isClub = role === 'club'
  const isCollegeSelect = !isClub

  const [allPortfolios, setAllPortfolios] = useState<ClubPortfolio[]>(() =>
    clubfolioService.getCachedPortfolios(),
  )
  const [hasLoadedPortfolios, setHasLoadedPortfolios] = useState(false)
  const [myBrandOffer, setMyBrandOffer] = useState<BrandOfferPublic | null>(
    null,
  )
  const [offerModalOpen, setOfferModalOpen] = useState(false)
  const [offerPublishedBanner, setOfferPublishedBanner] = useState(false)

  useEffect(() => {
    if (isClub) return
    let active = true

    const syncPortfolios = () => {
      void clubfolioService.listPortfolios().then((items) => {
        if (!active) return
        setAllPortfolios(items)
        setHasLoadedPortfolios(true)
      })
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPortfolios()
      }
    }

    syncPortfolios()
    window.addEventListener('clubfolio:portfolios-updated', syncPortfolios)
    window.addEventListener('focus', syncPortfolios)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', syncPortfolios)
      window.removeEventListener('focus', syncPortfolios)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [isClub])

  useEffect(() => {
    if (isClub || !brandSession?.email) return
    let active = true

    void clubfolioService.getMyBrandOffer(brandSession.email).then((offer) => {
      if (!active) return
      setMyBrandOffer(offer)
    })

    return () => {
      active = false
    }
  }, [isClub, brandSession?.email])

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : 'Registered Colleges & Clubs — ClubFolio',
    description: isClub
      ? 'Brands funding college fests, hackathons, and campus activations on Clubfolio.'
      : 'Pick from Mumbai & Navi Mumbai student clubs and sponsor upcoming college fests on Clubfolio.',
    themeColor: isClub ? '#F6F4EF' : '#FAF9F6',
  })

  const handleBackClick =
    !isClub && selectedCollegeId && onBackToColleges
      ? onBackToColleges
      : onBackToSelect

  const backButtonLabel =
    !isClub && selectedCollegeId && onBackToColleges
      ? 'Back to All Colleges'
      : 'Back to Role Select'

  const handleSignOut = () => {
    if (isClub) {
      signOutClub()
      navigate('/club/login')
      return
    }
    signOutBrand()
    navigate('/brand/login')
  }

  const activeAccountLabel = isClub
    ? clubSession?.collegeName
    : brandSession?.companyName

  const activeAccountEmail = isClub
    ? clubSession?.email || clubSession?.studentEmail || ''
    : brandSession?.email || ''

  const mobileMenuUserName = isClub
    ? (clubSession?.name || clubSession?.studentName || 'Club Lead').trim()
    : (brandSession?.companyName || brandSession?.name || 'Brand Partner').trim()

  const mobileMenuItems: MobileMenuItem[] = isClub
    ? [
        {
          label: 'Manage Club Portfolio',
          icon: <Plus className="h-4 w-4" />,
          tone: 'primary',
          onSelect: () => navigate(clubSession ? '/club/portfolio' : '/club/login'),
        },
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label: '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackClick,
        },
        ...(clubSession
          ? [
              {
                label: 'Account & Privacy',
                icon: <Shield className="h-4 w-4" />,
                onSelect: () => setAccountModalOpen(true),
              },
              {
                label: 'Sign Out',
                icon: <LogOut className="h-4 w-4" />,
                tone: 'danger' as const,
                dividerBefore: true,
                onSelect: handleSignOut,
              },
            ]
          : []),
      ]
    : [
        ...(brandSession
          ? [
              {
                label: '+ Post Brand Offer',
                icon: <Plus className="h-4 w-4" />,
                tone: 'primary' as const,
                onSelect: () => setOfferModalOpen(true),
              },
            ]
          : []),
        {
          label: 'FAQs',
          icon: <HelpCircle className="h-4 w-4" />,
          onSelect: () => navigate('/faq'),
        },
        {
          label:
            selectedCollegeId && onBackToColleges
              ? '← Back to All Colleges'
              : '← Back to Role Select',
          icon: <ArrowLeft className="h-4 w-4" />,
          onSelect: handleBackClick,
        },
        ...(selectedCollegeId && onBackToColleges
          ? [
              {
                label: '← Back to Role Select',
                icon: <ArrowLeft className="h-4 w-4" />,
                onSelect: onBackToSelect,
              },
            ]
          : []),
        ...(brandSession
          ? [
              {
                label: 'Account & Privacy',
                icon: <Shield className="h-4 w-4" />,
                onSelect: () => setAccountModalOpen(true),
              },
              {
                label: 'Sign Out',
                icon: <LogOut className="h-4 w-4" />,
                tone: 'danger' as const,
                dividerBefore: true,
                onSelect: handleSignOut,
              },
            ]
          : []),
      ]

  const laptopDropdownItems: MobileMenuItem[] = mobileMenuItems.filter(
    (item) =>
      item.label !== '+ Post Brand Offer' &&
      item.label !== 'Manage Club Portfolio',
  )

  return (
    <div
      className={cn(
        'flex min-h-[100svh] flex-col overflow-x-clip transition-colors duration-300',
        isClub
          ? 'bg-[#FAFAFA] text-[#0A0A0A]'
          : 'bg-[#FFFFFF] text-[#0A0A0A]',
      )}
    >
      {/* Top Header with Logo, Session Sign Out & Context-Aware Back Button */}
      <header
        className="cf-safe-top fixed inset-x-0 top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF]"
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio home"
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-lg md:min-h-[44px]"
          >
            <Logo
              variant="light"
              size="sm"
              className="h-7 w-auto min-[375px]:h-8 lg:h-9 xl:h-11"
              decorative
            />
          </button>

          <MobileHeaderMenu
            userName={mobileMenuUserName}
            userEmail={activeAccountEmail}
            items={mobileMenuItems}
            triggerLabel="Menu"
            containerClassName="lg:hidden"
          />

          {/* Laptop header (1024px - 1279px): compact FAQs link + primary role CTA + Account / Menu dropdown */}
          <div className="hidden items-center gap-2.5 lg:flex xl:hidden">
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            {isClub ? (
              <Link
                to={clubSession ? '/club/portfolio' : '/club/login'}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Manage Club Portfolio</span>
              </Link>
            ) : (
              brandSession && (
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(true)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer'}</span>
                </button>
              )
            )}

            <MobileHeaderMenu
              userName={mobileMenuUserName}
              userEmail={activeAccountEmail}
              items={laptopDropdownItems}
              triggerLabel="Account / Menu"
              containerClassName="hidden lg:block xl:hidden"
            />
          </div>

          <div className="hidden min-w-0 items-center gap-2 xl:flex">
            <Link
              to="/faq"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            {activeAccountLabel && (
              <span className="hidden max-w-[140px] truncate rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#0A0A0A] md:inline-flex 2xl:max-w-[220px]">
                {activeAccountLabel}
              </span>
            )}

            {(isClub ? Boolean(clubSession) : Boolean(brandSession)) && (
              <>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(true)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Account &amp; Privacy</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Sign Out / Switch Account</span>
                </button>
              </>
            )}

            {isClub ? (
              <Link
                to={clubSession ? '/club/portfolio' : '/club/login'}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] sm:px-4"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Manage Club Portfolio</span>
              </Link>
            ) : (
              brandSession && (
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(true)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF] sm:px-4"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer'}</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={handleBackClick}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{backButtonLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {!isClub && offerPublishedBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-30 px-4 sm:px-6">
          <div
            role="status"
            className="pointer-events-auto mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#166534] shadow-sm"
          >
            <div className="flex min-w-0 items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>
                Brand offer published! Your partner card is now live in the Clubs portal.
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/club"
                className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF]"
              >
                View in Clubs Portal →
              </Link>
              <button
                type="button"
                onClick={() => setOfferPublishedBanner(false)}
                aria-label="Dismiss notification"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#166534] hover:bg-[#DCFCE7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Conditional Showcase */}
      <main
        className={cn(
          'flex w-full flex-1 flex-col',
          !isCollegeSelect &&
            'mx-auto max-w-6xl justify-start px-3 pt-24 pb-12 min-[375px]:px-4 md:px-6 md:pt-28 lg:px-8 xl:max-w-7xl',
        )}
      >
        <AnimatePresence mode="wait">
          {isCollegeSelect ? (
            <motion.div
              key="brand-partner-colleges-3d"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{
                duration: reduced ? 0.14 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="isolate w-full"
            >
              <PartnerCollegesScrollShowcase
                portfolios={allPortfolios}
                hasLoaded={hasLoadedPortfolios}
                campusFilterSlug={selectedCollegeId}
                onClearCampusFilter={onBackToColleges}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${role}-overview`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{
                duration: reduced ? 0.14 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="isolate flex w-full flex-col items-center"
            >
              {/* Page Header */}
              <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
                <p className="cf-mono-label text-xs text-[#525252]">
                  For College Clubs &amp; Organisers
                </p>

                <h1 className="mt-3 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl">
                  Partner Brands
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                  Brands funding college fests, hackathons, and campus stalls
                </p>
              </div>

              <div className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-5 xl:hidden">
                {PARTNER_BRAND_PANELS.map((panel, index) => (
                  <button
                    key={panel.id ?? `club-panel-${index}`}
                    type="button"
                    onClick={() => {
                      if (panel.id) {
                        navigate(`/club?brand=${encodeURIComponent(panel.id)}#join`)
                      } else {
                        navigate('/club#join')
                      }
                    }}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-left"
                  >
                    <div className="min-w-0">
                      <p className="cf-tabular-code font-sf-rounded text-xs font-bold text-[#1D4ED8]">
                        # {panel.code ?? String(index + 1).padStart(2, '0')}
                      </p>
                      <p className="break-words font-sf-display text-lg font-bold text-[#0A0A0A]">
                        {panel.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#0A0A0A]" aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="hidden w-full xl:block">
                <HoverExpand_001
                  key={`gallery-club-${PARTNER_BRAND_PANELS.length}`}
                  images={PARTNER_BRAND_PANELS}
                  theme="dark"
                  expandedLayout
                  onPanelSelect={(panel) => {
                    if (panel.id) {
                      navigate(`/club?brand=${encodeURIComponent(panel.id)}#join`)
                    } else {
                      navigate('/club#join')
                    }
                  }}
                  className="px-0"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {offerModalOpen && brandSession && (
        <BrandOfferModal
          brandSession={brandSession}
          existingOffer={myBrandOffer}
          onSaved={(savedOffer) => {
            setMyBrandOffer(savedOffer)
            setOfferModalOpen(false)
            setOfferPublishedBanner(true)
          }}
          onClose={() => setOfferModalOpen(false)}
        />
      )}

      <AccountSettingsModal
        open={accountModalOpen}
        userEmail={activeAccountEmail}
        roleLabel={isClub ? 'Club Lead' : 'Brand Partner'}
        onClose={() => setAccountModalOpen(false)}
        onDeleteAccount={deleteAccount}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <footer className="cf-safe-bottom mt-auto border-t border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-3 px-4 py-6 text-center text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
          <p className="cf-wrap-anywhere min-w-0">
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:contact@clubfolio.in"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              contact@clubfolio.in
            </a>
          </p>
          <nav aria-label="Footer policies" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
            <Link to="/faq" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              FAQs
            </Link>
            <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
