import { useEffect, useRef } from 'react'

/**
 * Thin GPU-composited top scroll progress bar pinned to the viewport edge.
 * Mutates scaleX directly via a ref inside requestAnimationFrame (zero re-renders).
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let rafId: number | null = null

    const update = () => {
      rafId = null
      const bar = barRef.current
      if (!bar) return

      const scrollable = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0
      const progress =
        scrollable === 0 ? 0 : Math.min(1, Math.max(0, scrollTop / scrollable))

      bar.style.transform = `scaleX(${progress})`
    }

    const scheduleUpdate = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(update)
    }

    // Paint accurate initial progress immediately on mount (e.g. mid-page reload)
    update()

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleUpdate)
      resizeObserver.observe(document.documentElement)
      if (document.body) {
        resizeObserver.observe(document.body)
      }
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[45] h-[2px] select-none sm:h-[3px]"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#0047FF] transition-colors duration-300 will-change-transform dark:bg-[#3B82F6]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
