import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  extractEmailDomain,
  inferCompanyName,
  isBasicEmailFormat,
  isPersonalEmailDomain,
} from '../lib/authValidation'
import { cn } from '../lib/cn'
import { normalizeUrl } from '../lib/validation'
import { authService } from '../services/authService'
import type { BrandAccountType } from '../types/auth'
import { AuthPageShell } from './auth/AuthPageShell'

type AuthMode = 'signup' | 'signin'
type SignupStep = 'identity' | 'otp'

export function BrandLoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { brandSession, saveBrandSession } = useAuthSession()

  const campusRedirect = searchParams.get('campus')
  const targetBrandUrl = campusRedirect
    ? `/?role=brand&campus=${encodeURIComponent(campusRedirect)}`
    : '/?role=brand'

  const [mode, setMode] = useState<AuthMode>('signup')
  const [step, setStep] = useState<SignupStep>('identity')

  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [brandLink, setBrandLink] = useState('')
  const [designation, setDesignation] = useState('')
  const [workEmail, setWorkEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(
    null,
  )
  const [otp, setOtp] = useState('')
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)

  const [emailStatus, setEmailStatus] = useState<
    'idle' | 'checking' | 'corporate-verified' | 'standard-email' | 'invalid'
  >('idle')
  const [emailStatusMessage, setEmailStatusMessage] = useState<string | null>(
    null,
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useDocumentMeta({
    title: 'Brand Partner Login — Clubfolio',
    description:
      'Sign up with your corporate or business email to connect with registered college committees on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (brandSession) {
      navigate(targetBrandUrl, { replace: true })
    }
  }, [brandSession, navigate, targetBrandUrl])

  const emailDomain = extractEmailDomain(workEmail)
  const isStandardProvider = emailDomain
    ? isPersonalEmailDomain(emailDomain)
    : false
  const accountType: BrandAccountType = isStandardProvider
    ? 'standard'
    : 'corporate'

  const runEmailValidation = async (emailVal: string): Promise<boolean> => {
    if (!isBasicEmailFormat(emailVal)) {
      setEmailStatus('invalid')
      setEmailStatusMessage('Enter a valid email address.')
      return false
    }

    const domain = extractEmailDomain(emailVal)
    if (isPersonalEmailDomain(domain)) {
      setEmailStatus('standard-email')
      setEmailStatusMessage(null)
      return true
    }

    // Custom corporate domain: auto-populate company name if empty & verify DNS MX
    if (!companyName.trim()) {
      setCompanyName(inferCompanyName(domain))
    }

    setEmailStatus('checking')
    setEmailStatusMessage(null)
    const result = await authService.verifyDomain(domain)
    if (!result.valid) {
      setEmailStatus('invalid')
      setEmailStatusMessage(
        result.error ?? `Could not verify mail servers for ${domain}.`,
      )
      return false
    }

    setEmailStatus('corporate-verified')
    setEmailStatusMessage(null)
    return true
  }

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.')
      return
    }
    if (companyName.trim().length < 2) {
      setFormError('Please enter your brand or company name.')
      return
    }
    if (designation.trim().length < 2) {
      setFormError('Please enter your role or designation.')
      return
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.')
      return
    }
    if (!confirmPassword || password !== confirmPassword) {
      setConfirmPasswordError(
        'Passwords do not match. Please enter the same password.',
      )
      return
    }
    setConfirmPasswordError(null)

    setSubmitting(true)
    const emailOk = await runEmailValidation(workEmail)
    if (!emailOk) {
      setSubmitting(false)
      return
    }

    const resolvedCompanyName =
      companyName.trim() ||
      (!isPersonalEmailDomain(emailDomain) ? inferCompanyName(emailDomain) : '')

    const res = await authService.sendOtp({
      kind: 'brand',
      email: workEmail,
      name: fullName.trim(),
      companyName: resolvedCompanyName,
    })
    setSubmitting(false)

    if (!res.sent) {
      setFormError(res.error ?? 'Failed to send verification code.')
      return
    }

    setDemoOtpHint(res.demoOtp ?? null)
    setStep('otp')
  }

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6)
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFormError('Please enter the 6-digit OTP sent to your email inbox.')
      return
    }

    setSubmitting(true)
    const normalizedLink = brandLink.trim() ? normalizeUrl(brandLink) : ''
    const resolvedCompany =
      companyName.trim() ||
      (!isStandardProvider ? inferCompanyName(emailDomain) : 'Startup Partner')

    const profile: Record<string, string> = {
      name: fullName.trim(),
      designation: designation.trim(),
      email: workEmail.trim().toLowerCase(),
      companyName: resolvedCompany,
      companyDomain: isStandardProvider ? normalizedLink : emailDomain,
      accountType,
      brandLink: normalizedLink,
    }

    const res = await authService.verifyOtp({
      kind: 'brand',
      email: workEmail.trim().toLowerCase(),
      otp: cleanOtp,
      password,
      profile,
    })
    setSubmitting(false)

    if (!res.verified) {
      setFormError(res.error ?? 'Verification failed. Please check your OTP.')
      return
    }

    saveBrandSession({
      kind: 'brand',
      role: 'brand',
      name: profile.name,
      designation: profile.designation,
      roleTitle: profile.designation,
      email: profile.email,
      companyName: profile.companyName,
      companyDomain: profile.companyDomain,
      accountType,
      brandLink: normalizedLink || undefined,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    if (
      typeof window !== 'undefined' &&
      import.meta.env.BASE_URL === '/'
    ) {
      window.history.pushState({}, '', targetBrandUrl)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate(targetBrandUrl, { replace: true })
  }

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!isBasicEmailFormat(workEmail)) {
      setFormError('Enter a valid email address.')
      return
    }
    if (!password) {
      setFormError('Enter your password.')
      return
    }

    setSubmitting(true)
    const res = await authService.loginWithPassword({
      kind: 'brand',
      email: workEmail,
      password,
    })
    setSubmitting(false)

    if (!res.ok) {
      setFormError(res.error ?? 'Unable to sign in.')
      return
    }

    const domain = extractEmailDomain(workEmail)
    const resolvedAccountType: BrandAccountType =
      res.profile?.accountType === 'standard' ||
      res.profile?.accountType === 'corporate'
        ? res.profile.accountType
        : isPersonalEmailDomain(domain)
          ? 'standard'
          : 'corporate'
    const resolvedDomain =
      res.profile?.companyDomain ||
      (resolvedAccountType === 'corporate' ? domain : '')

    const resolvedDesignation = res.profile?.designation || 'Partnerships'
    saveBrandSession({
      kind: 'brand',
      role: 'brand',
      name: res.profile?.name || fullName.trim() || 'Brand Partner',
      designation: resolvedDesignation,
      roleTitle: resolvedDesignation,
      email: res.profile?.email || workEmail.trim().toLowerCase(),
      companyName:
        res.profile?.companyName ||
        (resolvedAccountType === 'corporate'
          ? inferCompanyName(domain)
          : 'Startup Partner'),
      companyDomain: resolvedDomain,
      accountType: resolvedAccountType,
      brandLink: res.profile?.brandLink || undefined,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    if (
      typeof window !== 'undefined' &&
      import.meta.env.BASE_URL === '/'
    ) {
      window.history.pushState({}, '', targetBrandUrl)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate(targetBrandUrl, { replace: true })
  }

  const inputClass =
    'w-full min-h-[44px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#000000] placeholder:text-[#94A3B8] transition-colors hover:border-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2'

  return (
    <AuthPageShell
      badge="Brand & Startup Verification"
      title="Brand Partner Access"
      subtitle="Sign up with your corporate or business email to connect with registered college committees."
    >
      {/* Mode Toggle */}
      <div
        role="tablist"
        aria-label="Brand account access mode"
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => {
            setMode('signup')
            setStep('identity')
            setFormError(null)
            setConfirmPasswordError(null)
          }}
          className={cn(
            'cursor-pointer rounded-lg px-3 py-2 font-sf-rounded text-xs font-bold transition-colors',
            mode === 'signup'
              ? 'bg-[#0047FF] text-[#FFFFFF]'
              : 'text-[#475569] hover:text-[#000000]',
          )}
        >
          Verify Work Email (Sign Up)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          onClick={() => {
            setMode('signin')
            setStep('identity')
            setFormError(null)
            setConfirmPasswordError(null)
          }}
          className={cn(
            'cursor-pointer rounded-lg px-3 py-2 font-sf-rounded text-xs font-bold transition-colors',
            mode === 'signin'
              ? 'bg-[#0047FF] text-[#FFFFFF]'
              : 'text-[#475569] hover:text-[#000000]',
          )}
        >
          Sign In
        </button>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#DC2626] bg-[#FFFFFF] p-3.5 text-xs font-medium text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {mode === 'signup' && step === 'identity' && (
        <form onSubmit={handleSendOtp} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="brand-name"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Full Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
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
                setCompanyName(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-link"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Website / Instagram / LinkedIn URL
            </label>
            <input
              id="brand-link"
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

          <div>
            <label
              htmlFor="brand-role"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Role / Designation <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-role"
              type="text"
              value={designation}
              onChange={(e) => {
                setDesignation(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-email"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Work / Business Email ID <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-email"
              type="email"
              value={workEmail}
              onChange={(e) => {
                const nextVal = e.target.value
                setWorkEmail(nextVal)
                setFormError(null)
                const domain = extractEmailDomain(nextVal)
                if (isBasicEmailFormat(nextVal) && domain) {
                  if (isPersonalEmailDomain(domain)) {
                    setEmailStatus('standard-email')
                    setEmailStatusMessage(null)
                  } else {
                    if (!companyName.trim()) {
                      setCompanyName(inferCompanyName(domain))
                    }
                    setEmailStatus('idle')
                    setEmailStatusMessage(null)
                  }
                } else {
                  setEmailStatus('idle')
                  setEmailStatusMessage(null)
                }
              }}
              onBlur={() => {
                if (workEmail.trim()) {
                  void runEmailValidation(workEmail)
                }
              }}
              placeholder=""
              className={inputClass}
              required
            />

            {emailStatus === 'checking' && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#475569]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0047FF]" />
                <span>Checking corporate DNS MX records for {emailDomain}...</span>
              </p>
            )}

            {emailStatus === 'corporate-verified' && emailDomain && (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>✓ Corporate Domain Verified: {emailDomain}</span>
              </p>
            )}

            {emailStatus === 'standard-email' && emailDomain && (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#0047FF]/25 bg-[#EDF2FF] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#0047FF]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  ✓ Business Email — Inbox OTP Verification Required
                </span>
              </p>
            )}

            {emailStatus === 'invalid' && emailStatusMessage && (
              <p className="mt-2 text-xs font-medium text-[#DC2626]">
                {emailStatusMessage}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="brand-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-password"
              type="password"
              value={password}
              onChange={(e) => {
                const next = e.target.value
                setPassword(next)
                setFormError(null)
                if (confirmPasswordError && next === confirmPassword) {
                  setConfirmPasswordError(null)
                }
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-confirm-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Confirm Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                const next = e.target.value
                setConfirmPassword(next)
                setFormError(null)
                if (confirmPasswordError && password === next) {
                  setConfirmPasswordError(null)
                }
              }}
              placeholder=""
              className={inputClass}
              required
            />
            {confirmPasswordError && (
              <p className="mt-1.5 text-xs font-medium text-[#DC2626]">
                {confirmPasswordError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
          >
            <span>
              {submitting ? 'Sending Verification OTP...' : 'Send 6-Digit Inbox OTP'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}

      {mode === 'signup' && step === 'otp' && (
        <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2 font-sf-display text-sm font-bold text-[#000000]">
              <ShieldCheck className="h-4 w-4 text-[#0047FF]" aria-hidden="true" />
              <span>Verify Inbox OTP</span>
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              Enter the 6-digit code sent to{' '}
              <strong className="text-[#000000]">{workEmail}</strong> (
              {companyName.trim()}).
            </p>
            {demoOtpHint && (
              <p className="mt-2 rounded-md border border-[#0047FF]/25 bg-[#EDF2FF] px-3 py-1.5 font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                Test Mode OTP (no email provider secret set): {demoOtpHint}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="brand-otp"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              6-Digit OTP Code <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-otp"
              type="text"
              inputMode="numeric"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                setFormError(null)
              }}
              placeholder=""
              className={`${inputClass} text-center font-sf-rounded text-lg font-bold tracking-[0.28em] tabular-nums`}
              required
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setStep('identity')
                setOtp('')
                setFormError(null)
              }}
              className="min-h-[44px] flex-1 cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#000000] hover:border-[#000000]"
            >
              Change Email
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[44px] flex-[2] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
            >
              <span>{submitting ? 'Verifying...' : 'Verify & Enter Brand Portal'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {mode === 'signin' && (
        <form onSubmit={handleSignIn} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="brand-signin-email"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Work / Business Email ID <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-signin-email"
              type="email"
              value={workEmail}
              onChange={(e) => {
                setWorkEmail(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="brand-signin-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="brand-signin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In as Brand'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
