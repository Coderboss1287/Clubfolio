import { AlertCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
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

export function ClubLoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { clubSession, saveClubSession } = useAuthSession()

  const oauthFlag = searchParams.get('oauth') === '1'
  const oauthEmail = (searchParams.get('email') ?? '').trim().toLowerCase()
  const oauthName = (searchParams.get('name') ?? '').trim()
  const oauthError = searchParams.get('error')

  const [dismissedOauthError, setDismissedOauthError] = useState(false)
  const displayedError = !dismissedOauthError ? oauthError : null

  useDocumentMeta({
    title: 'Club Lead Login | Clubfolio',
    description:
      'Continue with Google to publish and manage your college club portfolio on Clubfolio.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    if (clubSession?.verified) {
      navigate('/club/portfolio', { replace: true })
    }
  }, [clubSession, navigate])

  useEffect(() => {
    if (!oauthFlag || !oauthEmail) return
    const resolvedName = oauthName || oauthEmail.split('@')[0] || 'Club Lead'

    saveClubSession({
      kind: 'club',
      role: 'club',
      name: resolvedName,
      email: oauthEmail,
      studentName: resolvedName,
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
  }, [oauthFlag, oauthEmail, oauthName, saveClubSession, navigate])

  const handleGoogleLogin = () => {
    setDismissedOauthError(true)
    window.location.assign('/api/auth/oauth/google?role=club')
  }

  return (
    <AuthPageShell
      badge="Club Lead Access"
      title="Club Lead Portal"
      subtitle="Sign in with Google to register or manage your college club portfolio."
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

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 font-sf-rounded text-sm font-bold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#F8FAFC]"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
    </AuthPageShell>
  )
}
