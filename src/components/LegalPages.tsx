import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { ClubfolioLogo } from './ClubfolioLogo'

function LegalShell({
  title,
  kicker,
  children,
}: {
  title: string
  kicker: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      <header className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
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

      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#0047FF]">
          {kicker}
        </p>
        <h1 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#000000] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 font-sf-text text-xs text-[#64748B]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 font-sf-text text-sm leading-relaxed text-[#334155]">
          {children}
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>Clubfolio — Where Brands Meet Campus.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="font-medium hover:text-[#000000]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="font-medium hover:text-[#000000]">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

export function PrivacyPolicyPage() {
  useDocumentMeta({
    title: 'Privacy Policy | Clubfolio',
    description:
      'How Clubfolio collects, protects, and lets you delete your campus club and brand sponsor data.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal" title="Privacy Policy">
      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          1. Information We Collect
        </h2>
        <p>
          When you sign in with Google or submit a sponsorship profile on Clubfolio
          (<code className="text-xs">clubfolio.in</code>), we collect only the information needed
          to connect college clubs and brand sponsors: your name, Google-verified email address,
          campus affiliation, club lead contact details (email and phone/WhatsApp), sponsorship
          offers, event details, and inquiry proposals.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          2. How Information Is Shared &amp; Protected
        </h2>
        <p>
          Public campus listings display only sanitized club names, college affiliation, and
          domain tags. Private student contact numbers, emails, and sponsorship tier pricing are
          never exposed publicly without authorization. Signed <code className="text-xs">HttpOnly</code>{' '}
          session cookies are used strictly for authentication—we do not run third-party advertising
          trackers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          3. Data Storage &amp; Self-Service Account Deletion
        </h2>
        <p>
          Application data is stored securely in Cloudflare D1. Signed-in Brand and Club users can
          permanently delete their account and all associated portfolios, brand offers, and pitches
          directly from their portal header using the <strong>Delete Account</strong> control, or
          by writing to <span className="font-semibold text-[#000000]">clubfolio01@gmail.com</span>.
        </p>
      </section>
    </LegalShell>
  )
}

export function TermsOfServicePage() {
  useDocumentMeta({
    title: 'Terms of Service | Clubfolio',
    description:
      'Terms governing college club listings and brand sponsorship inquiries on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal" title="Terms of Service">
      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          1. Eligibility &amp; Accurate Listings
        </h2>
        <p>
          Clubfolio is intended for users aged 18 and above in India representing verified student
          committees, college event organizers, startups, or corporate marketing teams. You agree to
          provide truthful information about your organization, event footfall, and sponsorship
          deliverables.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          2. Sponsorship Agreements
        </h2>
        <p>
          Clubfolio facilitates discovery and direct introductions between college clubs and brand
          sponsors. Any final commercial contract, deliverables schedule, or payment arrangement is
          executed directly between the club and the sponsoring brand.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-lg font-bold text-[#000000]">
          3. Acceptable Use
        </h2>
        <p>
          Automated scraping, spam submissions, impersonating another college club or company, or
          submitting malicious links is prohibited and may result in immediate removal of records.
        </p>
      </section>
    </LegalShell>
  )
}
