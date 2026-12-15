import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminDirectoryPage } from '../components/AdminDirectoryPage'
import { BrandLoginPage } from '../components/BrandLoginPage'
import { ClubLoginPage } from '../components/ClubLoginPage'
import { ClubOffersPortal } from '../components/ClubOffersPortal'
import { ClubPortfolioPortal } from '../components/ClubPortfolioPortal'
import { FaqPage } from '../components/FaqPage'
import {
  PrivacyPolicyPage,
  SponsorshipPolicyPage,
  TermsOfServicePage,
} from '../components/LegalPages'
import { NotFoundPage } from '../features/common/NotFoundPage'

const BrandPortal = lazy(() =>
  import('../features/brand/BrandPortal').then((mod) => ({
    default: mod.BrandPortal,
  })),
)

function BrandFallback() {
  return <div className="min-h-[100svh] bg-[#0A0A0A]" aria-busy="true" />
}

export function AppRoutes({ landingElement }: { landingElement: ReactNode }) {
  return (
    <Routes>
      <Route path="/" element={landingElement} />

      {/* Club Portal & Sub-pages */}
      <Route path="/club" element={<ClubOffersPortal />} />
      <Route path="/club/discover" element={<ClubOffersPortal />} />
      <Route path="/club/login" element={<ClubLoginPage />} />
      <Route path="/club/portfolio" element={<ClubPortfolioPortal />} />
      <Route
        path="/club/overview"
        element={<Navigate to="/club#overview" replace />}
      />
      <Route
        path="/club/opportunities"
        element={<Navigate to="/club#opportunities" replace />}
      />
      <Route
        path="/club/how-it-works"
        element={<Navigate to="/club#how-it-works" replace />}
      />
      <Route path="/club/about" element={<Navigate to="/club#about" replace />} />
      <Route path="/club/join" element={<Navigate to="/club#join" replace />} />

      {/* Brand Login & Portal */}
      <Route path="/brand/login" element={<BrandLoginPage />} />
      <Route
        path="/brand"
        element={
          <Suspense fallback={<BrandFallback />}>
            <BrandPortal />
          </Suspense>
        }
      />
      <Route
        path="/brand/overview"
        element={<Navigate to="/brand#overview" replace />}
      />
      <Route
        path="/brand/campus-network"
        element={<Navigate to="/brand#campus-network" replace />}
      />
      <Route
        path="/brand/opportunities"
        element={<Navigate to="/brand#opportunities" replace />}
      />
      <Route
        path="/brand/how-it-works"
        element={<Navigate to="/brand#how-it-works" replace />}
      />
      <Route
        path="/brand/about"
        element={<Navigate to="/brand#about" replace />}
      />
      <Route path="/brand/join" element={<Navigate to="/brand#join" replace />} />

      <Route path="/admin" element={<AdminDirectoryPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsOfServicePage />} />
      <Route path="/sponsorship-policy" element={<SponsorshipPolicyPage />} />

      {/* 404 Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
