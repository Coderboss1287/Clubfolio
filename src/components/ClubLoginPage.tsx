import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { COLLEGE_CITIES, COLLEGES } from '../data/colleges'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { authService } from '../services/authService'
import { AuthPageShell } from './auth/AuthPageShell'

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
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

export function ClubLoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { clubSession, saveClubSession } = useAuthSession()

  const oauthFlag = searchParams.get('oauth') === '1'
  const oauthProvider = searchParams.get('provider') || 'google'
  const oauthEmail = (searchParams.get('email') ?? '').trim().toLowerCase()
  const oauthName = (searchParams.get('name') ?? '').trim()
  const oauthCollegeId = (searchParams.get('collegeId') ?? '').trim()
  const oauthCollegeName = (searchParams.get('collegeName') ?? '').trim()
  const oauthError = searchParams.get('error')

  const [collegeId, setCollegeId] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [dismissedOauthError, setDismissedOauthError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const displayedError = formError ?? (!dismissedOauthError ? oauthError : null)

  useDocumentMeta({
    title: 'Club Lead Login | Clubfolio',
    description:
      'Continue with Google and select your college campus to publish and manage your club portfolio on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  // Redirect if an authenticated session is already stored
  useEffect(() => {
    if (clubSession?.collegeId) {
      navigate('/club/portfolio', { replace: true })
    }
  }, [clubSession, navigate])

  // Auto-complete login if returning D1 user already has a locked collegeId
  useEffect(() => {
    if (!oauthFlag || !oauthEmail || !oauthCollegeId) return
    const matched = COLLEGES.find((c) => c.id === oauthCollegeId)
    const resolvedCollegeName = oauthCollegeName || matched?.name || oauthCollegeId
    const resolvedName = oauthName || oauthEmail.split('@')[0] || 'Club Lead'

    saveClubSession({
      kind: 'club',
      role: 'club',
      name: resolvedName,
      email: oauthEmail,
      studentName: resolvedName,
      collegeId: oauthCollegeId,
      collegeName: resolvedCollegeName,
      studentEmail: oauthEmail,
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
  }, [
    oauthFlag,
    oauthEmail,
    oauthName,
    oauthCollegeId,
    oauthCollegeName,
    saveClubSession,
    navigate,
  ])

  const needsCollegeSetup = Boolean(oauthFlag && oauthEmail && !oauthCollegeId)
  const selectedCollege = collegeId
    ? COLLEGES.find((c) => c.id === collegeId)
    : undefined

  const handleGoogleLogin = () => {
    setFormError(null)
    setDismissedOauthError(true)
    window.location.assign('/api/auth/oauth/google?role=club')
  }

  const handleCompleteProfile = async (event: FormEvent) => {
    event.preventDefault()
    setFormError(null)
    setDismissedOauthError(true)

    if (!selectedCollege) {
      setFormError('Please select your college campus.')
      return
    }

    const resolvedName = oauthName || oauthEmail.split('@')[0] || 'Club Lead'
    setIsSubmitting(true)
    const res = await authService.completeClubProfile({
      email: oauthEmail,
      name: resolvedName,
      collegeId: selectedCollege.id,
      collegeName: selectedCollege.name,
      provider: oauthProvider,
    })
    setIsSubmitting(false)

    if (!res.ok || !res.session) {
      setFormError(res.error ?? 'Unable to save your campus selection. Please retry.')
      return
    }

    saveClubSession({
      kind: 'club',
      role: 'club',
      name: res.session.name,
      email: res.session.email,
      studentName: res.session.name,
      collegeId: res.session.collegeId,
      collegeName: res.session.collegeName,
      studentEmail: res.session.email,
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

  return (
    <AuthPageShell
      badge="Club Lead Access"
      title={needsCollegeSetup ? 'Select Your Campus' : 'Club Lead Portal'}
      subtitle={
        needsCollegeSetup
          ? 'Choose your college campus to lock your club management workspace.'
          : 'Sign in with Google to register or manage your college club portfolio.'
      }
    >
      {displayedError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>{displayedError}</span>
        </div>
      )}

      {!needsCollegeSetup ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

          <p className="text-center font-sf-text text-xs leading-relaxed text-[#475569]">
            Returning club leads sign straight into their campus portal. First-time leads pick their college once.
          </p>
        </div>
      ) : (
        <form onSubmit={handleCompleteProfile} noValidate className="space-y-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2 font-sf-rounded text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Verified via Google</span>
            </div>
            <p className="mt-1.5 font-sf-display text-sm font-bold text-[#000000]">
              {oauthName || 'Club Lead'}
            </p>
            <p className="font-sf-text text-xs text-[#475569]">{oauthEmail}</p>
          </div>

          <div>
            <label
              htmlFor="club-college-select"
              className="flex items-center gap-1.5 font-sf-text text-xs font-semibold text-[#000000]"
            >
              <span>Select Your College *</span>
              <Lock className="h-3 w-3 text-[#0047FF]" aria-hidden="true" />
            </label>
            <select
              id="club-college-select"
              required
              value={collegeId}
              onChange={(e) => {
                setCollegeId(e.target.value)
                setFormError(null)
                setDismissedOauthError(true)
              }}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2.5 font-sf-text text-sm text-[#000000] transition-colors focus:border-[#0047FF] focus:outline-none focus:ring-2 focus:ring-[#0047FF]/15"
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0047FF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#0039CC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Locking Campus...</span>
              </>
            ) : (
              <>
                <span>Lock Campus &amp; Open Club Portal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
