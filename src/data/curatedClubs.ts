import type { ClubPortfolio } from '../types/portfolio'

/**
 * Curated student chapters verified for discovery in the Brand portal.
 * Privacy invariant: NEVER include sponsorship tiers, pricing, deliverables,
 * footfall counts, personal phone numbers, personal emails, WhatsApp links,
 * social handles, or brochure links here.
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
    logoUrl: '/logos/gdg-siesgst.webp',
    eventName: 'AI & Python Workshops · Solution Challenge',
    eventDescription:
      'Official Google Developer Groups on Campus chapter at SIES GST, Nerul, organizing hands-on AI & Python workshops, Solution Challenge bootcamps, developer speaker sessions, and coding sprints for engineering students.',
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
    logoUrl: '/logos/ieee-siesgst.webp',
    eventName: 'Techopedia & Epsilon Technical Symposiums',
    eventDescription:
      'Active IEEE Student Branch at SIES GST (encompassing Computer Society, MTT-S, and Women in Engineering chapters), hosting flagship technical fests and symposiums including Techopedia, Epsilon, Cognition sessions, and AI/IoT/robotics workshops.',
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
    eventDescription:
      'Entrepreneurship Cell at SIES Graduate School of Technology, Nerul, fostering student startups and innovation through PitchCraft startup pitching competitions, founder fireside chats, business-plan challenges, and campus entrepreneurship drives.',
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
