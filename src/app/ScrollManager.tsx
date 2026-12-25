import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getCanonicalViewKey } from './routeHelpers'

export function ScrollManager() {
  const { pathname, search, hash } = useLocation()
  const viewKey = getCanonicalViewKey(pathname, search)

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1)
      // Allow new route content to mount before scrolling to anchor
      const timerId = window.setTimeout(() => {
        const element = document.getElementById(targetId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 80)
      return () => window.clearTimeout(timerId)
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [viewKey, hash])

  return null
}
