export interface SponsorshipTier {
  tierName: string
  amountInr: number
  deliverables: string
}

export interface ClubPortfolioInput {
  collegeId?: string
  collegeSlug: string
  collegeName?: string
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
  eventStartDate?: string
  eventEndDate?: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
  eligibilityConfirmed?: boolean
  policyVersion?: string
}

/**
 * Sanitized public metadata returned by GET /api/portfolios.
 * Never exposes head contact details, owner emails, or internal portfolio data.
 */
export interface ClubPortfolio {
  id: string
  collegeId?: string
  collegeSlug: string
  collegeName?: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  createdAt: string
  updatedAt: string
}

/**
 * Full editable club & head record returned only for the verified owner via GET /api/portfolios/mine.
 */
export interface ClubPortfolioPrivate extends ClubPortfolio {
  ownerEmail?: string
  headName?: string
  headEmail?: string
  headPhone?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventDates?: string
  eventSchedule: string
  eventStartDate?: string
  eventEndDate?: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastSponsors?: string
  pastTrackRecord?: string
  brochureUrl?: string
  deckUrl?: string
}

export interface ClubPortfolioUpdateInput {
  id: string
  collegeId?: string
  collegeSlug: string
  collegeName?: string
  clubName: string
  domainTag?: string
  sessionEmail: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  eventStartDate?: string
  eventEndDate?: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
  eligibilityConfirmed?: boolean
  policyVersion?: string
}
