export const CONTRIBUTION_TYPES = [
  'Workshop / Internship',
  'Seminar / Webinar',
  'Cash Sponsorships',
  'Cash + Goodies',
  'Stall / Food Truck',
  'Goodies / Merch / Vouchers',
] as const

export type BrandContributionType = (typeof CONTRIBUTION_TYPES)[number]

const CONTRIBUTION_TYPE_ORDER = new Map<string, number>(
  CONTRIBUTION_TYPES.map((value, index) => [value, index]),
)

const LEGACY_CONTRIBUTION_TYPE_MAP: Readonly<Record<string, BrandContributionType>> = {
  // Canonical self-mappings (case-insensitive)
  'workshop / internship': 'Workshop / Internship',
  'seminar / webinar': 'Seminar / Webinar',
  'cash sponsorships': 'Cash Sponsorships',
  'cash + goodies': 'Cash + Goodies',
  'stall / food truck': 'Stall / Food Truck',
  'goodies / merch / vouchers': 'Goodies / Merch / Vouchers',
  // Recognized legacy aliases
  workshops: 'Workshop / Internship',
  'workshops & internships': 'Workshop / Internship',
  'cash sponsorship': 'Cash Sponsorships',
  'cash + goodies hybrid': 'Cash + Goodies',
  stall: 'Stall / Food Truck',
  'food truck': 'Stall / Food Truck',
  'stall / product sampling': 'Stall / Food Truck',
  'goodies, vouchers & merch': 'Goodies / Merch / Vouchers',
}

export function isCanonicalContributionType(
  value: string,
): value is BrandContributionType {
  return CONTRIBUTION_TYPE_ORDER.has(value)
}

export function mapLegacyContributionType(
  raw: string,
): BrandContributionType | null {
  const key = raw.trim().replace(/\s+/g, ' ').toLowerCase()
  if (!key) return null
  return LEGACY_CONTRIBUTION_TYPE_MAP[key] ?? null
}

/**
 * Returns the canonical contribution type for canonical or recognized legacy values.
 * Preserves unknown legacy strings (e.g. "Bulk Discount", "Cash & Workshops") intact
 * so existing DB rows never disappear or crash validation on read.
 */
export function normalizeContributionType(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return mapLegacyContributionType(trimmed) ?? trimmed
}

/**
 * Sort rank in canonical 1..6 order (0..5); unmapped legacy values sort last (6).
 */
export function getContributionTypeOrder(raw: string): number {
  const normalized = normalizeContributionType(raw)
  return CONTRIBUTION_TYPE_ORDER.get(normalized) ?? CONTRIBUTION_TYPES.length
}
