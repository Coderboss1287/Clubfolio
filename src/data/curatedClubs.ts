import type { ClubPortfolio } from '../types/portfolio'

/**
 * Curated student chapters verified for discovery in the Brand portal.
 * Privacy invariant: NEVER include sponsorship tiers, pricing, deliverables,
 * event overviews, footfall counts, personal phone numbers, personal emails,
 * WhatsApp links, social handles, or brochure links here.
 */
export const CURATED_CLUB_PORTFOLIOS: readonly ClubPortfolio[] = [
  {
    id: 'curated-gdg-sies-gst',
    collegeId: 'sies-gst',
    collegeSlug: 'sies-gst',
    collegeName: 'SIES Graduate School of Technology (SIES GST), Nerul',
    city: 'Navi Mumbai',
    stream: 'Engineering & Tech',
    clubSlug: 'gdg-on-campus-sies-gst',
    committeeSlug: 'gdg-on-campus-sies-gst',
    clubName: 'GDG on Campus SIES GST',
    domainTag: 'Tech & DevTools',
    logoUrl: '/logos/gdg-siesgst.png',
    eventName: 'AI & Python Workshops · Solution Challenge',
  },
  {
    id: 'curated-ieee-sies-gst',
    collegeId: 'sies-gst',
    collegeSlug: 'sies-gst',
    collegeName: 'SIES Graduate School of Technology (SIES GST), Nerul',
    city: 'Navi Mumbai',
    stream: 'Engineering & Tech',
    clubSlug: 'ieee-sies-gst',
    committeeSlug: 'ieee-sies-gst',
    clubName: 'IEEE SIES GST',
    domainTag: 'Engineering & Innovation',
    logoUrl: '/logos/ieee-siesgst.png',
    eventName: 'Techopedia & Epsilon Technical Symposiums',
  },
  {
    id: 'curated-ecell-sies-gst',
    collegeId: 'sies-gst',
    collegeSlug: 'sies-gst',
    collegeName: 'SIES Graduate School of Technology (SIES GST), Nerul',
    city: 'Navi Mumbai',
    stream: 'Management & Business',
    clubSlug: 'e-cell-sies-gst',
    committeeSlug: 'e-cell-sies-gst',
    clubName: 'E-Cell SIES GST',
    domainTag: 'Entrepreneurship & Business',
    logoUrl: '/logos/ecell-siesgst.png',
    eventName: 'PitchCraft & Campus Entrepreneurship Drives',
  },
] as const

function normalizeClubMatchKey(club: Pick<ClubPortfolio, 'collegeName' | 'clubName'>): string {
  const collegeClean = (club.collegeName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  const clubClean = (club.clubName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  const isSies = collegeClean.includes('sies')
  if (isSies && clubClean.includes('gdg')) return 'sies-gst::gdg'
  if (isSies && clubClean.includes('ieee')) return 'sies-gst::ieee'
  if (isSies && (clubClean.includes('e cell') || clubClean.includes('ecell'))) {
    return 'sies-gst::ecell'
  }
  return `${collegeClean}::${clubClean}`
}

/**
 * Merges live D1/API club portfolios with curated chapters without duplicates.
 * Live records take precedence by id or normalized chapter key while preserving
 * curated logos when a live record has none.
 */
export function mergeWithCuratedClubs(
  livePortfolios: readonly ClubPortfolio[],
): ClubPortfolio[] {
  const curatedByKey = new Map<string, ClubPortfolio>()
  for (const item of CURATED_CLUB_PORTFOLIOS) {
    curatedByKey.set(normalizeClubMatchKey(item), item)
  }

  const seenKeys = new Set<string>()
  const seenIds = new Set<string>()
  const mergedLive: ClubPortfolio[] = []

  for (const live of livePortfolios) {
    const key = normalizeClubMatchKey(live)
    const curatedMatch = curatedByKey.get(key)
    seenKeys.add(key)
    seenIds.add(live.id)
    mergedLive.push(
      curatedMatch && !live.logoUrl
        ? { ...live, logoUrl: curatedMatch.logoUrl }
        : live,
    )
  }

  const remainingCurated = CURATED_CLUB_PORTFOLIOS.filter((item) => {
    const key = normalizeClubMatchKey(item)
    return !seenIds.has(item.id) && !seenKeys.has(key)
  })

  return [...remainingCurated, ...mergedLive]
}
