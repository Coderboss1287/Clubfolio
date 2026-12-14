import { LinkButton } from '../../components/ui/Button'
import { Logo } from '../../components/ui/Logo'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'

export function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — Clubfolio',
    description: 'The requested page could not be found on Clubfolio.',
    themeColor: '#101426',
  })

  return (
    <div className="flex min-h-[100svh] flex-col justify-between bg-[#0A0A0A] text-[#FAFAFA]">
      <header className="border-b border-[rgba(246,244,239,0.1)]">
        <div className="cf-container flex h-[72px] items-center justify-between">
          <LinkButton to="/" variant="ghost" portal="brand" className="px-0">
            <Logo variant="dark" size="sm" decorative />
          </LinkButton>
          <span className="cf-mono-label text-[#B5B3AC]">404 / Not Found</span>
        </div>
      </header>

      <main className="cf-container py-20">
        <div className="max-w-xl space-y-6">
          <p className="cf-mono-label text-[#B5B3AC]">Error 404</p>
          <h1 className="cf-display-section text-[#F6F4EF]">
            This page does not sit on either side of the bridge.
          </h1>
          <p className="cf-prose text-[#B5B3AC]">
            The link you followed may have moved or does not exist. Choose a portal
            below to continue.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton to="/club" portal="brand" variant="secondary" withArrow>
              Go to Club Portal
            </LinkButton>
            <LinkButton to="/brand" portal="brand" variant="primary" withArrow>
              Go to Brand Portal
            </LinkButton>
            <LinkButton to="/" portal="brand" variant="ghost">
              Selection Screen
            </LinkButton>
          </div>
        </div>
      </main>

      <footer className="border-t border-[rgba(246,244,239,0.1)] py-6">
        <div className="cf-container flex flex-wrap items-center justify-between gap-4 text-xs text-[#B5B3AC]">
          <span>Clubfolio — Where Brands Meet Campus.</span>
          <span>Early-stage campus partnership network</span>
        </div>
      </footer>
    </div>
  )
}
