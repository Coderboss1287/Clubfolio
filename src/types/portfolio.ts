export interface SponsorshipTier {
  tierName: string
  amountInr: number
  deliverables: string
}

export interface ClubPortfolioInput {
  collegeSlug: string
  committeeSlug?: string
  clubSlug?: string
  clubName: string
  domainTag?: string
  ownerEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
}

/**
 * Sanitized public metadata returned by GET /api/portfolios.
 * Never exposes head contact details, owner emails, or internal portfolio data.
 */
export interface ClubPortfolio {
  id: string
  collegeSlug: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  createdAt: string
  updatedAt: string
}

/**
 * Full editable club & head record returned only after verified Club Head Google-email check.
 */
export interface ClubPortfolioPrivate extends ClubPortfolio {
  ownerEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
}

export interface ClubPortfolioUpdateInput {
  id: string
  collegeSlug: string
  clubName: string
  domainTag?: string
  sessionEmail: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
}
