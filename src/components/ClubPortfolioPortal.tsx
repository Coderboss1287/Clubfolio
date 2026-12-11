import { Navigate } from 'react-router-dom'
import { ClubPortfolioBuilder } from '../features/club/ClubPortfolioBuilder'
import { useAuthSession } from '../hooks/useAuthSession'

export function ClubPortfolioPortal() {
  const { clubSession } = useAuthSession()

  if (!clubSession || !clubSession.collegeId) {
    return <Navigate to="/club/login" replace />
  }

  return <ClubPortfolioBuilder />
}
