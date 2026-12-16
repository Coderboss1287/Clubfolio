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
  logoUrl?: string
  websiteUrl?: string
  instagramUrl?: string
  category: BrandCategory
  contributionType:
    | BrandContributionType
    | 'Cash & Workshops'
    | 'Stall & Merchandise'
  targetCities: Array<'All Cities' | CollegeCity>
  areaLabel?: string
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
  {
    id: 'brand-town-of-momos',
    brandName: 'TOWN OF MOMOS',
    logoUrl: '/brands/town-of-momos.svg',
    category: 'Food & Beverage',
    contributionType: 'Food Truck',
    targetCities: ['Navi Mumbai'],
    contributionSummary:
      'Campus Food Truck Pop-Up, Steamed & Fried Momos, Corndogs, Loaded Fries & Beverages',
    deliverablesExpected:
      'Dedicated campus fest food-truck parking spot, power hookup, and student social shoutouts',
  },
  {
    id: 'brand-curioventors',
    brandName: 'CurioVentors',
    logoUrl: '/brands/curioventors.svg',
    websiteUrl: 'https://curioventors.netlify.app',
    category: 'EdTech & Learning',
    contributionType: 'Workshops & Internships',
    targetCities: ['Navi Mumbai', 'Mumbai'],
    contributionSummary:
      'Hands-on STEM & Robotics Workshops, DIY Electronics Kits (Arduino, Sensors & Robotics), and Practical Innovation Sessions',
    deliverablesExpected:
      'Campus workshop venue, student participant registrations, event visibility, and social media shoutouts',
  },
  {
    id: 'brand-astra',
    brandName: 'Astra',
    logoUrl: '/logos/astra-logo.svg',
    websiteUrl: 'https://weastra.in/waitlist',
    instagramUrl: 'https://instagram.com/weastra.in',
    category: 'Apparel & Lifestyle',
    contributionType: 'Cash & Workshops',
    targetCities: ['All Cities', 'Mumbai', 'Navi Mumbai'],
    contributionSummary:
      "Cash Sponsorship, Women's Safety & Self-Defense Workshops, and Smart Safety Pendant Showcases",
    deliverablesExpected:
      'Dedicated campus fest workshop slot, student community outreach, and event visibility',
  },
  {
    id: 'brand-trinity-fashion',
    brandName: 'TRINITY FASHION',
    logoUrl: '/logos/trinity-fashion-logo.svg',
    websiteUrl: 'https://www.trinityf.in',
    instagramUrl: 'https://instagram.com/trinityfashionn.in',
    category: 'Apparel & Lifestyle',
    contributionType: 'Stall & Merchandise',
    targetCities: ['All Cities', 'Mumbai', 'Navi Mumbai'],
    contributionSummary:
      'Campus Pop-Up Apparel Stall and Event Merchandise / Giveaways (Streetwear T-Shirts, Hoodies, Sweatpants & Linen Collection)',
    deliverablesExpected:
      'Dedicated high-footfall fest stall space, campus event visibility, and student community outreach',
  },
]
