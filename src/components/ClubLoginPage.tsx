import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { COLLEGES, COLLEGE_CITIES } from '../data/colleges'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  extractEmailDomain,
  isBasicEmailFormat,
  isPersonalEmailDomain,
  matchCollegeEmailDomain,
} from '../lib/authValidation'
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

  const [studentName, setStudentName] = useState('')
  const [selectedCollegeId, setSelectedCollegeId] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(
    null,
  )
  const [otp, setOtp] = useState('')
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)

  const [domainStatus, setDomainStatus] = useState<
    'idle' | 'checking' | 'verified' | 'invalid'
  >('idle')
  const [domainMessage, setDomainMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useDocumentMeta({
    title: 'Club Student Login — Clubfolio',
    description:
      'Verify your institutional college email ID via DNS and inbox OTP to manage your club portfolio on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (clubSession) {
      navigate('/club/portfolio', { replace: true })
    }
  }, [clubSession, navigate])

  const selectedCollege = COLLEGES.find((c) => c.id === selectedCollegeId)
  const emailDomain = extractEmailDomain(studentEmail)

  const runCollegeEmailValidation = async (
    emailVal: string,
    collegeIdVal: string,
  ): Promise<boolean> => {
    const college = COLLEGES.find((c) => c.id === collegeIdVal)
    if (!college) {
      setDomainStatus('invalid')
      setDomainMessage('Please select your college first.')
      return false
    }

    if (!isBasicEmailFormat(emailVal)) {
      setDomainStatus('invalid')
      setDomainMessage('Enter a valid official college email address.')
      return false
    }

    const domain = extractEmailDomain(emailVal)
    if (isPersonalEmailDomain(domain)) {
      setDomainStatus('invalid')
      setDomainMessage(
        `Personal email providers are not allowed. Please enter your official ${college.shortName} institutional email ID.`,
      )
      return false
    }

    if (!matchCollegeEmailDomain(domain, college.allowedEmailDomains)) {
      setDomainStatus('invalid')
      setDomainMessage(
        `This email domain does not match ${college.name}. Please enter your official college-issued student email ID.`,
      )
      return false
    }

    setDomainStatus('checking')
    setDomainMessage(null)
    const dnsRes = await authService.verifyDomain(domain)
    if (!dnsRes.valid) {
      setDomainStatus('invalid')
      setDomainMessage(
        dnsRes.error ??
          `Could not verify institutional mail servers (MX records) for ${domain}.`,
      )
      return false
    }

    setDomainStatus('verified')
    setDomainMessage(null)
    return true
  }

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (studentName.trim().length < 2) {
      setFormError('Please enter your full name.')
      return
    }
    if (!selectedCollege) {
      setFormError('Please select your college from the list.')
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
    const domainOk = await runCollegeEmailValidation(
      studentEmail,
      selectedCollege.id,
    )
    if (!domainOk) {
      setSubmitting(false)
      return
    }

    const res = await authService.sendOtp({
      kind: 'club',
      email: studentEmail,
      name: studentName.trim(),
      collegeName: selectedCollege.name,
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
    if (!selectedCollege) return

    if (!/^\d{6}$/.test(otp.trim())) {
      setFormError('Please enter the 6-digit OTP sent to your college inbox.')
      return
    }

    setSubmitting(true)
    const profile = {
      studentName: studentName.trim(),
      collegeId: selectedCollege.id,
      collegeName: selectedCollege.name,
      studentEmail: studentEmail.trim().toLowerCase(),
    }

    const res = await authService.verifyOtp({
      kind: 'club',
      email: studentEmail,
      otp: otp.trim(),
      password,
      profile,
    })
    setSubmitting(false)

    if (!res.verified) {
      setFormError(res.error ?? 'OTP verification failed.')
      return
    }

    saveClubSession({
      kind: 'club',
      studentName: profile.studentName,
      collegeId: profile.collegeId,
      collegeName: profile.collegeName,
      studentEmail: profile.studentEmail,
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    navigate('/club/portfolio', { replace: true })
  }

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!isBasicEmailFormat(studentEmail)) {
      setFormError('Enter your official college email ID.')
      return
    }
    const domain = extractEmailDomain(studentEmail)
    if (isPersonalEmailDomain(domain)) {
      setFormError(
        'Personal email providers are not allowed. Sign in with your institutional student email.',
      )
      return
    }
    if (!password) {
      setFormError('Enter your password.')
      return
    }

    setSubmitting(true)
    const res = await authService.loginWithPassword({
      kind: 'club',
      email: studentEmail,
      password,
    })
    setSubmitting(false)

    if (!res.ok) {
      setFormError(res.error ?? 'Unable to sign in.')
      return
    }

    const matchedCollege =
      COLLEGES.find((c) => c.id === res.profile?.collegeId) ??
      COLLEGES.find((c) =>
        matchCollegeEmailDomain(domain, c.allowedEmailDomains),
      )

    saveClubSession({
      kind: 'club',
      studentName:
        res.profile?.studentName || studentName.trim() || 'Club Student Lead',
      collegeId: matchedCollege?.id || res.profile?.collegeId || '',
      collegeName:
        matchedCollege?.name || res.profile?.collegeName || 'Verified Campus',
      studentEmail:
        res.profile?.studentEmail || studentEmail.trim().toLowerCase(),
      verified: true,
      loggedInAt: new Date().toISOString(),
    })
    navigate('/club/portfolio', { replace: true })
  }

  const inputClass =
    'w-full min-h-[44px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 font-sf-text text-sm text-[#000000] placeholder:text-[#94A3B8] transition-colors hover:border-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-2'

  return (
    <AuthPageShell
      badge="Institutional Student Verification"
      title="Club Lead Verification"
      subtitle="Sign in with your college-issued Microsoft 365, Google Workspace, or institutional email to register or update your club portfolio."
    >
      {/* Mode Toggle */}
      <div
        role="tablist"
        aria-label="Club account access mode"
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
          Verify Student Account (Sign Up)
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
              htmlFor="club-student-name"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Student Full Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-student-name"
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="club-college-select"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Select Your College <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="club-college-select"
              value={selectedCollegeId}
              onChange={(e) => {
                const nextCollege = e.target.value
                setSelectedCollegeId(nextCollege)
                setFormError(null)
                setDomainStatus('idle')
                setDomainMessage(null)
                if (studentEmail.trim() && nextCollege) {
                  void runCollegeEmailValidation(studentEmail, nextCollege)
                }
              }}
              className={inputClass}
              required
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
              htmlFor="club-student-email"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Official College / Student Email ID{' '}
              <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-student-email"
              type="email"
              value={studentEmail}
              onChange={(e) => {
                setStudentEmail(e.target.value)
                setFormError(null)
                setDomainStatus('idle')
                setDomainMessage(null)
              }}
              onBlur={() => {
                if (studentEmail.trim() && selectedCollegeId) {
                  void runCollegeEmailValidation(
                    studentEmail,
                    selectedCollegeId,
                  )
                }
              }}
              placeholder=""
              className={inputClass}
              required
            />

            {domainStatus === 'checking' && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#475569]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0047FF]" />
                <span>
                  Verifying institutional DNS MX records for {emailDomain}...
                </span>
              </p>
            )}

            {domainStatus === 'verified' && selectedCollege && emailDomain && (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-2 font-sf-rounded text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  ✓ Institutional Domain Matched: {selectedCollege.name} (
                  {emailDomain})
                </span>
              </p>
            )}

            {domainStatus === 'invalid' && domainMessage && (
              <p className="mt-2 text-xs font-medium text-[#DC2626]">
                {domainMessage}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="club-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-password"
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
              htmlFor="club-confirm-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Confirm Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-confirm-password"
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
              {submitting
                ? 'Verifying Institutional Domain...'
                : 'Send 6-Digit College Inbox OTP'}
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
              <span>Verify College Inbox OTP</span>
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              Enter the 6-digit code sent to{' '}
              <strong className="text-[#000000]">{studentEmail}</strong> (
              {selectedCollege?.name}).
            </p>
            {demoOtpHint && (
              <p className="mt-2 rounded-md border border-[#0047FF]/25 bg-[#EDF2FF] px-3 py-1.5 font-sf-rounded text-xs font-bold tabular-nums text-[#0047FF]">
                Test Mode OTP (no email provider secret set): {demoOtpHint}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="club-otp"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              6-Digit OTP Code <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''))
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
              <span>
                {submitting ? 'Verifying...' : 'Verify & Manage Club Portfolio'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {mode === 'signin' && (
        <form onSubmit={handleSignIn} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="club-signin-email"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Official College / Student Email ID{' '}
              <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-signin-email"
              type="email"
              value={studentEmail}
              onChange={(e) => {
                setStudentEmail(e.target.value)
                setFormError(null)
              }}
              placeholder=""
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="club-signin-password"
              className="mb-1.5 block text-sm font-medium text-[#000000]"
            >
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="club-signin-password"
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
            <span>{submitting ? 'Signing In...' : 'Sign In as Club Lead'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
