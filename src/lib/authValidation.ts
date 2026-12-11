export const PERSONAL_EMAIL_DOMAINS = new Set<string>([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
  'zoho.com',
  'zohomail.in',
  'gmx.com',
  'yandex.com',
  'mail.com',
])

export function extractEmailDomain(email: string): string {
  const trimmed = email.trim().toLowerCase()
  const atIdx = trimmed.lastIndexOf('@')
  if (atIdx <= 0 || atIdx === trimmed.length - 1) return ''
  return trimmed.slice(atIdx + 1)
}

export function isBasicEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
}

export function isPersonalEmailDomain(domain: string): boolean {
  return PERSONAL_EMAIL_DOMAINS.has(domain.trim().toLowerCase())
}

export function inferCompanyName(domain: string): string {
  const clean = domain.trim().toLowerCase()
  if (!clean) return ''
  const firstSegment = clean.split('.')[0] ?? clean
  return firstSegment
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

/**
 * Checks whether an email domain matches any allowed domain for a college,
 * supporting exact matches and official subdomains.
 */
export function matchCollegeEmailDomain(
  emailDomain: string,
  allowedDomains: string | readonly string[],
): boolean {
  const normalizedEmail = emailDomain.trim().toLowerCase()
  if (!normalizedEmail) return false
  if (isPersonalEmailDomain(normalizedEmail)) return false

  const candidates = Array.isArray(allowedDomains)
    ? allowedDomains
    : [allowedDomains]

  return candidates.some((candidate) => {
    const clean = candidate.trim().toLowerCase()
    if (!clean) return false
    return (
      normalizedEmail === clean || normalizedEmail.endsWith(`.${clean}`)
    )
  })
}
