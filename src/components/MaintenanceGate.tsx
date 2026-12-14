import { AlertCircle, LogOut, Wrench } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  clearStoredBrandSession,
  clearStoredClubSession,
  fetchServerSession,
} from '../hooks/useAuthSession'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ClubfolioLogo } from './ClubfolioLogo'

const BYPASS_PATHS = new Set(['/admin', '/privacy', '/terms', '/sponsorship-policy'])

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

interface CrowdWalker {
  x: number
  lane: number // 0 (back) .. 2 (front)
  dir: 1 | -1
  speed: number
  scale: number
  phase: number
  accent: boolean
  yBoost: number
  yVel: number
  xPush: number
}

interface RippleWave {
  x: number
  y: number
  radius: number
  alpha: number
}

/**
 * Skiper39-inspired interactive Canvas Crowd scene:
 * renders multi-lane walking silhouettes with spring pointer reaction and click ripples.
 */
function Skiper39CrowdCanvas({ reduced }: { reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })
  const ripplesRef = useRef<RippleWave[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0
    let lastTime = performance.now()

    const walkerCount = Math.max(24, Math.min(46, Math.floor(width / 34)))
    const walkers: CrowdWalker[] = Array.from({ length: walkerCount }, (_, idx) => {
      const lane = idx % 3
      const dir: 1 | -1 = idx % 2 === 0 ? 1 : -1
      const scale = lane === 0 ? 0.68 : lane === 1 ? 0.84 : 1.04
      return {
        x: ((idx + 0.5) / walkerCount) * (width + 180) - 90,
        lane,
        dir,
        speed: (22 + ((idx * 17) % 24)) * scale,
        scale,
        phase: idx * 0.9,
        accent: idx % 7 === 0,
        yBoost: 0,
        yVel: 0,
        xPush: 0,
      }
    }).sort((a, b) => a.lane - b.lane)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    resize()

    const drawWalker = (w: CrowdWalker, baseGroundY: number) => {
      const laneOffsetY = w.lane === 0 ? -30 : w.lane === 1 ? -14 : 4
      const stride = Math.sin(w.phase)
      const strideCos = Math.cos(w.phase)
      const bob = Math.abs(strideCos) * 2.8 * w.scale
      const footY = baseGroundY + laneOffsetY + w.yBoost
      const cx = w.x + w.xPush
      const s = w.scale

      const bodyColor = w.accent
        ? w.lane === 2
          ? '#1D4ED8'
          : 'rgba(29, 78, 216, 0.72)'
        : w.lane === 0
          ? '#D4D4D4'
          : w.lane === 1
            ? '#737373'
            : '#0A0A0A'

      ctx.save()
      ctx.translate(cx, footY - bob)
      if (w.dir === -1) {
        ctx.scale(-1, 1)
      }

      // Soft ground shadow
      ctx.fillStyle = 'rgba(10, 10, 10, 0.08)'
      ctx.beginPath()
      ctx.ellipse(0, bob, 13 * s, 3 * s, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = bodyColor
      ctx.fillStyle = bodyColor
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // Back & front legs
      const hipY = -28 * s
      const strideX = stride * 10 * s
      ctx.lineWidth = 4.6 * s

      ctx.beginPath()
      ctx.moveTo(-1.5 * s, hipY)
      ctx.lineTo(-strideX, 0)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(1.5 * s, hipY)
      ctx.lineTo(strideX, 0)
      ctx.stroke()

      // Torso (minimalist editorial pill silhouette)
      const lean = 0.08
      ctx.save()
      ctx.translate(0, hipY)
      ctx.rotate(lean)
      ctx.beginPath()
      ctx.roundRect(-7 * s, -28 * s, 14 * s, 30 * s, 7 * s)
      ctx.fill()

      // Swinging arm
      ctx.lineWidth = 3.8 * s
      ctx.beginPath()
      ctx.moveTo(0, -23 * s)
      ctx.lineTo(-stride * 9 * s, -6 * s)
      ctx.stroke()

      // Head
      ctx.beginPath()
      ctx.arc(1 * s, -36.5 * s, 6.4 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      ctx.restore()
    }

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const horizonY = Math.max(height * 0.85, height - 108)

      // Subtle editorial horizon rule
      ctx.strokeStyle = '#E5E5E5'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, horizonY - 34)
      ctx.lineTo(width, horizonY - 34)
      ctx.stroke()

      // Pointer & ripple physics
      const ptr = pointerRef.current
      for (const w of walkers) {
        if (!reduced) {
          w.x += w.dir * w.speed * dt
          w.phase += (w.speed / 12) * dt

          if (w.x > width + 80) w.x = -80
          if (w.x < -80) w.x = width + 80

          if (ptr.active) {
            const dx = w.x - ptr.x
            const dy = horizonY - 24 - ptr.y
            const dist = Math.hypot(dx, dy)
            if (dist < 130) {
              const force = (1 - dist / 130) * 26
              w.xPush += (dx >= 0 ? 1 : -1) * force * dt * 5
              w.yVel -= force * dt * 2.6
            }
          }

          // Spring back push & vertical bounce
          w.xPush *= Math.pow(0.08, dt)
          w.yVel += (0 - w.yBoost) * 26 * dt
          w.yVel *= Math.pow(0.02, dt)
          w.yBoost += w.yVel * dt * 8
          if (w.yBoost > 0) {
            w.yBoost = 0
            w.yVel = 0
          }
        }

        drawWalker(w, horizonY)
      }

      // Click / tap ripples
      const activeRipples: RippleWave[] = []
      for (const r of ripplesRef.current) {
        if (!reduced) {
          r.radius += 160 * dt
          r.alpha -= 1.2 * dt
        }
        if (r.alpha > 0.02) {
          ctx.strokeStyle = `rgba(0, 71, 255, ${r.alpha.toFixed(3)})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
          ctx.stroke()
          activeRipples.push(r)
        }
      }
      ripplesRef.current = activeRipples

      if (!reduced) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true }
    }

    const onPointerLeave = () => {
      pointerRef.current.active = false
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reduced) return
      ripplesRef.current.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.45 })
      for (const w of walkers) {
        const dist = Math.abs(w.x - e.clientX)
        if (dist < 150) {
          w.yVel = -16 * (1 - dist / 150)
        }
      }
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    rafId = window.requestAnimationFrame(renderFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [reduced])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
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

interface MaintenanceAuthState {
  status: 'loading' | 'ready'
  authenticated: boolean
  maintenanceAuthorized: boolean
  email?: string
}

export function MaintenanceGate({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const reduced = useReducedMotion()
  const isBypassed = BYPASS_PATHS.has(normalizePath(location.pathname))

  const [authState, setAuthState] = useState<MaintenanceAuthState>({
    status: 'loading',
    authenticated: false,
    maintenanceAuthorized: false,
  })
  const [signingOut, setSigningOut] = useState(false)

  const checkAccess = useCallback(async () => {
    const res = await fetchServerSession()
    setAuthState({
      status: 'ready',
      authenticated: res.authenticated,
      maintenanceAuthorized: res.maintenanceAuthorized,
      email: res.email,
    })
  }, [])

  useEffect(() => {
    if (isBypassed) return
    let active = true
    void fetchServerSession().then((res) => {
      if (!active) return
      setAuthState({
        status: 'ready',
        authenticated: res.authenticated,
        maintenanceAuthorized: res.maintenanceAuthorized,
        email: res.email,
      })
    })
    return () => {
      active = false
    }
  }, [isBypassed, location.pathname, location.search])

  const isLocked =
    !isBypassed &&
    authState.status === 'ready' &&
    (!authState.authenticated || !authState.maintenanceAuthorized)

  useDocumentMeta({
    title: isLocked
      ? 'ClubFolio — Under Maintenance / Private Preview'
      : 'CLUBFOLIO — Make the connection stronger.',
    description: isLocked
      ? 'ClubFolio is currently under scheduled maintenance. Approved team members can sign in for early access.'
      : 'Fund college fests or sponsor Navi Mumbai, Mumbai & Pune campuses.',
    themeColor: '#FFFFFF',
  })

  if (isBypassed) {
    return <>{children}</>
  }

  if (authState.status === 'loading') {
    return (
      <div
        className="flex min-h-[100svh] flex-col items-center justify-center bg-[#FFFFFF] px-4 text-[#0A0A0A] sm:px-6"
        aria-busy="true"
      >
        <div className="flex flex-col items-center gap-4">
          <ClubfolioLogo className="h-12 w-auto" decorative />
          <div className="flex items-center gap-2 font-sf-rounded text-xs font-semibold uppercase tracking-[0.16em] text-[#525252]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#1D4ED8]" />
            <span>Checking access...</span>
          </div>
        </div>
      </div>
    )
  }

  if (authState.authenticated && authState.maintenanceAuthorized) {
    return <>{children}</>
  }

  const oauthError = searchParams.get('error')

  const handleEarlyAccessSignIn = () => {
    window.location.assign('/api/auth/oauth/google/start')
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // Ignore network errors and clear local session state
    }
    clearStoredBrandSession()
    clearStoredClubSession()
    await checkAccess()
    setSigningOut(false)
  }

  return (
    <div className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#0A0A0A]">
      <Skiper39CrowdCanvas reduced={reduced} />

      {/* Top Editorial Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <ClubfolioLogo className="h-10 w-auto sm:h-11" />
        <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 font-sf-rounded text-xs font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
          <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
          <span>Private Preview</span>
        </span>
      </header>

      {/* Center Maintenance Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 pb-28 sm:px-6 sm:pb-32">
        <div className="isolate w-full rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 shadow-sm sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-sf-rounded text-xs font-bold text-[#1D4ED8]">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Scheduled Maintenance</span>
          </div>

          <h1 className="mt-4 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
            ClubFolio is currently under maintenance.
          </h1>

          <p className="mt-3 font-sf-text text-sm leading-relaxed text-[#525252] sm:text-base">
            We are preparing our campus sponsorship network for launch. Public
            access is temporarily paused — approved team members can sign in below
            for early access.
          </p>

          {oauthError && (
            <div
              role="alert"
              className="mt-5 flex min-w-0 items-start gap-2.5 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]"
                aria-hidden="true"
              />
              <span className="cf-wrap-anywhere min-w-0">{oauthError}</span>
            </div>
          )}

          {authState.authenticated && !authState.maintenanceAuthorized ? (
            <div className="mt-6 space-y-4">
              <div
                role="alert"
                className="min-w-0 rounded-xl border border-[#991B1B]/40 bg-[#FEF2F2] p-4"
              >
                {authState.email && (
                  <p className="cf-wrap-anywhere font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                    Signed in as {authState.email}
                  </p>
                )}
                <p className="mt-1 font-sf-text text-sm font-medium text-[#991B1B]">
                  Access restricted: this account does not have early access during maintenance.
                </p>
              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                className="inline-flex min-h-[46px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#0A0A0A] bg-[#0A0A0A] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#171717] disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {signingOut ? 'Signing out...' : 'Sign Out / Switch Account'}
                </span>
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleEarlyAccessSignIn}
                className="inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-[#1D4ED8] bg-[#1D4ED8] px-5 py-3 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]">
                  <GoogleIcon />
                </span>
                <span>Team / Early Access Sign In</span>
              </button>
              <p className="text-center font-sf-text text-xs font-medium text-[#525252]">
                Move your cursor across the screen to interact with the crowd while we
                prepare launch.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Subtle Legal Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#525252] sm:flex-row sm:px-6">
        <span>
          ClubFolio · Navi Mumbai, Maharashtra, India ·{' '}
          <a
            href="mailto:clubfolio01@gmail.com"
            className="font-medium text-[#1D4ED8] hover:underline"
          >
            clubfolio01@gmail.com
          </a>
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/privacy" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
            Privacy Policy
          </Link>
          <Link to="/terms" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
            Terms of Service
          </Link>
          <Link
            to="/sponsorship-policy"
            className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
          >
            Sponsorship Policy
          </Link>
        </div>
      </footer>
    </div>
  )
}
