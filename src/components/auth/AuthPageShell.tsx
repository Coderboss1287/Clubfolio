import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ClubfolioLogo } from '../ClubfolioLogo'

export interface AuthPageShellProps {
  badge: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthPageShell({
  badge,
  title,
  subtitle,
  children,
}: AuthPageShellProps) {
  return (
    <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo className="h-8 w-auto min-[375px]:h-9 sm:h-11" decorative />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              FAQs
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-[375px]:hidden">Home</span>
              <span className="hidden min-[375px]:inline">Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-xl">
          <div className="text-center">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-[#60A5FA]">
              {badge}
            </p>
            <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto mt-2.5 max-w-md font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8]">
              {subtitle}
            </p>
          </div>

          <div className="isolate mt-7 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 transition-colors duration-300 dark:border-white/[0.1] dark:bg-[#141B26] sm:p-8">
            {children}
          </div>

          <p className="mt-6 text-center font-sf-text text-xs text-[#525252] dark:text-[#94A3B8]">
            By signing in, you confirm you are 18+ and agree to our{' '}
            <Link to="/terms" className="font-semibold text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]">
              Terms of Service
            </Link>
            ,{' '}
            <Link to="/privacy" className="font-semibold text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]">
              Privacy Policy
            </Link>
            , and{' '}
            <Link
              to="/sponsorship-policy"
              className="font-semibold text-[#0A0A0A] hover:underline dark:text-[#F8FAFC]"
            >
              Sponsorship Policy
            </Link>
            {' · '}
            <Link to="/faq" className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]">
              FAQs
            </Link>
            .
          </p>
          <p className="mt-2 text-center font-sf-text text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
            ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
            <a
              href="mailto:contact@clubfolio.in"
              className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
            >
              contact@clubfolio.in
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}
