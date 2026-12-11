import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  extractEmailDomain,
  inferCompanyName,
  isPersonalEmailDomain,
} from '../lib/authValidation'
import { normalizeUrl } from '../lib/validation'
import { authService } from '../services/authService'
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
  const oauthProvider = searchParams.get('provider') || 'google'
  const oauthEmail = (searchParams.get('email') ?? '').trim().toLowerCase()
  const oauthName = (searchParams.get('name') ?? '').trim()
  const oauthCompanyName = (searchParams.get('companyName') ?? '').trim()
  const oauthRoleTitle = (searchParams.get('roleTitle') ?? '').trim()
  const oauthBrandLink = (searchParams.get('brandLink') ?? '').trim()
  const oauthAccountType = searchParams.get('accountType')
  const oauthError = searchParams.get('error')

  const emailDomain = extractEmailDomain(oauthEmail)
  const isStandardProvider = emailDomain ? isPersonalEmailDomain(emailDomain) : true
  const inferredCorporateCompany =
    oauthEmail && !isStandardProvider ? inferCompanyName(emailDomain) : ''

  const [companyNameInput, setCompanyNameInput] = useState<string | null>(null)
  const [roleTitle, setRoleTitle] = useState('')
  const [brandLink, setBrandLink] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [dismissedOauthError, setDismissedOauthError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const companyName =
    companyNameInput ?? (oauthCompanyName || inferredCorporateCompany)
  const displayedError = formError ?? (!dismissedOauthError ? oauthError : null)

  useDocumentMeta({
    title: 'Brand Partner Login — Clubfolio',
    description:
      'Continue with Google to connect with registered college committees on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  // Redirect if authenticated session already exists
  useEffect(() => {
    if (brandSession?.verified) {
      navigate(targetBrandUrl, { replace: true })
    }
  }, [brandSession, navigate, targetBrandUrl])

  // Auto-complete login if returning D1 brand user already has companyName saved
  useEffect(() => {
    if (!oauthFlag || !oauthEmail || !oauthCompanyName) return
    const resolvedAccountType: BrandAccountType =
      oauthAccountType === 'standard' || oauthAccountType === 'corporate'
        ? oauthAccountType
        : isStandardProvider
          ? 'standard'
          : 'corporate'
    const resolvedDomain =
      resolvedAccountType === 'corporate' ? emailDomain : oauthBrandLink

    saveBrandSession({
      kind: 'brand',
      role: 'brand',
      name: oauthName || oauthEmail.split('@')[0] || 'Brand Partner',
      designation: oauthRoleTitle || 'Partnerships',
      roleTitle: oauthRoleTitle || 'Partnerships',
      email: oauthEmail,
      companyName: oauthCompanyName,
      companyDomain: resolvedDomain,
      accountType: resolvedAccountType,
      brandLink: oauthBrandLink || undefined,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })

    if (typeof window !== 'undefined' && import.meta.env.BASE_URL === '/') {
      window.history.pushState({}, '', targetBrandUrl)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate(targetBrandUrl, { replace: true })
  }, [
    oauthFlag,
    oauthEmail,
    oauthName,
    oauthCompanyName,
    oauthRoleTitle,
    oauthBrandLink,
    oauthAccountType,
    isStandardProvider,
    emailDomain,
    targetBrandUrl,
    saveBrandSession,
    navigate,
  ])

  const needsBrandSetup = Boolean(oauthFlag && oauthEmail && !oauthCompanyName)

  const startGoogleOAuth = () => {
    setFormError(null)
    setDismissedOauthError(true)
    const params = new URLSearchParams({ role: 'brand' })
    if (campusRedirect) {
      params.set('campus', campusRedirect)
    }
    window.location.assign(`/api/auth/oauth/google?${params.toString()}`)
  }

  const handleCompleteBrandProfile = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setDismissedOauthError(true)

    if (companyName.trim().length < 2) {
      setFormError('Please enter your brand or company name.')
      return
    }
    if (roleTitle.trim().length < 2) {
      setFormError('Please enter your role or designation.')
      return
    }

    const normalizedLink = brandLink.trim() ? normalizeUrl(brandLink) : ''
    const resolvedName = oauthName || oauthEmail.split('@')[0] || 'Brand Partner'
    const resolvedAccountType: BrandAccountType = isStandardProvider
      ? 'standard'
      : 'corporate'

    setSubmitting(true)
    const res = await authService.completeBrandProfile({
      email: oauthEmail,
      name: resolvedName,
      companyName: companyName.trim(),
      roleTitle: roleTitle.trim(),
      brandLink: normalizedLink,
      accountType: resolvedAccountType,
      provider: oauthProvider,
    })
    setSubmitting(false)

    if (!res.ok || !res.session) {
      setFormError(res.error ?? 'Unable to save your brand profile. Please retry.')
      return
    }

    saveBrandSession({
      kind: 'brand',
      role: 'brand',
      name: res.session.name,
      designation: res.session.roleTitle,
      roleTitle: res.session.roleTitle,
      email: res.session.email,
      companyName: res.session.companyName,
      companyDomain:
        res.session.accountType === 'corporate'
          ? emailDomain
          : normalizedLink,
      accountType: res.session.accountType,
      brandLink: res.session.brandLink,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })

    if (typeof window !== 'undefined' && import.meta.env.BASE_URL === '/') {
      window.history.pushState({}, '', targetBrandUrl)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate(targetBrandUrl, { replace: true })
  }

  const inputClass =
    'w-full min-h-[44px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#000000] transition-colors hover:border-[#CBD5E1] focus:border-[#0047FF] focus:outline-none focus:ring-2 focus:ring-[#0047FF]/15'

  return (
    <AuthPageShell
      badge="Brand & Startup Access"
      title={needsBrandSetup ? 'Complete Brand Profile' : 'Brand Partner Access'}
      subtitle={
        needsBrandSetup
          ? 'Add your brand and role details so college committees know who is connecting.'
          : 'Sign in with Google to discover registered college committees.'
      }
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

      {!needsBrandSetup ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={startGoogleOAuth}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

          <p className="text-center font-sf-text text-xs leading-relaxed text-[#475569]">
            Supports corporate teams, solo founders, and early-stage brands.
          </p>
        </div>
      ) : (
        <form onSubmit={handleCompleteBrandProfile} noValidate className="space-y-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2 font-sf-rounded text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Verified via Google</span>
            </div>
            <p className="mt-1.5 font-sf-display text-sm font-bold text-[#000000]">
              {oauthName || 'Brand Partner'}
            </p>
            <p className="font-sf-text text-xs text-[#475569]">{oauthEmail}</p>
          </div>

          <div>
            <label
              htmlFor="brand-company-name"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Brand / Company Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-company-name"
              type="text"
              value={companyName}
              onChange={(e) => {
                setCompanyNameInput(e.target.value)
                setFormError(null)
                setDismissedOauthError(true)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-role-title"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Role / Designation <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-role-title"
              type="text"
              value={roleTitle}
              onChange={(e) => {
                setRoleTitle(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-social-link"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Website / Instagram / LinkedIn URL
            </label>
            <input
              id="brand-social-link"
              type="url"
              value={brandLink}
              onChange={(e) => {
                setBrandLink(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Brand Profile...</span>
              </>
            ) : (
              <>
                <span>Continue to Partner Colleges</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
