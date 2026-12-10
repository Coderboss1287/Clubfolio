import { AnimatePresence, MotionConfig, motion, useIsPresent } from 'framer-motion'
import { BrowserRouter, useSearchParams } from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { ToastProvider } from './components/ui/Toast'
import { RoleShowcaseView } from './features/showcase/RoleShowcaseView'
import { useAudience, type AudienceSide } from './hooks/useAudience'
import { useReducedMotion } from './hooks/useReducedMotion'

function HeroTransitionLayer({
  reduced,
  onSelectRole,
}: {
  reduced: boolean
  onSelectRole: (role: AudienceSide) => void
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
          : 'pointer-events-none fixed inset-0 z-40 overflow-hidden bg-[#FAF9F6]'
      }
    >
      <HalftoneHandsHero onSelectRole={onSelectRole} />
    </motion.div>
  )
}

function ShowcaseTransitionLayer({
  reduced,
  role,
  onSwitchRole,
  onBackToSelect,
}: {
  reduced: boolean
  role: AudienceSide
  onSwitchRole: (role: AudienceSide) => void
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
          : 'pointer-events-none fixed inset-0 z-30 overflow-hidden'
      }
    >
      <RoleShowcaseView
        role={role}
        onSwitchRole={onSwitchRole}
        onBackToSelect={onBackToSelect}
      />
    </motion.div>
  )
}

function LandingShowcaseGate() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { selectAudience, clearAudience } = useAudience()
  const reduced = useReducedMotion()

  const rawRole = searchParams.get('role')
  const activeRole: AudienceSide | null =
    rawRole === 'club' || rawRole === 'brand' ? rawRole : null

  const handleSelectRole = (role: AudienceSide) => {
    selectAudience(role)
    setSearchParams({ role })
  }

  const handleBackToSelect = () => {
    clearAudience()
    setSearchParams({})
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
            onSwitchRole={handleSelectRole}
            onBackToSelect={handleBackToSelect}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ToastProvider>
          <ScrollManager />
          <AppRoutes landingElement={<LandingShowcaseGate />} />
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
