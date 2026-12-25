import { useEffect, useState, type ReactNode } from 'react'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export interface PageTransitionProps {
  children: ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const [isEntering, setIsEntering] = useState(() => !prefersReducedMotion())

  // Safety clear ensures settled wrappers never keep transform/will-change or opacity < 1
  // even if an animation event is skipped (e.g. background tab or reduced-motion toggle).
  useEffect(() => {
    if (!isEntering) return
    const timerId = window.setTimeout(() => {
      setIsEntering(false)
    }, 280)
    return () => window.clearTimeout(timerId)
  }, [isEntering])

  return (
    <div
      className={isEntering ? 'cf-page-enter' : undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          setIsEntering(false)
        }
      }}
    >
      {children}
    </div>
  )
}
