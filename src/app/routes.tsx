import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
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
import { loadBrandPortal } from './routeHelpers'

const BrandPortal = lazy(loadBrandPortal)

function BrandFallback() {
  const [showProgressBar, setShowProgressBar] = useState(false)

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setShowProgressBar(true)
    }, 120)
    return () => window.clearTimeout(timerId)
  }, [])

  return (
    <div
      role="status"
      className="relative min-h-[100svh] bg-[#F8FAFC] text-[#0A0A0A]"
      aria-busy="true"
    >
      <span className="sr-only">Loading Brand Portal...</span>
      {showProgressBar && (
        <div
          aria-hidden="true"
          className="cf-route-hairline fixed inset-x-0 top-0 z-50 h-[2px] overflow-hidden bg-[#0044FF]/15"
        >
          <span className="cf-route-hairline-bar block h-full w-2/5 bg-[#0044FF]" />
        </div>
      )}
      <div className="flex min-h-[100svh] flex-col lg:flex-row">
        <div
          aria-hidden="true"
          className="hidden h-[100svh] w-[236px] shrink-0 border-r border-slate-200/80 bg-white p-4 lg:block xl:w-[260px]"
        >
          <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-200/70 motion-reduce:animate-none" />
          <div className="mt-6 h-10 w-full animate-pulse rounded-xl bg-slate-200/60 motion-reduce:animate-none" />
          <div className="mt-4 space-y-2.5">
            <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
            <div className="h-9 w-4/5 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
            <div className="h-9 w-3/4 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
          </div>
        </div>
        <div aria-hidden="true" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200/70 motion-reduce:animate-none" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded-lg bg-slate-200/50 motion-reduce:animate-none" />
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-white motion-reduce:animate-none" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-white motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  )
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
