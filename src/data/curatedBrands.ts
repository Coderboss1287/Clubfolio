import type { CollegeCity } from './colleges'
import type { BrandCategory, BrandContributionType } from '../types/marketplace'

/**
 * Public-safe curated brand partner record.
 * Privacy invariant: NEVER store contact emails, phone numbers, WhatsApp links,
 * website URLs, social handles, or internal notes here.
 */
export interface CuratedBrandOffer {
  id: string
  brandName: string
  founder?: string
  location?: string
  logoUrl?: string
  solidLogoBg?: boolean
  category: BrandCategory
  contributionType:
    | BrandContributionType
    | 'Cash & Workshops'
    | 'Stall / Product Sampling'
    | 'Bulk Discount'
  targetCities: Array<'All Cities' | CollegeCity>
  areaLabel?: string
  contributionSummary: string
  deliverablesExpected: string
}

export const CURATED_BRAND_PARTNERS: readonly CuratedBrandOffer[] = [
  {
    id: 'brand-dominos-nerul',
    brandName: "Domino's Pizza",
    location: 'Nerul, Navi Mumbai',
    logoUrl: '/logos/dominos-nerul-logo.webp',
    category: 'Food & Beverage',
    contributionType: 'Stall',
    targetCities: ['Navi Mumbai'],
    contributionSummary:
      'Campus Pizza Pop-Up / Stall and student event food collaboration options from the Nerul outlet (subject to approved format and fest setup requirements)',
    deliverablesExpected:
      'Dedicated high-footfall stall space at college fest/event, required power/setup access, and student outreach visibility',
  },
  {
    id: 'brand-wow-momo',
    brandName: 'Wow! Momo',
    location: 'Belapur, Navi Mumbai',
    logoUrl: '/logos/wow-momo-logo.webp',
    category: 'Food & Beverage',
    contributionType: 'Stall',
    targetCities: ['Navi Mumbai'],
    contributionSummary:
      'Campus Food Stall / QSR Pop-Up featuring Wow! Momo offerings for college fests and student events (subject to approved format and campus requirements)',
    deliverablesExpected:
      'Dedicated high-footfall stall space at college fest/event, required power/setup access, and student outreach visibility',
  },
  {
    id: 'brand-wow-china',
    brandName: 'WOW! China',
    location: 'Belapur, Navi Mumbai',
    logoUrl: '/logos/wow-china-logo.webp',
    category: 'Food & Beverage',
    contributionType: 'Stall',
    targetCities: ['Navi Mumbai'],
    contributionSummary:
      'Campus Food Stall / QSR Pop-Up featuring WOW! China Desi-Chinese offerings for college fests and student events (subject to approved format and campus setup requirements)',
    deliverablesExpected:
      'Dedicated high-footfall stall space at college fest/event, required power/setup access, and student outreach visibility',
  },
  {
    id: 'brand-astra',
    brandName: 'Astra',
    logoUrl: '/logos/astra-logo.svg',
    category: 'Apparel & Lifestyle',
    contributionType: 'Cash & Workshops',
    targetCities: ['All Cities', 'Mumbai', 'Navi Mumbai'],
    contributionSummary:
      "Cash Sponsorship, Women's Safety & Self-Defense Workshops, and Smart Safety Pendant Showcases",
    deliverablesExpected:
      'Dedicated campus fest workshop slot, student community outreach, and event visibility',
  },
  {
    id: 'brand-advent-outdoor',
    brandName: 'Advent Outdoor',
    logoUrl: '/logos/advent-outdoor-logo.webp',
    category: 'Consumer Goods',
    contributionType: 'Stall',
    targetCities: [],
    contributionSummary:
      'Instant barbeque grilling experiences and product partnerships (Go Grill kits, Sizzle Box, and instant charcoal collaborations) for college fests and outdoor student events (subject to approved format and campus safety guidelines)',
    deliverablesExpected:
      'Dedicated outdoor/open-air fest space compliant with campus safety norms, official BBQ/event partner branding visibility, and student audience outreach',
  },
  {
    id: 'brand-curioventors',
    brandName: 'CurioVentors',
    logoUrl: '/brands/curioventors.svg',
    category: 'EdTech & Learning',
    contributionType: 'Workshops',
    targetCities: ['Navi Mumbai', 'Mumbai'],
    contributionSummary:
      'Hands-on STEM & Robotics Workshops, DIY Electronics Kits (Arduino, Sensors & Robotics), and Practical Innovation Sessions',
    deliverablesExpected:
      'Campus workshop venue, student participant registrations, event visibility, and social media shoutouts',
  },
  {
    id: 'brand-oatbuddy',
    brandName: 'OatBuddy',
    logoUrl: '/logos/oatbuddy-logo.webp',
    category: 'Food & Beverage',
    contributionType: 'Bulk Discount',
    targetCities: [],
    contributionSummary:
      'Healthy, convenient high-protein oat mixes and oat ladoos tailored for busy college students and faculty looking for quick breakfast alternatives or an energy boost between classes. Offering a 10% discount on bulk orders (MOQ: 100 units).',
    deliverablesExpected:
      'Bulk order coordination (MOQ: 100 units); specific event or promotional deliverables can be finalized directly with the brand.',
  },
  {
    id: 'brand-mr-popmomo',
    brandName: 'Mr. PopMomo',
    logoUrl: '/logos/mr-popmomo-logo.webp',
    category: 'Food & Beverage',
    contributionType: 'Stall',
    targetCities: ['Navi Mumbai'],
    areaLabel: 'Kharghar, Navi Mumbai',
    contributionSummary:
      'Campus Food Stall / Pop-Up featuring Popcorn-Style Momos — Steamed, Fried, and Kurkure varieties (Veg, Paneer, Cheese Corn & Chicken Kurkure)',
    deliverablesExpected:
      'Dedicated high-footfall stall space at college fest/event, power point if required, and student outreach visibility',
  },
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
    id: 'brand-icy-popps',
    brandName: 'Icy Popps',
    logoUrl: '/logos/icy-popps.webp',
    solidLogoBg: true,
    category: 'Food & Beverage',
    contributionType: 'Stall / Product Sampling',
    targetCities: [],
    contributionSummary:
      'Branded Icy Popps freezer kiosk/stall setup and product sampling for college fests & campus events.',
    deliverablesExpected:
      'Stall space, power access, footfall visibility, and event social media coverage.',
  },
]
