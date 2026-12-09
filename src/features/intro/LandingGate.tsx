import { useSearchParams } from 'react-router-dom'
import { useAudience, type AudienceSide } from '../../hooks/useAudience'
import { RoleSelectorScreen } from '../showcase/RoleSelectorScreen'
import { RoleShowcaseView } from '../showcase/RoleShowcaseView'

export function LandingGate() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { selectAudience, clearAudience } = useAudience()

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

  if (!activeRole) {
    return <RoleSelectorScreen onSelectRole={handleSelectRole} />
  }

  return (
    <RoleShowcaseView
      role={activeRole}
      onSwitchRole={handleSelectRole}
      onBackToSelect={handleBackToSelect}
    />
  )
}
