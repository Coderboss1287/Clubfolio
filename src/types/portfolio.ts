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
  leadName: string
  contactEmail: string
  contactPhone: string
  passcode?: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
}

export interface ClubPortfolio extends Omit<ClubPortfolioInput, 'passcode'> {
  id: string
  clubSlug: string
  committeeSlug: string
  hasPasscode?: boolean
  createdAt: string
  updatedAt: string
}

export interface ClubPortfolioUpdateInput {
  id: string
  collegeSlug: string
  clubName: string
  domainTag?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  currentPasscode: string
  newPasscode?: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: SponsorshipTier[]
  pastTrackRecord?: string
  deckUrl?: string
}
