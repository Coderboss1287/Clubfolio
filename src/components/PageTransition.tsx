import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation, type Location } from 'react-router-dom'
import { getCanonicalViewKey } from '../app/routeHelpers'

const TRANSITION_DELAY_MS = 1450
const ENTER_SETTLE_MS = 480

type TransitionPhase = 'idle' | 'exiting' | 'entering'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function scrollForLocation(nextLocation: Location): void {
  if (nextLocation.hash) {
    const targetId = nextLocation.hash.slice(1)
    window.setTimeout(() => {
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }, 80)
    return
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}

export interface PageTransitionProps {
  children: (displayedLocation: Location) => ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation()
  const [displayedLocation, setDisplayedLocation] = useState<Location>(location)
  const [phase, setPhase] = useState<TransitionPhase>('idle')

  const displayedViewKeyRef = useRef<string>(
    getCanonicalViewKey(location.pathname, location.search),
  )
  const latestLocationRef = useRef<Location>(location)
  const exitTimerRef = useRef<number | null>(null)
  const enterTimerRef = useRef<number | null>(null)
  const hashTimerRef = useRef<number | null>(null)

  const clearPendingTimers = () => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current)
      enterTimerRef.current = null
    }
    if (hashTimerRef.current !== null) {
      window.clearTimeout(hashTimerRef.current)
      hashTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearPendingTimers()
    }
  }, [])

  useEffect(() => {
    latestLocationRef.current = location
    const nextViewKey = getCanonicalViewKey(location.pathname, location.search)
    const currentViewKey = displayedViewKeyRef.current

    // Same canonical view (e.g., query param or hash update inside same route):
    // cancel any pending exit and sync immediately without blanking.
    if (nextViewKey === currentViewKey) {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
        exitTimerRef.current = null
      }
      const syncTimer = window.setTimeout(() => {
        setDisplayedLocation(location)
        setPhase((prev) => (prev === 'exiting' ? 'idle' : prev))
      }, 0)
      return () => window.clearTimeout(syncTimer)
    }

    // Respect prefers-reduced-motion: skip the 1450ms delay entirely.
    if (prefersReducedMotion()) {
      clearPendingTimers()
      displayedViewKeyRef.current = nextViewKey
      const reducedTimer = window.setTimeout(() => {
        scrollForLocation(location)
        setDisplayedLocation(location)
        setPhase('idle')
      }, 0)
      return () => window.clearTimeout(reducedTimer)
    }

    // Start (or restart on rapid repeat clicks) the 1450ms exit hold cleanly.
    clearPendingTimers()
    const startExitTimer = window.setTimeout(() => {
      setPhase('exiting')
    }, 0)

    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null
      const target = latestLocationRef.current
      displayedViewKeyRef.current = getCanonicalViewKey(
        target.pathname,
        target.search,
      )

      // Scroll to top cleanly right before revealing the incoming route.
      if (!target.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }

      setDisplayedLocation(target)
      setPhase('entering')

      if (target.hash) {
        const targetId = target.hash.slice(1)
        hashTimerRef.current = window.setTimeout(() => {
          hashTimerRef.current = null
          const element = document.getElementById(targetId)
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }, 80)
      }

      enterTimerRef.current = window.setTimeout(() => {
        enterTimerRef.current = null
        setPhase('idle')
      }, ENTER_SETTLE_MS)
    }, TRANSITION_DELAY_MS)

    return () => {
      window.clearTimeout(startExitTimer)
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
        exitTimerRef.current = null
      }
    }
  }, [location])

  const wrapperClass =
    phase === 'exiting'
      ? 'cf-route-exiting'
      : phase === 'entering'
        ? 'cf-route-entering'
        : undefined

  return (
    <div className={wrapperClass} data-route-phase={phase}>
      {children(displayedLocation)}
    </div>
  )
}
