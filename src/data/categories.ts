export const DIRECTORY_CATEGORIES = [
  'All',
  'Technology',
  'Food & Beverage',
  'Lifestyle',
  'Education',
  'Fitness',
] as const

export type DirectoryCategory = (typeof DIRECTORY_CATEGORIES)[number]
export type BrandCategory = Exclude<DirectoryCategory, 'All'>

export const CLUB_CATEGORIES = [
  'Technical',
  'Cultural',
  'Entrepreneurship',
  'Sports',
  'Literary',
  'Social/NSS',
  'Other',
] as const

export type ClubCategory = (typeof CLUB_CATEGORIES)[number]

export const AUDIENCE_RANGES = [
  'Under 100',
  '100 to 300',
  '300 to 1,000',
  '1,000+',
] as const

export type AudienceRange = (typeof AUDIENCE_RANGES)[number]

export const BRAND_INDUSTRIES = [
  'Technology & SaaS',
  'Consumer Electronics',
  'Food & Beverage',
  'Fashion & Lifestyle',
  'Education & Learning',
  'Health & Fitness',
  'Fintech & Payments',
  'Media & Publishing',
  'Other',
] as const

export type BrandIndustry = (typeof BRAND_INDUSTRIES)[number]

export const COLLABORATION_INTERESTS = [
  'Sampling',
  'Workshops',
  'Sponsorship',
  'Hackathons',
  'Festivals',
  'Other',
] as const

export type CollaborationInterest = (typeof COLLABORATION_INTERESTS)[number]
