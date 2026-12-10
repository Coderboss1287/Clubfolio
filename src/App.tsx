import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { BrowserRouter, useSearchParams } from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { HalftoneHandsHero } from './components/HalftoneHandsHero'
import { ToastProvider } from './components/ui/Toast'
import { RoleShowcaseView } from './features/showcase/RoleShowcaseView'
import { useAudience, type AudienceSide } from './hooks/useAudience'
import { useReducedMotion } from './hooks/useReducedMotion'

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
    <AnimatePresence mode="wait">
      {!activeRole ? (
        <motion.div
          key="halftone-hands-hero"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0.14 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <HalftoneHandsHero onSelectRole={handleSelectRole} />
        </motion.div>
      ) : (
        <motion.div
          key="role-showcase"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.14 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <RoleShowcaseView
            role={activeRole}
            onSwitchRole={handleSelectRole}
            onBackToSelect={handleBackToSelect}
          />
        </motion.div>
      )}
    </AnimatePresence>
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
