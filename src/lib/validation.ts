import { z } from 'zod'
import { toSafeExternalUrl } from './url'
import {
  AUDIENCE_RANGES,
  BRAND_INDUSTRIES,
  CLUB_CATEGORIES,
  COLLABORATION_INTERESTS,
} from '../data/categories'

const URL_OR_DOMAIN_REGEX =
  /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/i

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[\s\-().]/g, '')
  if (digits.startsWith('+91')) return digits.slice(3)
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1)
  return digits
}

export function isValidIndianPhone(raw: string): boolean {
  const cleaned = normalizeIndianPhone(raw)
  return /^[6-9]\d{9}$/.test(cleaned)
}

export function normalizeUrl(raw: string): string {
  return toSafeExternalUrl(raw) ?? ''
}

export const associateClubSchema = z.object({
  collegeName: z
    .string()
    .trim()
    .min(2, 'Please enter the full name of your college or university.'),
  clubName: z
    .string()
    .trim()
    .min(2, 'Please enter your club or organising committee name.'),
  clubCategory: z.enum(CLUB_CATEGORIES, {
    message: 'Please choose a category that best describes your club.',
  }),
  contactPerson: z
    .string()
    .trim()
    .min(2, 'Please enter the primary point of contact.'),
  officialEmail: z
    .string()
    .trim()
    .email('Please enter a valid college email address.'),
  phoneNumber: z
    .string()
    .trim()
    .refine(isValidIndianPhone, {
      message:
        'Please enter a valid 10-digit Indian mobile number (with or without +91).',
    }),
  socialOrWebsite: z
    .string()
    .trim()
    .max(500, 'Link must be 500 characters or fewer.')
    .refine((val) => URL_OR_DOMAIN_REGEX.test(val), {
      message: 'Please enter a valid domain or link.',
    }),
  approximateAudience: z.enum(AUDIENCE_RANGES, {
    message: 'Please select an approximate audience range for your events.',
  }),
})

export type AssociateClubFormValues = z.infer<typeof associateClubSchema>

export const brandNetworkSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, 'Please enter your company or brand name.'),
  industry: z.enum(BRAND_INDUSTRIES, {
    message: 'Please select the industry that fits your brand.',
  }),
  website: z
    .string()
    .trim()
    .max(500, 'Link must be 500 characters or fewer.')
    .refine((val) => URL_OR_DOMAIN_REGEX.test(val), {
      message: 'Please enter a valid company website.',
    }),
  contactPerson: z
    .string()
    .trim()
    .min(2, 'Please enter the name of the person we should write to.'),
  workEmail: z
    .string()
    .trim()
    .email('Please enter a valid work email address.'),
  phoneNumber: z
    .string()
    .trim()
    .refine(isValidIndianPhone, {
      message:
        'Please enter a valid 10-digit Indian phone number (with or without +91).',
    }),
  marketingObjective: z
    .string()
    .trim()
    .min(
      12,
      'Please share a short note on what you want to explore on campus (at least 12 characters).',
    ),
  preferredAudience: z
    .string()
    .trim()
    .min(
      3,
      'Please tell us which student groups or event types fit your brand.',
    ),
  collaborationInterests: z
    .array(z.enum(COLLABORATION_INTERESTS))
    .min(1, 'Please select at least one collaboration format of interest.'),
  approximateBudget: z.string().trim().optional(),
})

export type BrandNetworkFormValues = z.infer<typeof brandNetworkSchema>

export const sponsorshipTierSchema = z.object({
  tierName: z
    .string()
    .trim()
    .min(2, 'Enter a tier name.'),
  amountInr: z
    .number({ message: 'Enter a valid ₹ sponsorship amount.' })
    .min(1000, 'Amount should be at least ₹1,000.')
    .max(100000000, 'Enter a realistic ₹ sponsorship amount.'),
  deliverables: z
    .string()
    .trim()
    .min(6, 'Describe the deliverables included in this tier.'),
})

export const CLUB_DOMAIN_TAGS = [
  'Technical',
  'Cultural',
  'Sports',
  'Entrepreneurship',
  'Social',
  'Design & Media',
  'Robotics & Hardware',
  'Other',
] as const

export const clubPortfolioSchema = z.object({
  collegeName: z
    .string()
    .trim()
    .min(2, 'Enter your college or institute name.'),
  city: z.enum(['Mumbai', 'Navi Mumbai'], {
    message: 'Please select Mumbai or Navi Mumbai.',
  }),
  stream: z.enum(
    [
      'Engineering & Tech',
      'Management & Business',
      'Arts, Culture & Media',
      'Multidisciplinary',
      'Science & Commerce',
      'Medical & Pharmacy',
      'Law & Design',
    ],
    {
      message: 'Please select your college stream.',
    },
  ),
  clubName: z
    .string()
    .trim()
    .min(2, 'Enter your official club or committee name.'),
  domainTag: z.string().trim().min(1, 'Please select a club domain tag.'),
  leadName: z
    .string()
    .trim()
    .min(2, 'Enter the current club head full name.'),
  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid official contact email.'),
  contactPhone: z
    .string()
    .trim()
    .refine(isValidIndianPhone, {
      message: 'Enter a valid 10-digit Indian phone number (with or without +91).',
    }),
  eventTitle: z
    .string()
    .trim()
    .min(2, 'Enter the event or fest name.'),
  eventStartDate: z
    .string()
    .trim()
    .min(1, 'Select the event start month/date.'),
  eventEndDate: z
    .string()
    .trim()
    .min(1, 'Select the event end month/date.'),
  eventSchedule: z.string().trim().optional(),
  description: z
    .string()
    .trim()
    .max(2000, 'Event overview must be 2,000 characters or fewer.')
    .optional(),
  expectedFootfall: z
    .number({ message: 'Enter expected student footfall as a number.' })
    .int('Footfall must be a whole number.')
    .min(20, 'Footfall must be at least 20.')
    .max(500000, 'Enter a realistic student footfall figure.'),
  targetAudience: z
    .string()
    .trim()
    .min(3, 'Describe the target audience or departments.'),
  sponsorshipTiers: z
    .array(sponsorshipTierSchema)
    .min(1, 'Add at least one sponsorship tier with ₹ amount and deliverables.'),
  pastTrackRecord: z.string().trim().optional(),
  deckUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || URL_OR_DOMAIN_REGEX.test(val), {
      message: 'Enter a valid Google Drive, PDF, or deck URL.',
    }),
})

export type ClubPortfolioFormValues = z.infer<typeof clubPortfolioSchema>

export const clubPortfolioUpdateSchema = z.object({
  domainTag: z.string().trim().optional(),
  leadName: z
    .string()
    .trim()
    .min(2, 'Enter the club head full name.'),
  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid official contact email.'),
  contactPhone: z
    .string()
    .trim()
    .refine(isValidIndianPhone, {
      message: 'Enter a valid 10-digit Indian phone number (with or without +91).',
    }),
  eventTitle: z
    .string()
    .trim()
    .min(2, 'Enter the upcoming event title.'),
  eventSchedule: z
    .string()
    .trim()
    .min(2, 'Enter the event dates or month.'),
  expectedFootfall: z
    .number({ message: 'Enter expected student footfall as a number.' })
    .int('Footfall must be a whole number.')
    .min(20, 'Footfall must be at least 20.')
    .max(500000, 'Enter a realistic student footfall figure.'),
  targetAudience: z
    .string()
    .trim()
    .min(3, 'Describe the target audience or departments.'),
  sponsorshipTiers: z
    .array(sponsorshipTierSchema)
    .min(1, 'Add at least one sponsorship tier with ₹ amount and deliverables.'),
  pastTrackRecord: z.string().trim().optional(),
  deckUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || URL_OR_DOMAIN_REGEX.test(val), {
      message: 'Enter a valid Google Drive, PDF, or deck URL.',
    }),
})

export type ClubPortfolioUpdateFormValues = z.infer<
  typeof clubPortfolioUpdateSchema
>
