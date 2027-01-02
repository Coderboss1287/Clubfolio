import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, Plus, Shield, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountSettingsModal } from '../../components/AccountSettingsModal'
import { BrandOfferModal } from '../../components/BrandOfferModal'
import {
  PortalSidebar,
  type PortalSidebarAction,
  type PortalSidebarNavItem,
} from '../../components/PortalSidebar'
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
  const [portfoliosError, setPortfoliosError] = useState<string | null>(null)
  const [myBrandOffer, setMyBrandOffer] = useState<BrandOfferPublic | null>(
    null,
  )
  const [offerModalOpen, setOfferModalOpen] = useState(false)
  const [offerPublishedBanner, setOfferPublishedBanner] = useState(false)

  const loadPortfolios = useCallback(async (isActive?: () => boolean) => {
    try {
      const items = await clubfolioService.listPortfolios(undefined, {
        throwOnError: true,
      })
      if (isActive && !isActive()) return
      setAllPortfolios(items)
      setPortfoliosError(null)
    } catch {
      if (isActive && !isActive()) return
      setPortfoliosError("Couldn't refresh live club listings. Check your connection and try again.")
    } finally {
      if (!isActive || isActive()) {
        setHasLoadedPortfolios(true)
      }
    }
  }, [])

  useEffect(() => {
    if (isClub) return
    let active = true

    const syncPortfolios = () => {
      void loadPortfolios(() => active)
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
  }, [isClub, loadPortfolios])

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
    ? clubSession?.collegeName || clubSession?.name || clubSession?.studentName || ''
    : brandSession?.companyName || brandSession?.name || ''

  const activeAccountEmail = isClub
    ? clubSession?.email || clubSession?.studentEmail || ''
    : brandSession?.email || ''

  const primaryAction: PortalSidebarAction | undefined = isClub
    ? {
        label: 'Manage Club Portfolio',
        icon: <Plus className="h-4 w-4" />,
        to: clubSession ? '/club/portfolio' : '/club/login',
      }
    : brandSession
      ? {
          label: myBrandOffer ? 'Edit Brand Offer' : 'Post Brand Offer',
          icon: <Plus className="h-4 w-4" />,
          onClick: () => setOfferModalOpen(true),
        }
      : undefined

  const navItems: PortalSidebarNavItem[] = [
    ...(!isClub && selectedCollegeId && onBackToColleges
      ? [
          {
            label: 'Back to All Colleges',
            icon: <ArrowLeft className="h-4 w-4" />,
            onClick: onBackToColleges,
          },
        ]
      : []),
    {
      label: 'Back to Role Select',
      icon: <ArrowLeft className="h-4 w-4" />,
      onClick: onBackToSelect,
    },
    {
      label: 'FAQs',
      icon: <HelpCircle className="h-4 w-4" />,
      to: '/faq',
    },
    ...((isClub ? Boolean(clubSession) : Boolean(brandSession))
      ? [
          {
            label: 'Account & Privacy',
            icon: <Shield className="h-4 w-4" />,
            onClick: () => setAccountModalOpen(true),
          },
        ]
      : []),
  ]

  const isSignedIn = isClub ? Boolean(clubSession) : Boolean(brandSession)

  const footer = (
    <footer className="border-t border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-[#525252] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
        <p className="cf-wrap-anywhere min-w-0">
          ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
          <a
            href="mailto:contact@clubfolio.in"
            className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
          >
            contact@clubfolio.in
          </a>
        </p>
        <nav aria-label="Footer policies" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
          <Link to="/faq" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            FAQs
          </Link>
          <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            Privacy Policy
          </Link>
          <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]">
            Terms of Service
          </Link>
          <Link
            to="/sponsorship-policy"
            className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
          >
            Sponsorship Policy
          </Link>
        </nav>
      </div>
    </footer>
  )

  return (
    <>
      <PortalSidebar
        logo={
          <Logo
            variant="light"
            size="sm"
            className="h-7 w-auto min-[375px]:h-8 lg:h-9"
            decorative
          />
        }
        onLogoClick={onBackToSelect}
        logoAriaLabel="Back to ClubFolio home"
        primaryAction={primaryAction}
        navItems={navItems}
        userName={isSignedIn ? activeAccountLabel : undefined}
        userEmail={isSignedIn ? activeAccountEmail : undefined}
        signOut={
          isSignedIn
            ? {
                label: 'Sign Out / Switch Account',
                onClick: handleSignOut,
              }
            : undefined
        }
        shellClassName={isClub ? 'bg-[#FAFAFA] dark:bg-[#0B0F17]' : 'bg-[#FFFFFF] dark:bg-[#0B0F17]'}
        footer={footer}
      >
        {!isClub && offerPublishedBanner && (
          <div className="mb-6">
            <div
              role="status"
              className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#166534] shadow-sm dark:border-emerald-500/40 dark:bg-emerald-950/35 dark:text-emerald-200"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D] dark:text-emerald-300" aria-hidden="true" />
                <span>
                  Brand offer published! Your partner card is now live in the Clubs portal.
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to="/club"
                  className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3 py-1.5 font-sf-rounded text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                >
                  View in Clubs Portal →
                </Link>
                <button
                  type="button"
                  onClick={() => setOfferPublishedBanner(false)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#166534] hover:bg-[#DCFCE7] dark:text-emerald-200 dark:hover:bg-emerald-900/50"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Conditional Showcase */}
        <div
          className={cn(
            'flex w-full flex-1 flex-col',
            !isCollegeSelect && 'mx-auto max-w-[1400px] justify-start',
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
                loadError={portfoliosError}
                onRetry={() => void loadPortfolios()}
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
                <p className="cf-mono-label text-xs text-[#525252] dark:text-[#94A3B8]">
                  For College Clubs &amp; Organisers
                </p>

                <h1 className="mt-3 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] min-[375px]:text-3xl md:text-4xl">
                  Partner Brands
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8] sm:text-base">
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
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 text-left dark:border-white/[0.08] dark:bg-[#141B26]"
                  >
                    <div className="min-w-0">
                      <p className="cf-tabular-code font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                        # {panel.code ?? String(index + 1).padStart(2, '0')}
                      </p>
                      <p className="break-words font-sf-display text-lg font-bold text-[#0A0A0A] dark:text-[#F8FAFC]">
                        {panel.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#0A0A0A] dark:text-[#F8FAFC]" aria-hidden="true" />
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
        </div>
      </PortalSidebar>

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
    </>
  )
}
