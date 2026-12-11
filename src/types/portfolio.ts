export interface SponsorshipTier {
  tierName: string
  amountInr: number
  deliverables: string
}

export interface ClubPortfolioInput {
  collegeSlug: string
  committeeSlug: string
  clubName: string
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

export interface ClubPortfolio extends ClubPortfolioInput {
  id: string
  createdAt: string
  updatedAt: string
}
