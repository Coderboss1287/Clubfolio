import { AnimatePresence, LayoutGroup, MotionConfig, motion, useIsPresent } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { AboutClubfolioSection } from './components/AboutClubfolioSection'
import { ApiStatusBanner } from './components/ApiStatusBanner'
import { CookieConsentBanner } from './components/CookieConsentBanner'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { IntroSplash } from './components/IntroSplash'
import { ToastProvider } from './components/ui/Toast'
import { RoleShowcaseView } from './features/showcase/RoleShowcaseView'
import { useAudience, type AudienceSide } from './hooks/useAudience'
import { useAuthSession } from './hooks/useAuthSession'
import { useReducedMotion } from './hooks/useReducedMotion'

function HeroTransitionLayer({
  reduced,
  introReady,
  onSelectRole,
}: {
  reduced: boolean
  introReady: boolean
  onSelectRole: (role: AudienceSide, campusId?: string) => void
}) {
  const isPresent = useIsPresent()

  return (
    <motion.div
      initial={introReady ? { opacity: 0 } : false}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.12 }}
      transition={{
        duration: reduced ? 0.14 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={
        isPresent
          ? 'relative min-h-[100svh] overflow-x-clip'
          : 'pointer-events-none fixed inset-0 z-40 overflow-hidden bg-[#FFFFFF]'
      }
    >
      <HalftoneHandsHero onSelectRole={onSelectRole} introReady={introReady} />
      <AboutClubfolioSection />
      <footer className="relative z-10 border-t border-[#E5E5E5] bg-[#FFFFFF] px-3 py-3.5 min-[375px]:px-4 md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#525252] sm:flex-row xl:max-w-7xl">
          <p className="cf-wrap-anywhere min-w-0">
            Clubfolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:clubfolio01@gmail.com"
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              clubfolio01@gmail.com
            </a>
          </p>
          <nav
            aria-label="Footer policies"
            className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#525252]"
          >
            <Link to="/faq" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              FAQs
            </Link>
            <Link to="/privacy" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </motion.div>
  )
}

function ShowcaseTransitionLayer({
  reduced,
  role,
  selectedCollegeId,
  onSelectCollege,
  onBackToColleges,
  onBackToSelect,
}: {
  reduced: boolean
  role: AudienceSide
  selectedCollegeId: string | null
  onSelectCollege: (collegeId: string) => void
  onBackToColleges: () => void
  onBackToSelect: () => void
}) {
  const isPresent = useIsPresent()

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{
        duration: reduced ? 0.14 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={
        isPresent
          ? 'relative min-h-[100svh]'
          : 'pointer-events-none fixed inset-0 z-30 overflow-hidden bg-[#FAFAFA]'
      }
    >
      <RoleShowcaseView
        role={role}
        selectedCollegeId={selectedCollegeId}
        onSelectCollege={onSelectCollege}
        onBackToColleges={onBackToColleges}
        onBackToSelect={onBackToSelect}
      />
    </motion.div>
  )
}

function LandingShowcaseGate({ introReady }: { introReady: boolean }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { selectAudience, clearAudience } = useAudience()
  const { brandSession, clubSession } = useAuthSession()
  const reduced = useReducedMotion()

  const rawRole = searchParams.get('role')
  const requestedRole: AudienceSide | null =
    rawRole === 'club' || rawRole === 'brand' ? rawRole : null
  const activeRole: AudienceSide | null =
    requestedRole === 'brand' && !brandSession ? null : requestedRole
  const activeCampusId =
    activeRole === 'brand' ? searchParams.get('campus') : null

  useEffect(() => {
    if (requestedRole === 'brand' && !brandSession) {
      const campus = searchParams.get('campus')
      navigate(
        campus
          ? `/brand/login?campus=${encodeURIComponent(campus)}`
          : '/brand/login',
        { replace: true },
      )
    }
  }, [brandSession, navigate, requestedRole, searchParams])

  const handleSelectRole = (role: AudienceSide, campusId?: string) => {
    selectAudience(role)
    if (role === 'brand') {
      if (!brandSession) {
        navigate(
          campusId
            ? `/brand/login?campus=${encodeURIComponent(campusId)}`
            : '/brand/login',
        )
        return
      }
      if (campusId) {
        setSearchParams({ role, campus: campusId })
        return
      }
      setSearchParams({ role })
      return
    }

    if (!clubSession) {
      navigate('/club/login')
      return
    }
    navigate('/club')
  }

  const handleSelectCollege = (collegeId: string) => {
    setSearchParams({ role: 'brand', campus: collegeId })
  }

  const handleBackToColleges = () => {
    setSearchParams({ role: 'brand' })
  }

  const handleBackToSelect = () => {
    clearAudience()
    setSearchParams({})
  }

  if (requestedRole === 'club' && clubSession) {
    return <Navigate to="/club" replace />
  }

  return (
    <div className="relative min-h-[100svh] overflow-x-clip">
      <AnimatePresence initial={false}>
        {!activeRole ? (
          <HeroTransitionLayer
            key="halftone-hands-hero"
            reduced={reduced}
            introReady={introReady}
            onSelectRole={handleSelectRole}
          />
        ) : (
          <ShowcaseTransitionLayer
            key="role-showcase"
            reduced={reduced}
            role={activeRole}
            selectedCollegeId={activeCampusId}
            onSelectCollege={handleSelectCollege}
            onBackToColleges={handleBackToColleges}
            onBackToSelect={handleBackToSelect}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function AppShell() {
  const [showIntro, setShowIntro] = useState(true)
  const location = useLocation()
  const isHomeLanding =
    (location.pathname === '/' || location.pathname === '') &&
    !location.search.includes('role=')

  return (
    <LayoutGroup>
      <ToastProvider>
        <ApiStatusBanner />
        {showIntro && (
          <IntroSplash
            instantHandover={isHomeLanding}
            onComplete={() => setShowIntro(false)}
          />
        )}
        <ScrollManager />
        <AppRoutes
          landingElement={<LandingShowcaseGate introReady={!showIntro} />}
        />
        <CookieConsentBanner />
      </ToastProvider>
    </LayoutGroup>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  )
}
