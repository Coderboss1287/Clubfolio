import type { ComponentType } from 'react'

export type CanonicalViewKey =
  | 'home'
  | 'brand'
  | 'club'
  | 'admin'
  | (string & {})

export function getCanonicalViewKey(
  pathname: string,
  search: string,
): CanonicalViewKey {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (normalized === '/') {
    const role = new URLSearchParams(search).get('role')
    if (role === 'brand') return 'brand'
    if (role === 'club') return 'club'
    return 'home'
  }
  if (normalized === '/club' || normalized === '/club/discover') return 'club'
  if (normalized === '/brand') return 'brand'
  if (normalized === '/admin') return 'admin'
  return normalized
}

let brandPortalPromise: Promise<{ default: ComponentType }> | null = null

export function loadBrandPortal() {
  if (!brandPortalPromise) {
    brandPortalPromise = import('../features/brand/BrandPortal').then((mod) => ({
      default: mod.BrandPortal,
    }))
  }
  return brandPortalPromise
}

export function prefetchBrandPortal(): void {
  void loadBrandPortal().catch(() => {
    // Allow retry if a transient network error occurred during prefetch
    brandPortalPromise = null
  })
}
