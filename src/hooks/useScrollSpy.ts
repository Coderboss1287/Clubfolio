import { useEffect, useState } from 'react'

export function useScrollSpy(
  sectionIds: readonly string[],
  enabled: boolean = true,
): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? '')

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) return

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const ratios = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }

        // Choose the topmost section currently intersecting, or highest visibility
        let bestId = ''
        let bestScore = 0
        for (const id of sectionIds) {
          const score = ratios.get(id) ?? 0
          if (score > bestScore) {
            bestScore = score
            bestId = id
          }
        }

        if (bestId) {
          setActiveId(bestId)
        } else {
          // Fallback based on viewport midpoint
          const viewportMid = window.scrollY + window.innerHeight * 0.32
          let current = sectionIds[0]
          for (const el of elements) {
            if (el.offsetTop <= viewportMid) {
              current = el.id
            }
          }
          setActiveId(current)
        }
      },
      {
        rootMargin: '-18% 0px -52% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => {
      observer.disconnect()
    }
  }, [sectionIds, enabled])

  return activeId
}
