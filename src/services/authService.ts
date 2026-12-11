import { isPersonalEmailDomain } from '../lib/authValidation'
import { safeGetLocalJson, safeSetLocalJson } from '../lib/storage'

export interface DomainVerifyResult {
  valid: boolean
  hasMx: boolean
  mxRecords?: string[]
  error?: string
}

export interface SendOtpResult {
  sent: boolean
  demoOtp?: string
  otpToken?: string
  error?: string
}

export interface VerifyOtpResult {
  verified: boolean
  error?: string
}

export interface LoginResult {
  ok: boolean
  profile?: Record<string, string>
  error?: string
}

interface LocalAccountRecord {
  kind: 'brand' | 'club'
  email: string
  password: string
  profile: Record<string, string>
}

interface LocalOtpEntry {
  otp?: string
  otpToken?: string
  expiresAt: number
}

const LOCAL_ACCOUNTS_KEY = 'clubfolio:local_auth_accounts'
const LOCAL_OTP_PREFIX = 'clubfolio:local_otp:'

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export const authService = {
  async verifyDomain(domain: string): Promise<DomainVerifyResult> {
    const clean = domain.trim().toLowerCase()
    if (!clean || !clean.includes('.')) {
      return { valid: false, hasMx: false, error: 'Enter a valid email domain.' }
    }
    if (isPersonalEmailDomain(clean)) {
      return {
        valid: false,
        hasMx: false,
        error: 'Personal email providers are not permitted.',
      }
    }

    try {
      const res = await fetch('/api/auth/verify-domain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ domain: clean }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        return (await res.json()) as DomainVerifyResult
      }
    } catch {
      // Fallback to client-side DoH check
    }

    try {
      const dohRes = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(clean)}&type=MX`,
        { headers: { Accept: 'application/dns-json' } },
      )
      if (dohRes.ok) {
        const doh = (await dohRes.json()) as {
          Status?: number
          Answer?: Array<{ data?: string }>
        }
        const mxRecords =
          doh.Answer?.map((a) => a.data ?? '').filter(Boolean) ?? []
        if (doh.Status === 0 && mxRecords.length > 0) {
          return { valid: true, hasMx: true, mxRecords }
        }
        return {
          valid: false,
          hasMx: false,
          error: `No active mail servers (MX records) found for ${clean}.`,
        }
      }
    } catch {
      // Offline / DNS blocked
    }

    return {
      valid: true,
      hasMx: false,
    }
  },

  async sendOtp(payload: {
    kind: 'brand' | 'club'
    email: string
    name: string
    companyName?: string
    collegeName?: string
  }): Promise<SendOtpResult> {
    const email = normalizeEmail(payload.email)

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ...payload, email }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as SendOtpResult & { persisted?: boolean }
        if (data.sent) {
          if (data.otpToken) {
            try {
              window.sessionStorage.setItem(
                `${LOCAL_OTP_PREFIX}${payload.kind}:${email}`,
                JSON.stringify({
                  otp: data.demoOtp,
                  otpToken: data.otpToken,
                  expiresAt: Date.now() + 10 * 60 * 1000,
                } satisfies LocalOtpEntry),
              )
            } catch {
              // Ignore storage error
            }
          }
          return data
        }
        if (data.error) {
          return { sent: false, error: data.error }
        }
      }
    } catch {
      // Fallback to local test OTP
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000))
    const entry: LocalOtpEntry = {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    }
    try {
      window.sessionStorage.setItem(
        `${LOCAL_OTP_PREFIX}${payload.kind}:${email}`,
        JSON.stringify(entry),
      )
    } catch {
      // Ignore storage error
    }

    return { sent: true, demoOtp: otp }
  },

  async verifyOtp(payload: {
    kind: 'brand' | 'club'
    email: string
    otp: string
    password: string
    profile: Record<string, string>
  }): Promise<VerifyOtpResult> {
    const email = normalizeEmail(payload.email)
    const enteredOtp = payload.otp.replace(/\D/g, '').slice(0, 6)

    let storedToken: string | undefined
    let localEntry: LocalOtpEntry | null = null
    try {
      const raw = window.sessionStorage.getItem(
        `${LOCAL_OTP_PREFIX}${payload.kind}:${email}`,
      )
      if (raw) {
        localEntry = JSON.parse(raw) as LocalOtpEntry
        storedToken = localEntry.otpToken
      }
    } catch {
      // Ignore storage read error
    }

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          email,
          otp: enteredOtp,
          code: enteredOtp,
          otpToken: storedToken,
        }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as VerifyOtpResult & {
          persisted?: boolean
          tokenVerified?: boolean
        }
        if (data.persisted || data.tokenVerified !== undefined) {
          if (data.verified) {
            try {
              window.sessionStorage.removeItem(
                `${LOCAL_OTP_PREFIX}${payload.kind}:${email}`,
              )
            } catch {
              // Ignore storage error
            }
            saveLocalAccount(payload.kind, email, payload.password, payload.profile)
          }
          return data
        }
      }
    } catch {
      // Fallback to local OTP verification
    }

    try {
      if (!localEntry || !localEntry.otp) {
        return {
          verified: false,
          error: 'OTP expired or not sent. Request a fresh 6-digit code.',
        }
      }
      if (Date.now() > localEntry.expiresAt) {
        return {
          verified: false,
          error: 'This OTP has expired. Request a fresh 6-digit code.',
        }
      }
      if (localEntry.otp !== enteredOtp) {
        return {
          verified: false,
          error: 'Incorrect 6-digit OTP code. Please check and retry.',
        }
      }

      window.sessionStorage.removeItem(`${LOCAL_OTP_PREFIX}${payload.kind}:${email}`)
      saveLocalAccount(payload.kind, email, payload.password, payload.profile)
      return { verified: true }
    } catch {
      return { verified: false, error: 'Unable to verify OTP locally.' }
    }
  },

  async loginWithPassword(payload: {
    kind: 'brand' | 'club'
    email: string
    password: string
  }): Promise<LoginResult> {
    const email = normalizeEmail(payload.email)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ...payload, email }),
      })
      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as LoginResult & { persisted?: boolean }
        if (data.persisted) {
          return data
        }
      }
    } catch {
      // Fallback to local accounts
    }

    const accounts = safeGetLocalJson<LocalAccountRecord[]>(LOCAL_ACCOUNTS_KEY, [])
    const matched = accounts.find(
      (a) => a.kind === payload.kind && a.email === email,
    )
    if (!matched) {
      return {
        ok: false,
        error: 'No verified account found for this email. Please verify your email first.',
      }
    }
    if (matched.password !== payload.password) {
      return {
        ok: false,
        error: 'Incorrect password. Please try again.',
      }
    }
    return { ok: true, profile: matched.profile }
  },
}

function saveLocalAccount(
  kind: 'brand' | 'club',
  email: string,
  password: string,
  profile: Record<string, string>,
) {
  const accounts = safeGetLocalJson<LocalAccountRecord[]>(LOCAL_ACCOUNTS_KEY, [])
  const next: LocalAccountRecord[] = [
    { kind, email, password, profile },
    ...accounts.filter((a) => !(a.kind === kind && a.email === email)),
  ]
  safeSetLocalJson(LOCAL_ACCOUNTS_KEY, next)
}
