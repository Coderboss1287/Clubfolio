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
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      <header className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="text-center">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#0047FF]">
            {badge}
          </p>
          <h1 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#000000] sm:text-4xl">
            {title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md font-sf-text text-sm leading-relaxed text-[#475569]">
            {subtitle}
          </p>
        </div>

        <div className="mt-7 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center font-sf-text text-xs text-[#64748B]">
          By signing in, you agree to our{' '}
          <Link to="/terms" className="font-medium text-[#000000] hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="font-medium text-[#000000] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </main>
    </div>
  )
}
