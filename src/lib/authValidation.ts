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

function stripInstitutionalSuffix(domain: string): string {
  return domain
    .toLowerCase()
    .replace(/\.(edu\.in|ac\.in|co\.in|org\.in|ac\.uk|edu|ac|org|com|in)$/i, '')
}

/**
 * Checks whether an email domain belongs to a college's official domain,
 * supporting subdomains (e.g. mail.iitb.ac.in) and institutional TLD variants
 * (e.g. siesgst.ac.in vs siesgst.edu.in).
 */
export function matchCollegeEmailDomain(
  emailDomain: string,
  collegeDomain: string,
): boolean {
  const normalizedEmail = emailDomain.trim().toLowerCase()
  const normalizedCollege = collegeDomain.trim().toLowerCase()
  if (!normalizedEmail || !normalizedCollege) return false
  if (isPersonalEmailDomain(normalizedEmail)) return false

  if (
    normalizedEmail === normalizedCollege ||
    normalizedEmail.endsWith(`.${normalizedCollege}`)
  ) {
    return true
  }

  const emailStem = stripInstitutionalSuffix(normalizedEmail)
  const collegeStem = stripInstitutionalSuffix(normalizedCollege)
  if (!emailStem || !collegeStem) return false

  const isAcademicTld = /\.(edu|ac)(\.[a-z]{2})?$/i.test(normalizedEmail)
  return (
    isAcademicTld &&
    (emailStem === collegeStem || emailStem.endsWith(`.${collegeStem}`))
  )
}
