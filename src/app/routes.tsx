import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Navigate, Route, Routes, type Location } from 'react-router-dom'
import { BrandLoginPage } from '../components/BrandLoginPage'
import { ClubLoginPage } from '../components/ClubLoginPage'
import {
  AdminDirectorySkeleton,
  BrandOfferGridSkeleton,
} from '../components/Skeletons'
import { NotFoundPage } from '../features/common/NotFoundPage'
import { loadBrandPortal } from './routeHelpers'

const BrandPortal = lazy(loadBrandPortal)
const AdminDirectoryPage = lazy(() =>
  import('../components/AdminDirectoryPage').then((mod) => ({
    default: mod.AdminDirectoryPage,
  })),
)
const ClubOffersPortal = lazy(() =>
  import('../components/ClubOffersPortal').then((mod) => ({
    default: mod.ClubOffersPortal,
  })),
)
const ClubPortfolioPortal = lazy(() =>
  import('../components/ClubPortfolioPortal').then((mod) => ({
    default: mod.ClubPortfolioPortal,
  })),
)
const FaqPage = lazy(() =>
  import('../components/FaqPage').then((mod) => ({
    default: mod.FaqPage,
  })),
)
const HowItWorksPage = lazy(() =>
  import('../components/HowItWorksPage').then((mod) => ({
    default: mod.HowItWorksPage,
  })),
)
const PrivacyPolicyPage = lazy(() =>
  import('../components/LegalPages').then((mod) => ({
    default: mod.PrivacyPolicyPage,
  })),
)
const TermsOfServicePage = lazy(() =>
  import('../components/LegalPages').then((mod) => ({
    default: mod.TermsOfServicePage,
  })),
)
const SponsorshipPolicyPage = lazy(() =>
  import('../components/LegalPages').then((mod) => ({
    default: mod.SponsorshipPolicyPage,
  })),
)

function AdminFallback() {
  return (
    <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      <AdminDirectorySkeleton />
    </div>
  )
}

function ClubOffersFallback() {
  return (
    <div
      className="min-h-[100svh] bg-[#F8FAFC] px-4 py-8 text-[#0A0A0A] dark:bg-[#0B0F17] dark:text-[#F8FAFC] sm:px-6 lg:px-8"
      aria-busy="true"
    >
      <div className="mx-auto max-w-6xl">
        <div
          aria-hidden="true"
          className="mb-6 h-10 w-64 animate-pulse rounded-xl bg-slate-200/70 motion-reduce:animate-none dark:bg-white/[0.1]"
        />
        <BrandOfferGridSkeleton count={6} />
      </div>
    </div>
  )
}

function MinimalPageFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="min-h-[100svh] bg-[#FFFFFF] px-4 py-12 text-[#0A0A0A] dark:bg-[#0B0F17] dark:text-[#F8FAFC] sm:px-6"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="mx-auto max-w-4xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200/70 motion-reduce:animate-none dark:bg-white/[0.1]" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none dark:bg-white/[0.06]" />
        <div className="h-36 w-full animate-pulse rounded-2xl border border-slate-200/70 bg-slate-50 motion-reduce:animate-none dark:border-white/[0.08] dark:bg-[#141B26]" />
      </div>
    </div>
  )
}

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
      className="relative min-h-[100svh] bg-[#F8FAFC] text-[#0A0A0A] dark:bg-[#0B0F17] dark:text-[#F8FAFC]"
      aria-busy="true"
    >
      <span className="sr-only">Loading Brand Portal...</span>
      {showProgressBar && (
        <div
          aria-hidden="true"
          className="cf-route-hairline fixed inset-x-0 top-0 z-50 h-[2px] overflow-hidden bg-[#0044FF]/15 dark:bg-[#3B82F6]/20"
        >
          <span className="cf-route-hairline-bar block h-full w-2/5 bg-[#0044FF] dark:bg-[#3B82F6]" />
        </div>
      )}
      <div className="flex min-h-[100svh] flex-col lg:flex-row">
        <div
          aria-hidden="true"
          className="hidden h-[100svh] w-[236px] shrink-0 border-r border-slate-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-[#0D121B] lg:block xl:w-[260px]"
        >
          <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-200/70 motion-reduce:animate-none dark:bg-white/[0.1]" />
          <div className="mt-6 h-10 w-full animate-pulse rounded-xl bg-slate-200/60 motion-reduce:animate-none dark:bg-white/[0.08]" />
          <div className="mt-4 space-y-2.5">
            <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none dark:bg-white/[0.06]" />
            <div className="h-9 w-4/5 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none dark:bg-white/[0.06]" />
            <div className="h-9 w-3/4 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none dark:bg-white/[0.06]" />
          </div>
        </div>
        <div aria-hidden="true" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200/70 motion-reduce:animate-none dark:bg-white/[0.1]" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded-lg bg-slate-200/50 motion-reduce:animate-none dark:bg-white/[0.06]" />
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-white motion-reduce:animate-none dark:border-white/[0.08] dark:bg-[#141B26]" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-white motion-reduce:animate-none dark:border-white/[0.08] dark:bg-[#141B26]" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function AppRoutes({
  landingElement,
  location,
}: {
  landingElement: ReactNode
  location?: Location
}) {
  return (
    <Routes location={location}>
      <Route path="/" element={landingElement} />

      {/* Club Portal & Sub-pages */}
      <Route
        path="/club"
        element={
          <Suspense fallback={<ClubOffersFallback />}>
            <ClubOffersPortal />
          </Suspense>
        }
      />
      <Route
        path="/club/discover"
        element={
          <Suspense fallback={<ClubOffersFallback />}>
            <ClubOffersPortal />
          </Suspense>
        }
      />
      <Route path="/club/login" element={<ClubLoginPage />} />
      <Route
        path="/club/portfolio"
        element={
          <Suspense
            fallback={<MinimalPageFallback label="Loading Club Portfolio..." />}
          >
            <ClubPortfolioPortal />
          </Suspense>
        }
      />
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

      <Route
        path="/admin"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminDirectoryPage />
          </Suspense>
        }
      />
      <Route
        path="/how-it-works"
        element={
          <Suspense
            fallback={<MinimalPageFallback label="Loading How It Works..." />}
          >
            <HowItWorksPage />
          </Suspense>
        }
      />
      <Route
        path="/faq"
        element={
          <Suspense fallback={<MinimalPageFallback label="Loading FAQs..." />}>
            <FaqPage />
          </Suspense>
        }
      />
      <Route
        path="/privacy"
        element={
          <Suspense
            fallback={<MinimalPageFallback label="Loading Privacy Policy..." />}
          >
            <PrivacyPolicyPage />
          </Suspense>
        }
      />
      <Route
        path="/terms"
        element={
          <Suspense
            fallback={
              <MinimalPageFallback label="Loading Terms of Service..." />
            }
          >
            <TermsOfServicePage />
          </Suspense>
        }
      />
      <Route
        path="/sponsorship-policy"
        element={
          <Suspense
            fallback={
              <MinimalPageFallback label="Loading Sponsorship Policy..." />
            }
          >
            <SponsorshipPolicyPage />
          </Suspense>
        }
      />

      {/* 404 Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
