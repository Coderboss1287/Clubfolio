import { AlertCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  extractEmailDomain,
  inferCompanyName,
  isPersonalEmailDomain,
} from '../lib/authValidation'
import type { BrandAccountType } from '../types/auth'
import { AuthPageShell } from './auth/AuthPageShell'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  )
}

export function BrandLoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { brandSession, saveBrandSession } = useAuthSession()

  const campusRedirect = searchParams.get('campus')
  const targetBrandUrl = campusRedirect
    ? `/?role=brand&campus=${encodeURIComponent(campusRedirect)}`
    : '/?role=brand'

  const oauthFlag = searchParams.get('oauth') === '1'
  const oauthEmail = (searchParams.get('email') ?? '').trim().toLowerCase()
  const oauthName = (searchParams.get('name') ?? '').trim()
  const oauthError = searchParams.get('error')

  const [dismissedOauthError, setDismissedOauthError] = useState(false)
  const displayedError = !dismissedOauthError ? oauthError : null

  useDocumentMeta({
    title: 'Brand Partner Login — Clubfolio',
    description:
      'Sign in with Google to browse registered campuses and sponsor student fests on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (brandSession?.verified) {
      navigate(targetBrandUrl, { replace: true })
    }
  }, [brandSession, navigate, targetBrandUrl])

  useEffect(() => {
    if (!oauthFlag || !oauthEmail) return
    const domain = extractEmailDomain(oauthEmail)
    const isStandard = !domain || isPersonalEmailDomain(domain)
    const accountType: BrandAccountType = isStandard ? 'standard' : 'corporate'
    const resolvedName = oauthName || oauthEmail.split('@')[0] || 'Brand Partner'
    const resolvedCompanyName = !isStandard
      ? inferCompanyName(domain)
      : resolvedName

    saveBrandSession({
      kind: 'brand',
      role: 'brand',
      name: resolvedName,
      designation: '',
      roleTitle: '',
      email: oauthEmail,
      companyName: resolvedCompanyName,
      companyDomain: isStandard ? '' : domain,
      accountType,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })

    if (typeof window !== 'undefined' && import.meta.env.BASE_URL === '/') {
      window.history.pushState({}, '', targetBrandUrl)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate(targetBrandUrl, { replace: true })
  }, [oauthFlag, oauthEmail, oauthName, targetBrandUrl, saveBrandSession, navigate])

  const startGoogleOAuth = () => {
    setDismissedOauthError(true)
    const params = new URLSearchParams({ role: 'brand' })
    if (campusRedirect) {
      params.set('campus', campusRedirect)
    }
    window.location.assign(`/api/auth/oauth/google?${params.toString()}`)
  }

  return (
    <AuthPageShell
      badge="Brand & Startup Access"
      title="Brand Partner Access"
      subtitle="Sign in with Google to browse student clubs and book campus sponsorships."
    >
      {displayedError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{displayedError}</span>
        </div>
      )}

      <button
        type="button"
        onClick={startGoogleOAuth}
        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
    </AuthPageShell>
  )
}
