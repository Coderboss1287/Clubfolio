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
    label: 'Discover Sponsors',
    to: '/club/discover',
    exactPath: '/club/discover',
  },
  {
    label: 'How Clubfolio Helps',
    to: '/club#opportunities',
    sectionId: 'opportunities',
  },
  {
    label: 'How It Works',
    to: '/club#how-it-works',
    sectionId: 'how-it-works',
  },
  { label: 'About', to: '/club#about', sectionId: 'about' },
  { label: 'Apply', to: '/club#join', sectionId: 'join' },
]

function ClubOverviewPage() {
  useDocumentMeta({
    title: 'Club Portal — Clubfolio',
    description:
      'Review corporate sponsors, submit your campus calendar and attendance figures, and initiate sponsorship partnerships.',
    themeColor: '#FFFFFF',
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
  const activeSectionId = useScrollSpy(CLUB_SECTION_IDS, !isDiscover)

  return (
    <PortalShell
      portal="club"
      navItems={CLUB_NAV_ITEMS}
      activeSectionId={!isDiscover ? activeSectionId : undefined}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={isDiscover ? 'discover' : 'overview'}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0.14 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {isDiscover ? (
            <Suspense
              fallback={
                <div className="min-h-[60vh] bg-[#FFFFFF]" aria-busy="true" />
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
