import { Navigate } from 'react-router-dom'
import { ClubPortfolioBuilder } from '../features/club/ClubPortfolioBuilder'
import { useAuthSession } from '../hooks/useAuthSession'

export function ClubPortfolioPortal() {
  const { isAuthenticated, isLoading } = useAuthSession()

  if (isLoading && !isAuthenticated) {
    return <div className="min-h-[100svh] bg-[#FFFFFF] dark:bg-[#0B0F17]" aria-busy="true" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/club/login" replace />
  }

  return <ClubPortfolioBuilder />
}
