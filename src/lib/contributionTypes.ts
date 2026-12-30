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
  'workshop/internship': 'Workshop / Internship',
  'seminar / webinar': 'Seminar / Webinar',
  'seminar/webinar': 'Seminar / Webinar',
  'cash sponsorships': 'Cash Sponsorships',
  'cash + goodies': 'Cash + Goodies',
  'stall / food truck': 'Stall / Food Truck',
  'stall/food truck': 'Stall / Food Truck',
  'goodies / merch / vouchers': 'Goodies / Merch / Vouchers',
  'goodies/merch/vouchers': 'Goodies / Merch / Vouchers',
  // Recognized legacy aliases (matched as full strings BEFORE splitting on '&')
  workshop: 'Workshop / Internship',
  workshops: 'Workshop / Internship',
  'workshops & internships': 'Workshop / Internship',
  seminar: 'Seminar / Webinar',
  seminars: 'Seminar / Webinar',
  webinar: 'Seminar / Webinar',
  webinars: 'Seminar / Webinar',
  'cash sponsorship': 'Cash Sponsorships',
  'cash + goodies hybrid': 'Cash + Goodies',
  stall: 'Stall / Food Truck',
  'food truck': 'Stall / Food Truck',
  'stall / product sampling': 'Stall / Food Truck',
  'goodies, vouchers & merch': 'Goodies / Merch / Vouchers',
}

export interface ParsedContributionTypes {
  canonical: BrandContributionType[]
  unknown: string[]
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
 * Parses single or '&'-joined contribution type strings (or string arrays).
 * Checks each full string against legacy aliases BEFORE splitting on '&' so
 * entries like "Workshops & Internships" and "Goodies, Vouchers & Merch" never
 * break apart. Deduplicates and sorts canonical types in order 1..6 while
 * preserving unrecognized tokens (e.g. "Bulk Discount") in `unknown`.
 */
export function parseContributionTypes(
  raw: string | readonly string[] | null | undefined,
): ParsedContributionTypes {
  if (raw === null || raw === undefined) {
    return { canonical: [], unknown: [] }
  }

  const canonicalSet = new Set<BrandContributionType>()
  const unknown: string[] = []
  const unknownSeen = new Set<string>()

  const pushUnknown = (value: string) => {
    const clean = value.trim().replace(/\s+/g, ' ')
    if (!clean) return
    const key = clean.toLowerCase()
    if (unknownSeen.has(key)) return
    unknownSeen.add(key)
    unknown.push(clean)
  }

  const processEntry = (entry: string) => {
    const trimmed = entry.trim().replace(/\s+/g, ' ')
    if (!trimmed) return

    // Critical legacy guard: check the entire string before splitting on '&'
    const wholeMatch = mapLegacyContributionType(trimmed)
    if (wholeMatch) {
      canonicalSet.add(wholeMatch)
      return
    }

    const parts = trimmed.split('&')
    for (const part of parts) {
      const partTrimmed = part.trim().replace(/\s+/g, ' ')
      if (!partTrimmed) continue
      const mapped = mapLegacyContributionType(partTrimmed)
      if (mapped) {
        canonicalSet.add(mapped)
      } else {
        pushUnknown(partTrimmed)
      }
    }
  }

  if (typeof raw === 'string') {
    processEntry(raw)
  } else {
    for (const item of raw) {
      if (typeof item === 'string') {
        processEntry(item)
      }
    }
  }

  const canonical = Array.from(canonicalSet).sort(
    (a, b) =>
      (CONTRIBUTION_TYPE_ORDER.get(a) ?? CONTRIBUTION_TYPES.length) -
      (CONTRIBUTION_TYPE_ORDER.get(b) ?? CONTRIBUTION_TYPES.length),
  )

  return { canonical, unknown }
}

/**
 * Formats canonical (and optional preserved unknown) contribution types joined
 * with ' & ' in canonical 1..6 order.
 */
export function formatContributionTypes(
  types: string | readonly string[] | null | undefined,
): string {
  const { canonical, unknown } = parseContributionTypes(types)
  return [...canonical, ...unknown].join(' & ')
}

/**
 * Normalizes canonical or recognized legacy single/multi-value strings while
 * keeping unknown legacy tokens intact (never silently drops e.g. "Bulk Discount").
 */
export function normalizeContributionType(raw: string): string {
  return formatContributionTypes(raw)
}

/**
 * Primary sort index (0..5) for the lowest canonical type, or 6 if unmapped-only.
 */
export function getContributionTypeOrder(raw: string): number {
  const { canonical } = parseContributionTypes(raw)
  if (canonical.length === 0) return CONTRIBUTION_TYPES.length
  return CONTRIBUTION_TYPE_ORDER.get(canonical[0]) ?? CONTRIBUTION_TYPES.length
}

/**
 * Compares two contribution type strings by their canonical index arrays
 * lexicographically. Cards with only unmapped legacy values sort last.
 */
export function compareContributionTypes(a: string, b: string): number {
  const aIndices = parseContributionTypes(a).canonical.map(
    (item) => CONTRIBUTION_TYPE_ORDER.get(item) ?? CONTRIBUTION_TYPES.length,
  )
  const bIndices = parseContributionTypes(b).canonical.map(
    (item) => CONTRIBUTION_TYPE_ORDER.get(item) ?? CONTRIBUTION_TYPES.length,
  )

  if (aIndices.length === 0 && bIndices.length === 0) return 0
  if (aIndices.length === 0) return 1
  if (bIndices.length === 0) return -1

  const minLen = Math.min(aIndices.length, bIndices.length)
  for (let i = 0; i < minLen; i += 1) {
    if (aIndices[i] !== bIndices[i]) {
      return aIndices[i] - bIndices[i]
    }
  }
  return aIndices.length - bIndices.length
}
