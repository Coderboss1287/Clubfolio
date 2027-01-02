import { ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { ClubfolioLogo } from './ClubfolioLogo'
import { MobileHeaderMenu } from './MobileHeaderMenu'

interface StepItem {
  num: string
  title: string
  detail: string
}

const CLUB_STEPS: readonly StepItem[] = [
  {
    num: '01',
    title: 'Create verified club profile',
    detail:
      'Set up your committee portfolio once so credibility and past event details carry cleanly across batches.',
  },
  {
    num: '02',
    title: 'Add upcoming fest/event deliverables',
    detail:
      'Outline your fest format, expected audience, timeline, and clear sponsorship or activation deliverables.',
  },
  {
    num: '03',
    title: 'Connect with interested brands directly',
    detail:
      'Review active brand offers and start direct conversations with decision-makers—no cold-email dead ends.',
  },
] as const

const BRAND_STEPS: readonly StepItem[] = [
  {
    num: '01',
    title: 'Browse active Mumbai & Navi Mumbai campuses',
    detail:
      'Discover verified student committees running tech fests, hackathons, cultural nights, and campus pop-ups.',
  },
  {
    num: '02',
    title: 'Filter by event type & audience',
    detail:
      'Match your campaign goals with the exact campuses, streams, and student formats that fit your brand.',
  },
  {
    num: '03',
    title: 'Lock in stalls, reels, and sponsorships transparently',
    detail:
      'Align directly with club leads on deliverables, timelines, and on-ground execution without middlemen.',
  },
] as const

function StepLane({
  eyebrow,
  title,
  steps,
}: {
  eyebrow: string
  title: string
  steps: readonly StepItem[]
}) {
  return (
    <section className="flex flex-col border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.025em] text-[#0A0A0A]">
          {title}
        </h2>
      </div>

      <ol className="mt-6 divide-y divide-[#E5E5E5] border-t border-[#E5E5E5]">
        {steps.map((step) => (
          <li key={step.num} className="flex gap-4 py-5 first:pt-5 last:pb-0">
            <span className="cf-tabular-code shrink-0 pt-0.5 font-mono text-xs font-bold text-[#1D4ED8]">
              {step.num}
            </span>
            <div className="min-w-0">
              <h3 className="font-sf-display text-base font-bold leading-snug text-[#0A0A0A] sm:text-lg">
                {step.title}
              </h3>
              <p className="mt-1.5 font-sf-text text-sm leading-relaxed text-[#525252]">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function HowItWorksPage() {
  const navigate = useNavigate()

  useDocumentMeta({
    title: 'How Clubfolio Works | Clubfolio',
    description:
      'See how college clubs and partner brands collaborate directly across Mumbai and Navi Mumbai on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <div className="flex min-h-[100svh] flex-col overflow-x-clip bg-[#FAFAFA] text-[#0A0A0A]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3.5 min-[375px]:px-4 md:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo
              className="h-8 w-auto sm:h-10 lg:h-11"
              decorative
            />
          </Link>

          <MobileHeaderMenu
            userName=""
            items={[
              {
                label: 'FAQs',
                icon: <HelpCircle className="h-4 w-4" />,
                onSelect: () => navigate('/faq'),
              },
              {
                label: '← Back to Clubfolio',
                icon: <ArrowLeft className="h-4 w-4" />,
                tone: 'primary',
                onSelect: () => navigate('/'),
              },
            ]}
            triggerLabel="Menu"
            containerClassName="lg:hidden"
          />

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
            >
              FAQs
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Clubfolio</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Simple 2-Line Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
            HOW IT WORKS
          </p>
          <h1 className="mt-2 font-sf-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl lg:text-5xl">
            How Clubfolio Works
          </h1>
          <p className="mt-4 max-w-2xl font-sf-text text-base leading-relaxed text-[#525252] sm:text-lg">
            Clubfolio connects verified student committees with partner brands
            across Mumbai &amp; Navi Mumbai in one direct marketplace. Built to
            replace scattered DMs and cold emails with clear, structured
            collaborations.
          </p>
        </div>

        {/* Clean 2-Lane Walkthrough */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-2 lg:gap-8">
          <StepLane
            eyebrow="01 — CAMPUS SIDE"
            title="For College Clubs"
            steps={CLUB_STEPS}
          />
          <StepLane
            eyebrow="02 — PARTNER SIDE"
            title="For Brands & Startups"
            steps={BRAND_STEPS}
          />
        </div>

        {/* Bottom CTA Row */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[#E5E5E5] pt-8 min-[480px]:flex-row min-[480px]:items-center sm:mt-12 sm:pt-10">
          <Link
            to="/club"
            className="group inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#1D4ED8] px-6 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 min-[480px]:w-auto"
          >
            <span>I&rsquo;m a College Club</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            to="/?role=brand"
            className="group inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#0F172A]/20 bg-[#FFFFFF] px-6 py-3 font-sf-rounded text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 min-[480px]:w-auto"
          >
            <span>I&rsquo;m a Brand</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </main>

      <footer className="cf-safe-bottom border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-semibold text-[#0A0A0A]">
              ClubFolio · Navi Mumbai, Maharashtra, India
            </p>
            <p className="cf-wrap-anywhere mt-0.5">
              Support &amp; Legal Contact:{' '}
              <a
                href="mailto:contact@clubfolio.in"
                className="font-semibold text-[#1D4ED8] hover:underline"
              >
                contact@clubfolio.in
              </a>
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              to="/how-it-works"
              className="whitespace-nowrap font-semibold text-[#1D4ED8] hover:underline"
            >
              How It Works
            </Link>
            <Link
              to="/faq"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              FAQs
            </Link>
            <Link
              to="/privacy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
