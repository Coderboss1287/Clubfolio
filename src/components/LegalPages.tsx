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
    <div className="min-h-[100svh] bg-[#FFFFFF] text-[#0A0A0A]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo className="h-11 w-auto" decorative />
          </Link>

          <Link
            to="/"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-3xl">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">
            {kicker}
          </p>
          <h1 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 font-sf-text text-xs font-medium text-[#525252]">
            Last updated: December 2026
          </p>

          <div className="mt-8 space-y-6 font-sf-text text-sm leading-relaxed text-[#404040]">
            {children}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-4 py-7 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 text-xs text-[#525252] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#0A0A0A]">
              Clubfolio — Navi Mumbai, Maharashtra, India
            </p>
            <p className="mt-0.5">
              Support &amp; Grievance Contact:{' '}
              <a
                href="mailto:clubfolio01@gmail.com"
                className="font-semibold text-[#1D4ED8] hover:underline"
              >
                clubfolio01@gmail.com
              </a>
            </p>
          </div>
          <nav aria-label="Legal policies" className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline">
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline"
            >
              Sponsorship &amp; Cancellation Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}

export function PrivacyPolicyPage() {
  useDocumentMeta({
    title: 'Privacy Policy | Clubfolio',
    description:
      'DPDP-aligned privacy policy explaining Google OAuth login, club/brand data minimization, JSON export, and self-service deletion on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal · DPDP Aligned" title="Privacy Policy">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Information We Collect (Data Minimization)
        </h2>
        <p>
          Aligned with India&apos;s Digital Personal Data Protection Act (DPDP),
          Clubfolio (<code className="text-xs">clubfolio.in</code>) collects only the
          information strictly required to connect college student committees and
          brand sponsors: your name and Google-verified email address (via Google
          OAuth <code className="text-xs">openid email profile</code> scope), campus
          affiliation, club lead contact email and phone/WhatsApp number, event
          deliverables, brand sponsorship offers, club pitches, and direct
          sponsorship inquiries.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Cookies, Access Controls &amp; Public Visibility
        </h2>
        <p>
          Public campus pages show only non-sensitive club titles, college
          affiliations, and domain tags. Private student contact numbers, emails,
          and sponsorship tier pricing remain hidden from public endpoints. We use
          strictly essential <code className="text-xs">HttpOnly; Secure; SameSite=Lax</code>{' '}
          cookies (<code className="text-xs">cf_user_session</code> and{' '}
          <code className="text-xs">cf_oauth_state</code>) solely for authentication
          and CSRF protection—never third-party advertising trackers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. Your Rights: Export, Preferences &amp; Deletion
        </h2>
        <p>
          Data is stored in Cloudflare D1 (<code className="text-xs">clubfolio-db</code>).
          Signed-in Club and Brand users can manage optional campaign update
          preferences, download a full JSON export via <strong>Download My Data (JSON)</strong>,
          or permanently erase their account and associated records using{' '}
          <strong>Delete Account &amp; Data</strong> inside Account &amp; Privacy
          settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          4. Grievance Officer &amp; Contact Disclosure
        </h2>
        <p>
          Operator: <strong>ClubFolio</strong>, Navi Mumbai, Maharashtra, India.
          For data access, correction, or privacy grievances, contact{' '}
          <a
            href="mailto:clubfolio01@gmail.com"
            className="font-semibold text-[#1D4ED8] hover:underline"
          >
            clubfolio01@gmail.com
          </a>
          .
        </p>
      </section>
    </LegalShell>
  )
}

export function TermsOfServicePage() {
  useDocumentMeta({
    title: 'Terms of Service | Clubfolio',
    description:
      'Terms governing 18+ eligibility, student club commitments, brand sponsor obligations, and platform scope on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal" title="Terms of Service">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Eligibility &amp; Institutional Authority (18+)
        </h2>
        <p>
          Clubfolio is restricted to users aged <strong>18 and above</strong> in
          India who are authorized student office-bearers representing college
          committees/clubs or authorized representatives of brands and startups.
          Student clubs must ensure their campus activations comply with their
          respective college or university administration rules.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Club &amp; Brand Obligations
        </h2>
        <p>
          Student clubs commit to listing truthful event dates, realistic expected
          footfall figures, and accurate sponsorship tier deliverables in Indian
          Rupees (₹). Brands commit to truthful campaign budgets and honest inquiry
          proposals. Misleading claims, impersonation, or unsafe links are subject
          to immediate record removal.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. Platform Role &amp; Liability (₹0 Platform Fee)
        </h2>
        <p>
          Clubfolio currently charges <strong>₹0 platform fees</strong> and operates
          solely as an introduction and portfolio-discovery platform between clubs
          and sponsors. Clubfolio does not collect or escrow sponsorship funds and
          is not a party to any direct sponsorship contract executed between a club
          and a brand.
        </p>
      </section>
    </LegalShell>
  )
}

export function SponsorshipPolicyPage() {
  useDocumentMeta({
    title: 'Sponsorship & Cancellation Policy | Clubfolio',
    description:
      'Deliverable timelines, campaign cancellations, ₹0 platform fee disclosure, and dispute resolution between clubs and brands.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal" title="Sponsorship &amp; Cancellation Policy">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Upfront Pricing &amp; ₹0 Platform Fee
        </h2>
        <p>
          All club sponsorship tiers (`₹` INR) and brand offer budget ranges shown on
          Clubfolio are displayed upfront prior to pitching or submitting an inquiry.
          Clubfolio charges <strong>₹0 platform or commission fees</strong>—all
          sponsorship amounts and in-kind commitments are agreed directly between
          the participating student club and brand.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Deliverable Timelines &amp; Institutional Approvals
        </h2>
        <p>
          Once a club and brand proceed after an inquiry or pitch on Clubfolio, both
          parties should confirm deliverable milestones, stall/logo placement proofs,
          and payment schedules in writing (along with any required faculty or college
          dean sign-off) prior to event execution.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. Campaign Cancellations &amp; Refunds
        </h2>
        <p>
          Because Clubfolio does not process payments or hold funds, cancellations,
          postponements (including college academic calendar shifts), and any refund
          terms are governed directly by the mutual written agreement between the
          student committee and the brand sponsor.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          4. Dispute Reporting &amp; Contact
        </h2>
        <p>
          If either a brand or student committee fails to honor agreed commitments
          originating through Clubfolio, please report the case with documentation
          to{' '}
          <a
            href="mailto:clubfolio01@gmail.com"
            className="font-semibold text-[#1D4ED8] hover:underline"
          >
            clubfolio01@gmail.com
          </a>{' '}
          (ClubFolio, Navi Mumbai, Maharashtra, India) so we can review listing
          eligibility.
        </p>
      </section>
    </LegalShell>
  )
}
