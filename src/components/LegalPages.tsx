import { ArrowLeft, HelpCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { ClubfolioLogo } from './ClubfolioLogo'
import { MobileHeaderMenu } from './MobileHeaderMenu'

import { POLICY_VERSION } from '../lib/policyVersion'
export { POLICY_VERSION }
const POLICY_LAST_UPDATED_LABEL = 'December 15, 2026'

function LegalShell({
  title,
  kicker,
  children,
}: {
  title: string
  kicker: string
  children: React.ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div className="min-h-[100svh] overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3 py-3.5 min-[375px]:px-4 md:px-6 lg:px-8">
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

          <div className="hidden items-center gap-2 lg:flex sm:gap-3">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              FAQs
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Clubfolio</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-10 min-[375px]:px-4 md:px-6 lg:px-8 sm:py-14">
        <div className="max-w-3xl">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-[#60A5FA]">
            {kicker}
          </p>
          <h1 className="mt-2 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] min-[375px]:text-3xl sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 font-sf-text text-xs font-medium text-[#525252] dark:text-[#94A3B8]">
            Last Updated: {POLICY_LAST_UPDATED_LABEL} · Policy Version{' '}
            <span className="cf-tabular-code">{POLICY_VERSION}</span>
          </p>

          <div className="cf-wrap-anywhere mt-8 space-y-6 font-sf-text text-sm leading-relaxed text-[#404040] dark:text-[#CBD5E1] [&_code]:break-words [&_h2]:dark:text-[#F8FAFC] [&_strong]:dark:text-[#F8FAFC] [&_code]:dark:text-[#93C5FD]">
            {children}
          </div>
        </div>
      </main>

      <footer className="cf-safe-bottom border-t border-[#E5E5E5] bg-[#FAFAFA] px-3 py-7 transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B] min-[375px]:px-4 md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-xs text-[#525252] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
              ClubFolio · Navi Mumbai, Maharashtra, India
            </p>
            <p className="cf-wrap-anywhere mt-0.5">
              Support &amp; Legal Contact:{' '}
              <a
                href="mailto:contact@clubfolio.in"
                className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
              >
                contact@clubfolio.in
              </a>
            </p>
          </div>
          <nav
            aria-label="Legal policies"
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              to="/faq"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              FAQs
            </Link>
            <Link
              to="/privacy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Sponsorship Policy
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
      'Privacy Policy for Clubfolio covering Google OAuth authentication, public vs. private sponsorship fields, Cloudflare D1 retention, cookies, and self-service account deletion.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal · Privacy Notice" title="Privacy Policy">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Categories of Data Collected
        </h2>
        <p>
          Clubfolio (<code className="text-xs">https://clubfolio.in</code>) operates
          from Navi Mumbai, Maharashtra, India, and collects and processes only
          the data strictly needed to run the marketplace in alignment with
          India&apos;s Digital Personal Data Protection Act, 2023 (DPDP Act):
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Provided by Users:</strong> Club names, college/campus
            affiliations, domain tags, event titles, schedules, expected student
            footfall, sponsorship tiers and past sponsors, brochure links, brand
            names, categories, contribution types, budget ranges, target cities,
            uploaded raster brand logos (resized client-side to compressed base64
            images), optional{' '}
            <code className="text-xs">https://</code> website or Instagram links,
            and private coordinator/brand contact details (phone numbers and email
            addresses), plus direct brand inquiry and pitch messages and timestamps
            recording acceptance of our Terms and Privacy Policy.
          </li>
          <li>
            <strong>Received via Google OAuth:</strong> Your display name,
            verified email address, and profile metadata returned under the Google
            OAuth <code className="text-xs">openid email profile</code> scopes when
            you sign in.
          </li>
          <li>
            <strong>Collected Automatically:</strong> IP address (hashed/bucketed
            for route rate-limiting in our D1 <code className="text-xs">rate_limits</code>{' '}
            table), standard browser user-agent metadata, and Cloudflare edge
            request logs required for security and DDoS mitigation.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Purposes &amp; Legal Bases
        </h2>
        <p>
          We process personal data on the basis of your explicit consent and
          legitimate platform necessity to: authenticate Brand and Club accounts,
          publish authorized campus and partner brand listings, route sponsorship
          inquiries and pitches between verified parties, prevent spam and
          rate-limit abuse, maintain audit records of policy consent, and comply
          with applicable Indian law (including the DPDP Act, 2023).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. Public vs. Private Data &amp; Third-Party Sub-Processors
        </h2>
        <p>
          <strong>Strict Public vs. Private Separation:</strong> Public campus
          views (<code className="text-xs">/?role=brand</code>) display only
          registered club names, college affiliations, and domain tags—never club
          head phone numbers, emails, or internal sponsorship tier pricing.
          Partner Brand cards (<code className="text-xs">/club</code>) display
          only brand names, uploaded logos, categories, contribution types,
          contribution summaries, and expected club deliverables—public{' '}
          <code className="text-xs">GET /api/brand-offers</code> and{' '}
          <code className="text-xs">GET /api/portfolios</code> responses
          server-side exclude <code className="text-xs">website_url</code>,{' '}
          <code className="text-xs">instagram_url</code>,{' '}
          <code className="text-xs">contact_phone</code>,{' '}
          <code className="text-xs">contact_email</code>, and{' '}
          <code className="text-xs">owner_email</code>. Full private contact
          records are restricted to the authenticated record owner and platform
          moderation.
        </p>
        <p>
          <strong>Infrastructure Sub-Processors:</strong> Clubfolio runs on{' '}
          <strong>Cloudflare</strong> (Workers, Assets, and D1 database{' '}
          <code className="text-xs">clubfolio-db</code>), uses{' '}
          <strong>Google OAuth</strong> for sign-in, loads web fonts via{' '}
          <strong>Google Fonts</strong>, and (when configured) uses{' '}
          <strong>Resend</strong> solely to deliver non-blocking administrative
          registration alerts. We <strong>never sell</strong> personal data, we
          do <strong>not</strong> share data for behavioral advertising or
          cross-site tracking, and user inputs are <strong>never</strong> used to
          train AI or machine learning models.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          4. Cookies &amp; Browser Storage
        </h2>
        <p>
          Clubfolio uses strictly necessary{' '}
          <code className="text-xs">HttpOnly; SameSite=Lax</code> cookies (marked{' '}
          <code className="text-xs">Secure</code> on HTTPS):{' '}
          <code className="text-xs">cf_user_session</code> (7-day signed auth
          session) and <code className="text-xs">cf_oauth_state</code> (15-minute
          OAuth CSRF state). In addition, browser{' '}
          <code className="text-xs">localStorage</code> stores only your cookie
          notice preference (<code className="text-xs">clubfolio_cookie_consent</code>),
          notification toggle (<code className="text-xs">clubfolio_comm_prefs</code>),
          and sanitized non-contact fallback lists (
          <code className="text-xs">clubfolio:club_portfolios</code>,{' '}
          <code className="text-xs">clubfolio:brand_offers_local</code>,{' '}
          <code className="text-xs">clubfolio:club_pitches_local</code>), while{' '}
          <code className="text-xs">sessionStorage</code> caches your own
          unlocked club draft in-tab (
          <code className="text-xs">clubfolio:session_private_vault</code>). You
          can sign out or clear browser storage anytime via your browser settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          5. Data Retention &amp; Account Deletion
        </h2>
        <p>
          We retain your account profile and submitted listings only while your
          account remains active on Clubfolio. Signed-in users can trigger{' '}
          <strong>Delete Account &amp; Data</strong> inside{' '}
          <strong>Account &amp; Privacy</strong> (<code className="text-xs">DELETE /api/account</code>)
          at any time, which immediately deletes your records from{' '}
          <code className="text-xs">auth_users</code>,{' '}
          <code className="text-xs">club_portfolios</code>,{' '}
          <code className="text-xs">brand_offers</code>,{' '}
          <code className="text-xs">club_pitches</code>, and{' '}
          <code className="text-xs">sponsorship_inquiries</code> in Cloudflare D1
          and clears your session cookie and local browser storage (standard
          transient edge logs and database backups expire per Cloudflare&apos;s
          infrastructure lifecycle).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          6. Security Practices
        </h2>
        <p>
          We apply practical safeguards including HTTPS/TLS encryption in
          transit, HMAC-SHA256 signed <code className="text-xs">HttpOnly</code>{' '}
          session cookies, OAuth CSRF state checks, parameterized Cloudflare D1
          SQL queries, strict URL/logo schema validation, route rate-limiting,
          and server-side column filtering on public endpoints. While we work to
          protect platform records, no online system can guarantee absolute
          immunity from every security risk.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          7. User Rights, Age Policy &amp; Policy Updates
        </h2>
        <p>
          You may inspect or update your submitted listings directly in your
          Club or Brand portal, withdraw consent for optional email updates in{' '}
          <strong>Account &amp; Privacy</strong>, or permanently delete your
          account and associated records via <strong>Account &amp; Privacy</strong>{' '}
          (<code className="text-xs">DELETE /api/account</code>). Clubfolio is
          strictly for individuals aged <strong>18 years and older</strong>; if we
          learn that a minor registered without eligibility, we will remove the
          account promptly. Material updates to this Privacy Policy will update
          the <strong>Last Updated</strong> date and policy version above.
        </p>
      </section>
    </LegalShell>
  )
}

export function TermsOfServicePage() {
  useDocumentMeta({
    title: 'Terms of Service | Clubfolio',
    description:
      'Terms of Service governing 18+ eligibility, platform use, acceptable use policy, intellectual property, liability, and Indian law on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal · Terms of Service" title="Terms of Service">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Acceptance &amp; Eligibility (18+ &amp; Authority)
        </h2>
        <p>
          By signing in to Clubfolio (<code className="text-xs">https://clubfolio.in</code>)
          or checking the required confirmation box when registering a club
          portfolio or posting a brand offer, you enter a binding clickwrap
          agreement to these Terms of Service and our Privacy Policy. You must be
          at least <strong>18 years old</strong>. If you act for a student club,
          college committee, festival board, brand, startup, or agency, you
          represent that you hold valid authority from that committee or business
          entity to list details and explore sponsorships on its behalf.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Account Security &amp; Accurate Information
        </h2>
        <p>
          Access is authenticated via Google OAuth, and you are responsible for
          activity occurring under your signed-in account. Student clubs must
          provide truthful event names, schedules, footfall estimates, deliverables,
          and campus affiliations; brands must provide accurate company details,
          contribution formats, and valid contact details. Impersonating an
          institution, registering fake campus clubs, or submitting misleading
          offers is strictly prohibited.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. License Grant &amp; Acceptable Use Policy (AUP)
        </h2>
        <p>
          Subject to these Terms, Clubfolio grants you a limited, non-exclusive,
          non-transferable, revocable license to use the platform for legitimate
          campus sponsorship discovery. You agree <strong>not</strong> to:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Scrape, crawl, harvest, or bulk-collect directory listings, brand
            logos, or user contact details by automated or manual means;
          </li>
          <li>
            Send spam, unsolicited mass outreach, deceptive links, malware, or
            abusive messages;
          </li>
          <li>
            Circumvent rate limits, authentication checks, or access controls,
            or reverse-engineer, probe, or disrupt Cloudflare Worker endpoints or
            D1 storage; or
          </li>
          <li>
            Use Clubfolio for any unlawful activity or in breach of applicable
            college administration policies.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          4. Platform Role, Fees &amp; Settlement Terms
        </h2>
        <p>
          Clubfolio (<code className="text-xs">https://clubfolio.in</code>)
          operates as a portfolio discovery and introduction platform between
          college student clubs and brand sponsors, and does not guarantee
          sponsorship fulfillment, deliverables, or event execution between
          participating parties. Any applicable platform fee structures, payment
          workflows, or commercial terms will be clearly displayed prior to
          activation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          5. Intellectual Property &amp; User Content
        </h2>
        <p>
          Clubfolio retains all rights in its software, UI, code, and Clubfolio
          trademarks/wordmarks. Clubs and brands retain full ownership of their
          uploaded logos, brand marks, event titles, and descriptions. By
          publishing a listing, you grant Clubfolio a limited, worldwide,
          royalty-free license solely to host, format, display, and operate your
          listing on the platform while it remains active, and you warrant that
          your uploaded logos and links do not infringe third-party rights.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          6. Service Availability &amp; Modifications
        </h2>
        <p>
          Clubfolio is provided on an <strong>&ldquo;as-is&rdquo;</strong> and{' '}
          <strong>&ldquo;as-available&rdquo;</strong> basis. We may update
          features, verify or moderate listings, remove unverified or policy-violating
          entries, or suspend platform availability for maintenance or security
          reasons without prior obligation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          7. Suspension &amp; Account Termination
        </h2>
        <p>
          We may suspend or terminate access or delete listings that violate
          these Terms, misrepresent campus authority, or create security or fraud
          risk. You may terminate your account at any time by using{' '}
          <strong>Delete Account &amp; Data</strong> inside{' '}
          <strong>Account &amp; Privacy</strong>, which permanently removes your
          stored profile and listings from active D1 tables.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          8. Warranties, Limitation of Liability &amp; Indemnification
        </h2>
        <p>
          To the fullest extent permitted under applicable Indian law, Clubfolio
          disclaims all express or implied warranties regarding platform uptime,
          user identity beyond Google OAuth sign-in, or third-party fulfillment.
          Clubfolio shall not be liable for any indirect, incidental, special,
          consequential, or reputational damages, or loss of sponsorship revenue,
          and Clubfolio&apos;s aggregate liability arising out of or related to the
          platform is excluded and limited to the maximum extent permitted under
          applicable Indian law. You agree to indemnify and hold harmless Clubfolio
          and its operators from any claims, damages, or disputes arising from
          your unlawful use, uploaded logos/content, or sponsorship arrangements
          with third parties.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          9. Governing Law &amp; Jurisdiction
        </h2>
        <p>
          These Terms are governed by the laws of <strong>India</strong>. Any
          disputes not resolved amicably shall be subject to the exclusive
          jurisdiction of the competent courts in{' '}
          <strong>Navi Mumbai / Mumbai, Maharashtra, India</strong>.
        </p>
      </section>
    </LegalShell>
  )
}

export function SponsorshipPolicyPage() {
  useDocumentMeta({
    title: 'Sponsorship & Cancellation Policy | Clubfolio',
    description:
      'Deliverable timelines, institutional approvals, and sponsorship guidelines on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <LegalShell kicker="Legal" title="Sponsorship &amp; Cancellation Policy">
      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          1. Sponsorship Commitments &amp; Fee Policy
        </h2>
        <p>
          Clubfolio connects college student clubs and brand sponsors for campus
          partnerships. Any applicable platform fee structures, payment workflows,
          or commercial terms will be clearly published prior to activation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          2. Deliverable Timelines &amp; Institutional Approvals
        </h2>
        <p>
          Before executing an event partnership, clubs and brands should confirm
          deliverable milestones, campus stall/power setup requirements, logo
          placement proofs, and scheduling timelines in writing along with required
          college or dean approvals.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          3. Campaign Cancellations &amp; Changes
        </h2>
        <p>
          Cancellations, event date postponements, and commercial adjustments are
          governed by the written terms agreed between the participating student
          committee and sponsoring brand, alongside any applicable platform updates
          published by Clubfolio.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sf-display text-base font-bold text-[#0A0A0A]">
          4. Dispute Reporting &amp; Contact
        </h2>
        <p>
          To report unfulfilled commitments or misleading listings for platform
          moderation review, write to{' '}
          <a
            href="mailto:contact@clubfolio.in"
            className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
          >
            contact@clubfolio.in
          </a>{' '}
          (ClubFolio, Navi Mumbai, Maharashtra, India).
        </p>
      </section>
    </LegalShell>
  )
}
