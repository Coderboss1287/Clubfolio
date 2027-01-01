import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getCanonicalViewKey } from './routeHelpers'

export function ScrollManager() {
  const { pathname, search, hash } = useLocation()
  const viewKey = getCanonicalViewKey(pathname, search)
  const prevViewKeyRef = useRef<string>(viewKey)

  useEffect(() => {
    const viewChanged = prevViewKeyRef.current !== viewKey
    prevViewKeyRef.current = viewKey

    // Cross-route scroll-to-top and anchor scrolling are handled inside PageTransition
    // right before the incoming route fades in so exiting pages never jump prematurely.
    if (viewChanged || !hash) return

    const targetId = hash.slice(1)
    const timerId = window.setTimeout(() => {
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 80)
    return () => window.clearTimeout(timerId)
  }, [viewKey, hash])

  return null
}
