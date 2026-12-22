export interface SponsorshipTier {
  tierName: string
  amountInr: number
  deliverables: string
}

export interface ClubPortfolioInput {
  collegeId?: string
  collegeSlug: string
  collegeName: string
  city: string
  stream: string
  committeeSlug?: string
  clubSlug?: string
  clubName: string
  domainTag?: string
  ownerEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventName?: string
  description?: string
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
 * Sanitized public metadata returned by GET /api/club-portfolios & GET /api/portfolios.
 * Allowlist ONLY basic card identity fields, the latest event/fest name,
 * and its sanitized event description.
 * Never exposes sponsorship tiers, prices, deliverables, footfall counts,
 * audiences, schedules, brochures, or contact details.
 */
export interface ClubPortfolio {
  id: string
  collegeId?: string
  collegeSlug: string
  collegeName: string
  city: string
  stream: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  logoUrl?: string
  eventName: string
  eventDescription?: string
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
  description?: string
  footfall: number
  expectedFootfall: number
  targetAudience: string
  deliverables?: string
  sponsorshipTiers: SponsorshipTier[]
  pastSponsors?: string
  pastTrackRecord?: string
  brochureUrl?: string
  deckUrl?: string
  createdAt: string
  updatedAt: string
}

export interface ClubPortfolioUpdateInput {
  id: string
  collegeId?: string
  collegeSlug: string
  collegeName: string
  city: string
  stream: string
  clubName: string
  domainTag?: string
  sessionEmail: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventName?: string
  description?: string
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
