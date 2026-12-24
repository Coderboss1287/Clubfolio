export const BRAND_CATEGORIES = [
  'Food & Beverage',
  'EdTech & Learning',
  'Fintech & Payments',
  'Apparel & Lifestyle',
  'Tech & DevTools',
  'Consumer Goods',
  'Media & Entertainment',
  'Other',
] as const

export type BrandCategory = (typeof BRAND_CATEGORIES)[number]

export const CONTRIBUTION_TYPES = [
  'Cash Sponsorship',
  'Goodies, Vouchers & Merch',
  'Cash + Goodies Hybrid',
  'Workshops',
  'Workshops & Internships',
  'Stall',
  'Food Truck',
] as const

export type BrandContributionType = (typeof CONTRIBUTION_TYPES)[number]

export const BUDGET_RANGES = [
  'Under ₹10,000',
  '₹10,000 – ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000+',
  'In-Kind / Vouchers Only',
] as const

export const TARGET_CITY_OPTIONS = [
  'All Cities',
  'Mumbai',
  'Navi Mumbai',
] as const

export interface BrandOfferPublic {
  id: string
  brandName: string
  founder?: string
  location?: string
  category: string
  contributionType: BrandContributionType | string
  budgetRange?: string
  targetCities: string[]
  contributionDetails: string
  deliverables: string
  contributionSummary?: string
  deliverablesExpected?: string
  createdAt?: number
  updatedAt: number
  logoUrl?: string
  solidLogoBg?: boolean
  websiteUrl?: string
  instagramUrl?: string
  contactPhone?: string
  contactEmail?: string
  areaLabel?: string
  isCurated?: boolean
}

export interface BrandOfferInput {
  ownerEmail: string
  brandName: string
  founder?: string | null
  logoUrl?: string
  websiteUrl?: string | null
  instagramUrl?: string | null
  contactPhone: string
  contactEmail: string
  category: string
  contributionType: BrandContributionType | string
  budgetRange: string
  targetCities: string[]
  contributionDetails: string
  deliverables: string
  eligibilityConfirmed?: boolean
  policyVersion?: string
}

export interface ClubPitchInput {
  brandOfferId: string
  brandName: string
  clubId: string
  clubName: string
  collegeName: string
  clubEmail: string
  message: string
  eligibilityConfirmed?: boolean
}

export interface ClubPitchRecord extends ClubPitchInput {
  id: string
  createdAt: number
}
