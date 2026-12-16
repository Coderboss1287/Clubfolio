import type { ClubPortfolio } from '../types/portfolio'

/**
 * Curated student chapters verified for discovery in the Brand portal.
 * Privacy invariant: NEVER include personal phone numbers, personal emails,
 * WhatsApp links, social handles, or fabricated attendance/monetary numbers.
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
    logoUrl: '/logos/gdg-siesgst.svg',
    eventName: 'AI & Python Workshops · Solution Challenge',
    eventTitle: 'AI & Python Workshops · Solution Challenge',
    description:
      'Official Google Developer Groups on Campus chapter at SIES GST, Nerul, organizing hands-on AI & Python workshops, Solution Challenge bootcamps, developer speaker sessions, and coding sprints for engineering students.',
    footfall: 0,
    expectedFootfall: 0,
    deliverables:
      'Workshop Sponsorships, Tech Talks & Dev Tool Showcases, Hackathon Prizes, Swag & Merchandise Partnerships, Campus Stalls',
    sponsorshipTiers: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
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
    logoUrl: '/logos/ieee-siesgst.svg',
    eventName: 'Techopedia & Epsilon Technical Symposiums',
    eventTitle: 'Techopedia & Epsilon Technical Symposiums',
    description:
      'Active IEEE Student Branch at SIES GST (encompassing Computer Society, MTT-S, and Women in Engineering chapters), hosting flagship technical fests and symposiums including Techopedia, Epsilon, Cognition sessions, and AI/IoT/robotics workshops.',
    footfall: 0,
    expectedFootfall: 0,
    deliverables:
      'Title & Co-Sponsorships for Techopedia/Epsilon, Technical Workshops, Hardware & Kit Partnerships, Campus Stalls, Competition Prizes',
    sponsorshipTiers: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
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
    logoUrl: '/logos/ecell-siesgst.svg',
    eventName: 'PitchCraft & Campus Entrepreneurship Drives',
    eventTitle: 'PitchCraft & Campus Entrepreneurship Drives',
    description:
      'Entrepreneurship Cell at SIES Graduate School of Technology, Nerul, fostering student startups and innovation through PitchCraft startup pitching competitions, founder fireside chats, business-plan challenges, and campus entrepreneurship drives.',
    footfall: 0,
    expectedFootfall: 0,
    deliverables:
      'Startup Pitch Event Sponsorships, Founder Fireside & Panel Sessions, Brand Activations & Pop-Up Stalls, Student Ambassador Campaigns',
    sponsorshipTiers: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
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
