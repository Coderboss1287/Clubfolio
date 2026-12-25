import { AnimatePresence, LayoutGroup, MotionConfig, motion, useIsPresent } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { AboutClubfolioSection } from './components/AboutClubfolioSection'
import { ApiStatusBanner } from './components/ApiStatusBanner'
import { BrandMarquee } from './components/BrandMarquee'
import { CapabilityTicker } from './components/CapabilityTicker'
import { CookieConsentBanner } from './components/CookieConsentBanner'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { IntroSplash } from './components/IntroSplash'
import { LandingFaqAndFooter } from './components/LandingFaqAndFooter'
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
      <CapabilityTicker />
      <BrandMarquee />
      <div id="about" className="scroll-mt-4" />
      <AboutClubfolioSection />
      <LandingFaqAndFooter />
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
  const { isAuthenticated, isLoading } = useAuthSession()
  const reduced = useReducedMotion()

  const rawRole = searchParams.get('role')
  const requestedRole: AudienceSide | null =
    rawRole === 'club' || rawRole === 'brand' ? rawRole : null
  const activeRole: AudienceSide | null =
    requestedRole === 'brand' && !isAuthenticated ? null : requestedRole
  const activeCampusId =
    activeRole === 'brand' ? searchParams.get('campus') : null

  useEffect(() => {
    if (requestedRole === 'brand' && !isLoading && !isAuthenticated) {
      const campus = searchParams.get('campus')
      navigate(
        campus
          ? `/brand/login?campus=${encodeURIComponent(campus)}`
          : '/brand/login',
        { replace: true },
      )
    }
  }, [isAuthenticated, isLoading, navigate, requestedRole, searchParams])

  const handleSelectRole = (role: AudienceSide, campusId?: string) => {
    selectAudience(role)
    if (role === 'brand') {
      if (!isAuthenticated) {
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

    if (!isAuthenticated) {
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

  if (requestedRole === 'brand' && isLoading && !isAuthenticated) {
    return <div className="min-h-[100svh] bg-[#FFFFFF]" aria-busy="true" />
  }

  if (requestedRole === 'club' && isAuthenticated) {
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
