import type { CollegeCity } from './colleges'
import type { BrandCategory, BrandContributionType } from '../types/marketplace'

/**
 * Public-safe curated brand partner record.
 * Privacy invariant: NEVER store contact emails, phone numbers, WhatsApp links,
 * social handles, or internal notes here.
 */
export interface CuratedBrandOffer {
  id: string
  brandName: string
  logoUrl: string
  category: BrandCategory
  contributionType: BrandContributionType
  targetCities: CollegeCity[]
  areaLabel: string
  contributionSummary: string
  deliverablesExpected: string
}

export const CURATED_BRAND_PARTNERS: readonly CuratedBrandOffer[] = [
  {
    id: 'brand-sip-eat-up',
    brandName: 'SIP EAT UP',
    logoUrl: '/brands/sip-eat-up.svg',
    category: 'Food & Beverage',
    contributionType: 'Stall',
    targetCities: ['Navi Mumbai'],
    areaLabel: 'Ghansoli, Navi Mumbai',
    contributionSummary:
      'Campus Food Stall / Pop-Up, Shakes, Burgers, Fried Chicken & Event Vouchers',
    deliverablesExpected:
      'Dedicated high-footfall stall space at college fest/event and student outreach visibility',
  },
]
