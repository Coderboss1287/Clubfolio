import { AnimatePresence, motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { useAudience, type AudienceSide } from '../../hooks/useAudience'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { RoleSelectorScreen } from '../showcase/RoleSelectorScreen'
import { RoleShowcaseView } from '../showcase/RoleShowcaseView'

export function LandingGate() {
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
          key="role-selector"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0.14 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <RoleSelectorScreen onSelectRole={handleSelectRole} />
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
