import { LinkButton } from '../../components/ui/Button'
import { Logo } from '../../components/ui/Logo'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'

export function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — Clubfolio',
    description: 'The requested page could not be found on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FFFFFF] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="cf-container flex h-[72px] items-center justify-between">
          <LinkButton to="/" variant="ghost" portal="brand" className="px-0">
            <Logo variant="light" size="sm" decorative />
          </LinkButton>
          <span className="cf-mono-label tabular-nums text-[#475569]">
            404 / Not Found
          </span>
        </div>
      </header>

      <main className="cf-container py-20">
        <div className="max-w-xl space-y-6">
          <p className="cf-mono-label text-[#2563EB]">Error 404</p>
          <h1 className="cf-display-section text-[#0F172A]">
            Page not found
          </h1>
          <p className="cf-prose text-[#475569]">
            The requested route does not exist. Select a portal below to review
            campus reach or sponsor listings.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton to="/brand" portal="brand" variant="primary" withArrow>
              Go to Sponsor Portal
            </LinkButton>
            <LinkButton to="/club" portal="club" variant="secondary" withArrow>
              Go to Club Portal
            </LinkButton>
            <LinkButton to="/" portal="club" variant="ghost">
              Role Selection
            </LinkButton>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-6">
        <div className="cf-container flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
          <span>Clubfolio — Campus Sponsorship Directory</span>
          <span>Direct club &amp; sponsor matching</span>
        </div>
      </footer>
    </div>
  )
}
