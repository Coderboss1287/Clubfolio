import { LayoutGroup, MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { AppRoutes } from './app/routes'
import {
  getCanonicalViewKey,
  prefetchBrandPortal,
} from './app/routeHelpers'
import { ScrollManager } from './app/ScrollManager'
import { AboutClubfolioSection } from './components/AboutClubfolioSection'
import { ApiStatusBanner } from './components/ApiStatusBanner'
import { BrandMarquee } from './components/BrandMarquee'
import { CookieConsentBanner } from './components/CookieConsentBanner'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { IntroSplash } from './components/IntroSplash'
import { LandingFaqAndFooter } from './components/LandingFaqAndFooter'
import { PageTransition } from './components/PageTransition'
import { ScrollProgress } from './components/ScrollProgress'
import { ToastProvider } from './components/ui/Toast'
import { ThemeProvider } from './context/ThemeProvider'
import { RoleShowcaseView } from './features/showcase/RoleShowcaseView'
import { useAudience, type AudienceSide } from './hooks/useAudience'
import { useAuthSession } from './hooks/useAuthSession'

function LandingShowcaseGate({
  introReady,
  displayedSearch,
}: {
  introReady: boolean
  displayedSearch: string
}) {
  const navigate = useNavigate()
  const [, setSearchParams] = useSearchParams()
  const { selectAudience, clearAudience } = useAudience()
  const { isAuthenticated, isLoading } = useAuthSession()

  const activeParams = new URLSearchParams(displayedSearch)
  const rawRole = activeParams.get('role')
  const requestedRole: AudienceSide | null =
    rawRole === 'club' || rawRole === 'brand' ? rawRole : null
  const activeRole: AudienceSide | null =
    requestedRole === 'brand' && !isAuthenticated ? null : requestedRole
  const activeCampusId =
    activeRole === 'brand' ? activeParams.get('campus') : null

  useEffect(() => {
    if (requestedRole === 'brand' && !isLoading && !isAuthenticated) {
      const campus = new URLSearchParams(displayedSearch).get('campus')
      navigate(
        campus
          ? `/brand/login?campus=${encodeURIComponent(campus)}`
          : '/brand/login',
        { replace: true },
      )
    }
  }, [isAuthenticated, isLoading, navigate, requestedRole, displayedSearch])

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

  const handleHoverSide = (side: AudienceSide | null) => {
    if (side === 'brand') {
      prefetchBrandPortal()
    }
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
    return (
      <div
        className="min-h-[100svh] bg-[#FFFFFF] transition-colors duration-300 dark:bg-[#0B0F17]"
        aria-busy="true"
      />
    )
  }

  if (requestedRole === 'club' && isAuthenticated) {
    return <Navigate to="/club" replace />
  }

  if (!activeRole) {
    return (
      <div
        className="relative min-h-[100svh] overflow-x-clip"
        data-cf-landing-shell
      >
        <HalftoneHandsHero
          onSelectRole={handleSelectRole}
          onHoverSide={handleHoverSide}
          introReady={introReady}
        />
        <BrandMarquee />
        <div id="about" className="scroll-mt-4" />
        <AboutClubfolioSection />
        <div
          className="bg-[#FAFAFA] pt-14 transition-colors duration-300 dark:bg-[#0B0F17] sm:pt-20"
          aria-hidden="true"
        />
        <LandingFaqAndFooter />
      </div>
    )
  }

  return (
    <div className="relative min-h-[100svh] overflow-x-clip">
      <RoleShowcaseView
        role={activeRole}
        selectedCollegeId={activeCampusId}
        onSelectCollege={handleSelectCollege}
        onBackToColleges={handleBackToColleges}
        onBackToSelect={handleBackToSelect}
      />
    </div>
  )
}

function AppShell() {
  const [showIntro, setShowIntro] = useState(true)
  const location = useLocation()
  const viewKey = getCanonicalViewKey(location.pathname, location.search)
  const isHomeLanding = viewKey === 'home'

  return (
    <LayoutGroup>
      <ToastProvider>
        <ApiStatusBanner />
        {isHomeLanding && <ScrollProgress />}
        {showIntro && (
          <IntroSplash
            instantHandover={isHomeLanding}
            onComplete={() => setShowIntro(false)}
          />
        )}
        <ScrollManager />
        <PageTransition>
          {(displayedLocation) => (
            <AppRoutes
              location={displayedLocation}
              landingElement={
                <LandingShowcaseGate
                  introReady={!showIntro}
                  displayedSearch={displayedLocation.search}
                />
              }
            />
          )}
        </PageTransition>
        <CookieConsentBanner />
      </ToastProvider>
    </LayoutGroup>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppShell />
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  )
}
