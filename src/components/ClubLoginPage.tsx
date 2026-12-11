import { AlertCircle, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { COLLEGE_CITIES, COLLEGES } from '../data/colleges'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { isBasicEmailFormat } from '../lib/authValidation'
import { cn } from '../lib/cn'
import { authService } from '../services/authService'
import { AuthPageShell } from './auth/AuthPageShell'

type AuthMode = 'signup' | 'signin'
type SignupStep = 'identity' | 'otp'

export function ClubLoginPage() {
  const navigate = useNavigate()
  const { clubSession, saveClubSession } = useAuthSession()

  const [mode, setMode] = useState<AuthMode>('signup')
  const [step, setStep] = useState<SignupStep>('identity')

  const [fullName, setFullName] = useState('')
  const [collegeId, setCollegeId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(
    null,
  )
  const [otp, setOtp] = useState('')
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)

  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useDocumentMeta({
    title: 'Club Lead Login | Clubfolio',
    description:
      'Sign in or register as a student club lead to publish and manage your college club portfolio on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (clubSession?.verified) {
      navigate('/club/portfolio', { replace: true })
    }
  }, [clubSession, navigate])

  const selectedCollege = collegeId
    ? COLLEGES.find((c) => c.id === collegeId)
    : undefined

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setStep('identity')
    setFormError(null)
    setConfirmPasswordError(null)
    setOtp('')
    setDemoOtpHint(null)
  }

  const handlePasswordChange = (value: string) => {
    setPassword(value)
    setFormError(null)
    if (confirmPassword && value === confirmPassword) {
      setConfirmPasswordError(null)
    }
  }

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value)
    setFormError(null)
    if (!value || value === password) {
      setConfirmPasswordError(null)
    } else {
      setConfirmPasswordError('Passwords do not match. Please enter the same password.')
    }
  }

  const handleSendOtp = async (event: FormEvent) => {
    event.preventDefault()
    setFormError(null)

    const cleanName = fullName.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanName) {
      setFormError('Please enter your full name.')
      return
    }
    if (!selectedCollege) {
      setFormError('Please select your college campus.')
      return
    }
    if (!isBasicEmailFormat(cleanEmail)) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (password.trim().length < 6) {
      setFormError('Please create a password of at least 6 characters.')
      return
    }
    if (!confirmPassword || password !== confirmPassword) {
      setConfirmPasswordError(
        'Passwords do not match. Please enter the same password.',
      )
      setFormError('Passwords do not match. Please enter the same password.')
      return
    }

    setIsSubmitting(true)
    const otpResult = await authService.sendOtp({
      kind: 'club',
      email: cleanEmail,
      name: cleanName,
      collegeName: selectedCollege.name,
    })
    setIsSubmitting(false)

    if (!otpResult.sent) {
      setFormError(
        otpResult.error ?? 'Unable to send OTP right now. Please try again.',
      )
      return
    }

    setDemoOtpHint(otpResult.demoOtp ?? null)
    setStep('otp')
  }

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault()
    setFormError(null)

    if (!selectedCollege) {
      setFormError('College selection is missing. Please go back and select your college.')
      return
    }

    const cleanEmail = email.trim().toLowerCase()
    const cleanName = fullName.trim()
    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6)

    if (cleanOtp.length !== 6) {
      setFormError('Please enter the 6-digit verification code sent to your inbox.')
      return
    }

    setIsSubmitting(true)
    const result = await authService.verifyOtp({
      kind: 'club',
      email: cleanEmail,
      otp: cleanOtp,
      password,
      profile: {
        studentName: cleanName,
        collegeId: selectedCollege.id,
        collegeName: selectedCollege.name,
        studentEmail: cleanEmail,
      },
    })
    setIsSubmitting(false)

    if (!result.verified) {
      setFormError(result.error ?? 'Incorrect verification code. Please try again.')
      return
    }

    saveClubSession({
      kind: 'club',
      role: 'club',
      name: cleanName,
      email: cleanEmail,
      studentName: cleanName,
      collegeId: selectedCollege.id,
      collegeName: selectedCollege.name,
      studentEmail: cleanEmail,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    if (
      typeof window !== 'undefined' &&
      import.meta.env.BASE_URL === '/' &&
      window.location.pathname !== '/club/portfolio'
    ) {
      window.history.pushState({}, '', '/club/portfolio')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate('/club/portfolio', { replace: true })
  }

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault()
    setFormError(null)

    const cleanEmail = email.trim().toLowerCase()
    if (!isBasicEmailFormat(cleanEmail)) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setFormError('Please enter your password.')
      return
    }

    setIsSubmitting(true)
    const result = await authService.loginWithPassword({
      kind: 'club',
      email: cleanEmail,
      password,
    })
    setIsSubmitting(false)

    if (!result.ok || !result.profile) {
      setFormError(
        result.error ??
          'Account not found or incorrect password. Verify your email via Sign Up first.',
      )
      return
    }

    const resolvedCollegeId = result.profile.collegeId ?? ''
    const matchedCollege = resolvedCollegeId
      ? COLLEGES.find((c) => c.id === resolvedCollegeId)
      : undefined
    const resolvedCollegeName =
      result.profile.collegeName || matchedCollege?.name || ''

    if (!resolvedCollegeId || !resolvedCollegeName) {
      setFormError('College profile is missing for this account. Please sign up again.')
      return
    }

    const resolvedName = result.profile.studentName || result.profile.name || 'Club Lead'
    const resolvedEmail = result.profile.studentEmail || result.profile.email || cleanEmail

    saveClubSession({
      kind: 'club',
      role: 'club',
      name: resolvedName,
      email: resolvedEmail,
      studentName: resolvedName,
      collegeId: resolvedCollegeId,
      collegeName: resolvedCollegeName,
      studentEmail: resolvedEmail,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    if (
      typeof window !== 'undefined' &&
      import.meta.env.BASE_URL === '/' &&
      window.location.pathname !== '/club/portfolio'
    ) {
      window.history.pushState({}, '', '/club/portfolio')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    navigate('/club/portfolio', { replace: true })
  }

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2.5 font-sf-text text-sm text-[#000000] transition-colors focus:border-[#0047FF] focus:outline-none focus:ring-2 focus:ring-[#0047FF]/15'

  return (
    <AuthPageShell
      badge="Club Lead Access"
      title="Club Lead Portal"
      subtitle="Sign up with your email and select your college campus to manage your club portfolio."
    >
      <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-1">
        <button
          type="button"
          onClick={() => switchMode('signup')}
          className={cn(
            'min-h-[40px] rounded-lg font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
            mode === 'signup'
              ? 'bg-[#0047FF] text-[#FFFFFF]'
              : 'text-[#475569] hover:text-[#000000]',
          )}
        >
          Sign Up
        </button>
        <button
          type="button"
          onClick={() => switchMode('signin')}
          className={cn(
            'min-h-[40px] rounded-lg font-sf-rounded text-xs font-bold transition-colors sm:text-sm',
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
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{formError}</span>
        </div>
      )}

      {mode === 'signup' && step === 'identity' && (
        <form onSubmit={handleSendOtp} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="club-full-name"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Full Name *
            </label>
            <input
              id="club-full-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="club-college-select"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Select Your College *
            </label>
            <select
              id="club-college-select"
              required
              value={collegeId}
              onChange={(e) => {
                setCollegeId(e.target.value)
                setFormError(null)
              }}
              className={inputClass}
            >
              <option value="">Select your college campus</option>
              {COLLEGE_CITIES.map((city) => (
                <optgroup key={city} label={city}>
                  {COLLEGES.filter((c) => c.city === city).map((college) => (
                    <option key={college.id} value={college.id}>
                      {college.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="club-email"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Email ID *
            </label>
            <input
              id="club-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="club-password"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Password *
            </label>
            <input
              id="club-password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder=""
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="club-confirm-password"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Confirm Password *
            </label>
            <input
              id="club-confirm-password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => handleConfirmPasswordChange(e.target.value)}
              placeholder=""
              className={inputClass}
            />
            {confirmPasswordError && (
              <p className="mt-1.5 font-sf-text text-xs font-medium text-[#DC2626]">
                {confirmPasswordError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sending 6-Digit OTP...</span>
              </>
            ) : (
              <>
                <span>Continue with Email OTP</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      {mode === 'signup' && step === 'otp' && (
        <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
          <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0047FF]" />
              <div className="font-sf-text text-xs text-[#1E3A8A]">
                <p className="font-semibold">
                  Enter the 6-digit verification code sent to {email.trim().toLowerCase()}
                </p>
                {selectedCollege && (
                  <p className="mt-1 text-[#1D4ED8]">
                    Campus lock: {selectedCollege.name}
                  </p>
                )}
              </div>
            </div>
            {demoOtpHint && (
              <p className="mt-2.5 rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] px-3 py-2 font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                Verification code: {demoOtpHint}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="club-otp-input"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              6-Digit Verification Code *
            </label>
            <input
              id="club-otp-input"
              type="text"
              inputMode="numeric"
              required
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                setFormError(null)
              }}
              placeholder=""
              className={cn(
                inputClass,
                'text-center font-sf-rounded text-lg font-bold tracking-[0.35em] tabular-nums',
              )}
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setStep('identity')
                setFormError(null)
              }}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 font-sf-rounded text-xs font-bold text-[#000000] transition-colors hover:border-[#000000]"
            >
              Edit Details
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] flex-[2] items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Verify & Open Club Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {mode === 'signin' && (
        <form onSubmit={handleSignIn} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="club-signin-email"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Email ID *
            </label>
            <input
              id="club-signin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="club-signin-password"
              className="block font-sf-text text-xs font-semibold text-[#000000]"
            >
              Password *
            </label>
            <input
              id="club-signin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In to Club Portal</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
