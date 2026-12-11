import { AnimatePresence, MotionConfig, motion, useIsPresent } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BrowserRouter, useNavigate, useSearchParams } from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { ClubPortfolioPortal } from './components/ClubPortfolioPortal'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { IntroSplash } from './components/IntroSplash'
import { DrawingCursor } from './components/ui/DrawingCursor'
import { ToastProvider } from './components/ui/Toast'
import { RoleShowcaseView } from './features/showcase/RoleShowcaseView'
import { useAudience, type AudienceSide } from './hooks/useAudience'
import { useAuthSession } from './hooks/useAuthSession'
import { useReducedMotion } from './hooks/useReducedMotion'

function HeroTransitionLayer({
  reduced,
  onSelectRole,
}: {
  reduced: boolean
  onSelectRole: (role: AudienceSide, campusId?: string) => void
}) {
  const isPresent = useIsPresent()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.12 }}
      transition={{
        duration: reduced ? 0.14 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={
        isPresent
          ? 'relative min-h-[100dvh]'
          : 'pointer-events-none fixed inset-0 z-40 overflow-hidden bg-[#FFFFFF]'
      }
    >
      <HalftoneHandsHero onSelectRole={onSelectRole} />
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
          ? 'relative min-h-[100dvh]'
          : 'pointer-events-none fixed inset-0 z-30 overflow-hidden bg-[#FAF9F6]'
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

function LandingShowcaseGate() {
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
    navigate('/club/portfolio')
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

  if (requestedRole === 'club' && clubSession?.collegeId) {
    return <ClubPortfolioPortal />
  }

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <AnimatePresence initial={false}>
        {!activeRole ? (
          <HeroTransitionLayer
            key="halftone-hands-hero"
            reduced={reduced}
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

export default function App() {
  const [showIntro, setShowIntro] = useState(true)

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ToastProvider>
          {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
          <DrawingCursor />
          <ScrollManager />
          <AppRoutes landingElement={<LandingShowcaseGate />} />
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
