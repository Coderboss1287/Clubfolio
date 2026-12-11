import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PortalShell, type NavItem } from '../../app/PortalShell'
import { useAudience } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useScrollSpy } from '../../hooks/useScrollSpy'
import { AssociateClubForm } from './AssociateClubForm'
import { ClubAbout } from './ClubAbout'
import { ClubDirectoryPreview } from './ClubDirectoryPreview'
import { ClubHelpList } from './ClubHelpList'
import { ClubHero } from './ClubHero'
import { ClubTimeline } from './ClubTimeline'

const BrandDirectoryView = lazy(() =>
  import('../directory/BrandDirectoryView').then((mod) => ({
    default: mod.BrandDirectoryView,
  })),
)

const ClubPortfolioBuilder = lazy(() =>
  import('./ClubPortfolioBuilder').then((mod) => ({
    default: mod.ClubPortfolioBuilder,
  })),
)

const CLUB_SECTION_IDS = [
  'overview',
  'opportunities',
  'discover-preview',
  'how-it-works',
  'about',
  'join',
] as const

const CLUB_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/club#overview', sectionId: 'overview' },
  {
    label: 'Portfolio Builder',
    to: '/club/portfolio',
    exactPath: '/club/portfolio',
  },
  {
    label: 'Discover Brands',
    to: '/club/discover',
    exactPath: '/club/discover',
  },
  {
    label: 'Partnership Opportunities',
    to: '/club#opportunities',
    sectionId: 'opportunities',
  },
  {
    label: 'How It Works',
    to: '/club#how-it-works',
    sectionId: 'how-it-works',
  },
  { label: 'About Clubfolio', to: '/club#about', sectionId: 'about' },
  { label: 'Join Network', to: '/club#join', sectionId: 'join' },
]

function ClubOverviewPage() {
  useDocumentMeta({
    title: 'Club Portal — Clubfolio',
    description:
      'Discover brands aligned with your student audience, connect with potential sponsors, and apply as an Associate Club on Clubfolio.',
    themeColor: '#F6F4EF',
  })

  return (
    <>
      <ClubHero />
      <ClubHelpList />
      <ClubDirectoryPreview />
      <ClubTimeline />
      <ClubAbout />
      <AssociateClubForm />
    </>
  )
}

export function ClubPortal() {
  const location = useLocation()
  const reduced = useReducedMotion()
  const { audience, selectAudience } = useAudience()

  useEffect(() => {
    if (audience !== 'club') {
      selectAudience('club')
    }
  }, [audience, selectAudience])

  const isDiscover = location.pathname === '/club/discover'
  const isPortfolioBuilder = location.pathname === '/club/portfolio'
  const isSubView = isDiscover || isPortfolioBuilder
  const activeSectionId = useScrollSpy(CLUB_SECTION_IDS, !isSubView)

  return (
    <PortalShell
      portal="club"
      navItems={CLUB_NAV_ITEMS}
      activeSectionId={!isSubView ? activeSectionId : undefined}
      lightHeader={isPortfolioBuilder}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={
            isPortfolioBuilder
              ? 'portfolio'
              : isDiscover
                ? 'discover'
                : 'overview'
          }
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: reduced ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {isPortfolioBuilder ? (
            <Suspense
              fallback={
                <div className="min-h-[60vh] bg-[#FFFFFF]" aria-busy="true" />
              }
            >
              <ClubPortfolioBuilder />
            </Suspense>
          ) : isDiscover ? (
            <Suspense
              fallback={
                <div className="min-h-[60vh] bg-[#F6F4EF]" aria-busy="true" />
              }
            >
              <BrandDirectoryView />
            </Suspense>
          ) : (
            <ClubOverviewPage />
          )}
        </motion.div>
      </AnimatePresence>
    </PortalShell>
  )
}
