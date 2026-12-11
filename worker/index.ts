interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  all<T = unknown>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}

interface D1Database {
  prepare(query: string): D1PreparedStatement
  exec(query: string): Promise<unknown>
}

interface KVNamespace {
  get(key: string, type: 'json'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>
}

export interface Env {
  ASSETS: AssetsFetcher
  DB?: D1Database
  PORTFOLIOS_KV?: KVNamespace
  RESEND_API_KEY?: string
  FROM_EMAIL?: string
}

const WORKER_PERSONAL_DOMAINS = new Set<string>([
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

interface PortfolioRow {
  id: string
  college_slug: string
  committee_slug: string
  club_slug?: string | null
  club_name: string
  normalized_club_name?: string | null
  domain_tag?: string | null
  lead_name: string
  contact_email: string
  contact_phone: string
  passcode?: string | null
  event_title: string
  event_schedule: string
  expected_footfall: number
  target_audience: string
  sponsorship_tiers_json: string
  past_track_record: string | null
  deck_url: string | null
  created_at: string
  updated_at: string
}

interface PortfolioStored {
  id: string
  collegeSlug: string
  committeeSlug: string
  clubSlug: string
  clubName: string
  domainTag?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  passcode?: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: Array<{
    tierName: string
    amountInr: number
    deliverables: string
  }>
  pastTrackRecord?: string
  deckUrl?: string
  createdAt: string
  updatedAt: string
}

interface PortfolioPublic {
  id: string
  collegeSlug: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  hasPasscode: boolean
  createdAt: string
  updatedAt: string
}

type PortfolioUnlocked = Omit<PortfolioStored, 'passcode'> & {
  hasPasscode: boolean
}

interface UpdatePortfolioRequest {
  id: string
  collegeSlug: string
  clubName: string
  domainTag?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  currentPasscode: string
  newPasscode?: string
  eventTitle: string
  eventSchedule: string
  expectedFootfall: number
  targetAudience: string
  sponsorshipTiers: Array<{
    tierName: string
    amountInr: number
    deliverables: string
  }>
  pastTrackRecord?: string
  deckUrl?: string
}

const KV_KEY = 'club_portfolios_v1'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

function slugifyName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'student-club'
}

function toPublicPortfolio(item: PortfolioStored): PortfolioPublic {
  return {
    id: item.id,
    collegeSlug: item.collegeSlug,
    clubSlug: item.clubSlug,
    committeeSlug: item.committeeSlug,
    clubName: item.clubName,
    domainTag: item.domainTag,
    hasPasscode: Boolean(item.passcode && item.passcode.length > 0),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

function toUnlockedPortfolio(item: PortfolioStored): PortfolioUnlocked {
  const { passcode, ...rest } = item
  return {
    ...rest,
    hasPasscode: Boolean(passcode && passcode.length > 0),
  }
}

async function hashPasscode(id: string, passcode: string): Promise<string> {
  const trimmed = passcode.trim()
  if (!trimmed) return ''
  return sha256Hex(`clubfolio-pin:${id}:${trimmed}`)
}

async function doesPasscodeMatch(
  storedPasscode: string | undefined,
  id: string,
  enteredPasscode: string,
): Promise<boolean> {
  if (!storedPasscode) return true
  const trimmed = enteredPasscode.trim()
  if (!trimmed) return false
  if (storedPasscode === trimmed) return true
  const hashed = await hashPasscode(id, trimmed)
  return storedPasscode === hashed
}

async function ensureTable(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS club_portfolios (
      id TEXT PRIMARY KEY,
      college_slug TEXT NOT NULL,
      committee_slug TEXT NOT NULL,
      club_slug TEXT,
      club_name TEXT NOT NULL,
      normalized_club_name TEXT,
      domain_tag TEXT,
      lead_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      passcode TEXT NOT NULL DEFAULT '',
      event_title TEXT NOT NULL,
      event_schedule TEXT NOT NULL,
      expected_footfall INTEGER NOT NULL,
      target_audience TEXT NOT NULL,
      sponsorship_tiers_json TEXT NOT NULL,
      past_track_record TEXT,
      deck_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)
  const alters = [
    'ALTER TABLE club_portfolios ADD COLUMN club_slug TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN normalized_club_name TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN domain_tag TEXT;',
    "ALTER TABLE club_portfolios ADD COLUMN passcode TEXT NOT NULL DEFAULT '';",
  ]
  for (const sql of alters) {
    try {
      await db.exec(sql)
    } catch {
      // Column already exists
    }
  }
}

function rowToStored(row: PortfolioRow): PortfolioStored {
  let tiers: PortfolioStored['sponsorshipTiers'] = []
  try {
    tiers = JSON.parse(row.sponsorship_tiers_json) as PortfolioStored['sponsorshipTiers']
  } catch {
    tiers = []
  }

  return {
    id: row.id,
    collegeSlug: row.college_slug,
    committeeSlug: row.committee_slug,
    clubSlug: row.club_slug ?? row.committee_slug,
    clubName: row.club_name,
    domainTag: row.domain_tag ?? undefined,
    leadName: row.lead_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    passcode: row.passcode ?? '',
    eventTitle: row.event_title,
    eventSchedule: row.event_schedule,
    expectedFootfall: row.expected_footfall,
    targetAudience: row.target_audience,
    sponsorshipTiers: tiers,
    pastTrackRecord: row.past_track_record ?? undefined,
    deckUrl: row.deck_url ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function filterList(
  items: PortfolioStored[],
  college: string | null,
  club: string | null,
): PortfolioStored[] {
  return items.filter((item) => {
    if (college && item.collegeSlug !== college) return false
    if (
      club &&
      item.id !== club &&
      item.clubSlug !== club &&
      item.committeeSlug !== club
    ) {
      return false
    }
    return true
  })
}

async function handleVerifyPasscode(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const body = (await request.json()) as { id?: string; passcode?: string }
  if (!body?.id || typeof body?.passcode !== 'string') {
    return jsonResponse({ error: 'Club ID and passcode are required.' }, 400)
  }

  const entered = body.passcode.trim()

  if (env.DB) {
    await ensureTable(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT * FROM club_portfolios WHERE id = ? LIMIT 1',
    )
      .bind(body.id)
      .all<PortfolioRow>()

    const existing = results[0] ? rowToStored(results[0]) : undefined
    if (!existing) {
      return jsonResponse({ persisted: true, verified: false, error: 'Club record not found.' }, 404)
    }

    if (
      !(await doesPasscodeMatch(existing.passcode, existing.id, entered))
    ) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect club management passcode.',
        },
        401,
      )
    }

    return jsonResponse({
      persisted: true,
      verified: true,
      portfolio: toUnlockedPortfolio(existing),
    })
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
      []
    const existing = stored.find((item) => item.id === body.id)
    if (!existing) {
      return jsonResponse({ persisted: true, verified: false, error: 'Club record not found.' }, 404)
    }
    if (
      !(await doesPasscodeMatch(existing.passcode, existing.id, entered))
    ) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect club management passcode.',
        },
        401,
      )
    }
    return jsonResponse({
      persisted: true,
      verified: true,
      portfolio: toUnlockedPortfolio(existing),
    })
  }

  return jsonResponse({ persisted: false, verified: false })
}

async function handlePortfoliosApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const college = url.searchParams.get('college')
  const club = url.searchParams.get('club')
  const deleteId = url.searchParams.get('id')

  if (request.method === 'GET') {
    if (env.DB) {
      await ensureTable(env.DB)
      const conditions: string[] = []
      const bindings: unknown[] = []
      if (college) {
        conditions.push('college_slug = ?')
        bindings.push(college)
      }
      if (club) {
        conditions.push('(id = ? OR club_slug = ? OR committee_slug = ?)')
        bindings.push(club, club, club)
      }
      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
      const stmt = env.DB.prepare(
        `SELECT * FROM club_portfolios ${whereClause} ORDER BY updated_at DESC`,
      )
      const { results } =
        bindings.length > 0
          ? await stmt.bind(...bindings).all<PortfolioRow>()
          : await stmt.all<PortfolioRow>()

      return jsonResponse({
        persisted: true,
        portfolios: results.map((row) => toPublicPortfolio(rowToStored(row))),
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
        []
      return jsonResponse({
        persisted: true,
        portfolios: filterList(stored, college, club).map(toPublicPortfolio),
      })
    }

    return jsonResponse({ persisted: false, portfolios: [] })
  }

  if (request.method === 'POST') {
    const payload = (await request.json()) as Partial<PortfolioStored>
    if (!payload?.id || !payload?.collegeSlug || !payload?.clubName) {
      return jsonResponse({ error: 'Invalid portfolio payload.' }, 400)
    }

    const resolvedSlug =
      payload.clubSlug?.trim() ||
      payload.committeeSlug?.trim() ||
      slugifyName(payload.clubName)
    const normalizedClubName = normalizeName(payload.clubName)
    const now = new Date().toISOString()

    const passcodeHash = await hashPasscode(
      payload.id,
      payload.passcode ?? '',
    )

    const normalizedRecord: PortfolioStored = {
      id: payload.id,
      collegeSlug: payload.collegeSlug,
      committeeSlug: payload.committeeSlug?.trim() || resolvedSlug,
      clubSlug: resolvedSlug,
      clubName: payload.clubName.trim(),
      domainTag: payload.domainTag,
      leadName: payload.leadName ?? '',
      contactEmail: payload.contactEmail ?? '',
      contactPhone: payload.contactPhone ?? '',
      passcode: passcodeHash,
      eventTitle: payload.eventTitle ?? '',
      eventSchedule: payload.eventSchedule ?? '',
      expectedFootfall: payload.expectedFootfall ?? 0,
      targetAudience: payload.targetAudience ?? '',
      sponsorshipTiers: payload.sponsorshipTiers ?? [],
      pastTrackRecord: payload.pastTrackRecord,
      deckUrl: payload.deckUrl,
      createdAt: payload.createdAt ?? now,
      updatedAt: payload.updatedAt ?? now,
    }

    if (env.DB) {
      await ensureTable(env.DB)
      const { results: duplicates } = await env.DB.prepare(
        `SELECT * FROM club_portfolios
         WHERE college_slug = ?
           AND (normalized_club_name = ? OR LOWER(TRIM(club_name)) = ?)
         LIMIT 1`,
      )
        .bind(normalizedRecord.collegeSlug, normalizedClubName, normalizedClubName)
        .all<PortfolioRow>()

      if (duplicates.length > 0) {
        const existing = toPublicPortfolio(rowToStored(duplicates[0]))
        return jsonResponse(
          {
            error: 'Duplicate club registration.',
            code: 'DUPLICATE_CLUB',
            existingPortfolio: existing,
          },
          409,
        )
      }

      await env.DB.prepare(
        `INSERT INTO club_portfolios (
          id, college_slug, committee_slug, club_slug, club_name, normalized_club_name,
          domain_tag, lead_name, contact_email, contact_phone, passcode,
          event_title, event_schedule, expected_footfall, target_audience,
          sponsorship_tiers_json, past_track_record, deck_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          normalizedRecord.id,
          normalizedRecord.collegeSlug,
          normalizedRecord.committeeSlug,
          normalizedRecord.clubSlug,
          normalizedRecord.clubName,
          normalizedClubName,
          normalizedRecord.domainTag ?? null,
          normalizedRecord.leadName,
          normalizedRecord.contactEmail,
          normalizedRecord.contactPhone,
          normalizedRecord.passcode ?? '',
          normalizedRecord.eventTitle,
          normalizedRecord.eventSchedule,
          normalizedRecord.expectedFootfall,
          normalizedRecord.targetAudience,
          JSON.stringify(normalizedRecord.sponsorshipTiers),
          normalizedRecord.pastTrackRecord ?? null,
          normalizedRecord.deckUrl ?? null,
          normalizedRecord.createdAt,
          normalizedRecord.updatedAt,
        )
        .run()

      return jsonResponse(
        { persisted: true, portfolio: toUnlockedPortfolio(normalizedRecord) },
        201,
      )
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
        []
      const duplicate = stored.find(
        (item) =>
          item.collegeSlug === normalizedRecord.collegeSlug &&
          normalizeName(item.clubName) === normalizedClubName,
      )
      if (duplicate) {
        return jsonResponse(
          {
            error: 'Duplicate club registration.',
            code: 'DUPLICATE_CLUB',
            existingPortfolio: toPublicPortfolio(duplicate),
          },
          409,
        )
      }

      const next = [normalizedRecord, ...stored]
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse(
        { persisted: true, portfolio: toUnlockedPortfolio(normalizedRecord) },
        201,
      )
    }

    return jsonResponse({
      persisted: false,
      portfolio: toPublicPortfolio(normalizedRecord),
    })
  }

  if (request.method === 'PUT') {
    const body = (await request.json()) as Partial<UpdatePortfolioRequest>
    if (!body?.id || !body?.collegeSlug || !body?.clubName) {
      return jsonResponse({ error: 'Invalid update payload.' }, 400)
    }

    const currentPasscode = (body.currentPasscode ?? '').trim()
    const nextPasscodeTrimmed = body.newPasscode?.trim()
    const normalizedClubName = normalizeName(body.clubName)
    const now = new Date().toISOString()

    if (env.DB) {
      await ensureTable(env.DB)
      const { results } = await env.DB.prepare(
        'SELECT * FROM club_portfolios WHERE id = ? LIMIT 1',
      )
        .bind(body.id)
        .all<PortfolioRow>()

      const existing = results[0] ? rowToStored(results[0]) : undefined
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }

      if (
        !(await doesPasscodeMatch(
          existing.passcode,
          existing.id,
          currentPasscode,
        ))
      ) {
        return jsonResponse(
          { error: 'Invalid club management passcode.' },
          401,
        )
      }

      const nextPasscodeHash = nextPasscodeTrimmed
        ? await hashPasscode(existing.id, nextPasscodeTrimmed)
        : existing.passcode || ''

      const updated: PortfolioStored = {
        ...existing,
        domainTag: body.domainTag ?? existing.domainTag,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: body.contactEmail ?? existing.contactEmail,
        contactPhone: body.contactPhone ?? existing.contactPhone,
        passcode: nextPasscodeHash,
        eventTitle: body.eventTitle ?? existing.eventTitle,
        eventSchedule: body.eventSchedule ?? existing.eventSchedule,
        expectedFootfall: body.expectedFootfall ?? existing.expectedFootfall,
        targetAudience: body.targetAudience ?? existing.targetAudience,
        sponsorshipTiers: body.sponsorshipTiers ?? existing.sponsorshipTiers,
        pastTrackRecord: body.pastTrackRecord,
        deckUrl: body.deckUrl,
        updatedAt: now,
      }

      await env.DB.prepare(
        `UPDATE club_portfolios SET
          normalized_club_name = ?,
          domain_tag = ?,
          lead_name = ?,
          contact_email = ?,
          contact_phone = ?,
          passcode = ?,
          event_title = ?,
          event_schedule = ?,
          expected_footfall = ?,
          target_audience = ?,
          sponsorship_tiers_json = ?,
          past_track_record = ?,
          deck_url = ?,
          updated_at = ?
         WHERE id = ?`,
      )
        .bind(
          normalizedClubName,
          updated.domainTag ?? null,
          updated.leadName,
          updated.contactEmail,
          updated.contactPhone,
          updated.passcode ?? '',
          updated.eventTitle,
          updated.eventSchedule,
          updated.expectedFootfall,
          updated.targetAudience,
          JSON.stringify(updated.sponsorshipTiers),
          updated.pastTrackRecord ?? null,
          updated.deckUrl ?? null,
          updated.updatedAt,
          updated.id,
        )
        .run()

      return jsonResponse({
        persisted: true,
        portfolio: toUnlockedPortfolio(updated),
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
        []
      const existing = stored.find((item) => item.id === body.id)
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }
      if (
        !(await doesPasscodeMatch(
          existing.passcode,
          existing.id,
          currentPasscode,
        ))
      ) {
        return jsonResponse(
          { error: 'Invalid club management passcode.' },
          401,
        )
      }

      const nextPasscodeHash = nextPasscodeTrimmed
        ? await hashPasscode(existing.id, nextPasscodeTrimmed)
        : existing.passcode || ''

      const updated: PortfolioStored = {
        ...existing,
        domainTag: body.domainTag ?? existing.domainTag,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: body.contactEmail ?? existing.contactEmail,
        contactPhone: body.contactPhone ?? existing.contactPhone,
        passcode: nextPasscodeHash,
        eventTitle: body.eventTitle ?? existing.eventTitle,
        eventSchedule: body.eventSchedule ?? existing.eventSchedule,
        expectedFootfall: body.expectedFootfall ?? existing.expectedFootfall,
        targetAudience: body.targetAudience ?? existing.targetAudience,
        sponsorshipTiers: body.sponsorshipTiers ?? existing.sponsorshipTiers,
        pastTrackRecord: body.pastTrackRecord,
        deckUrl: body.deckUrl,
        updatedAt: now,
      }

      const next = [updated, ...stored.filter((item) => item.id !== updated.id)]
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse({
        persisted: true,
        portfolio: toUnlockedPortfolio(updated),
      })
    }

    return jsonResponse({ persisted: false })
  }

  if (request.method === 'DELETE' && deleteId) {
    if (env.DB) {
      await ensureTable(env.DB)
      await env.DB.prepare('DELETE FROM club_portfolios WHERE id = ?')
        .bind(deleteId)
        .run()
      return jsonResponse({ persisted: true, deleted: deleteId })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
        []
      const next = stored.filter((item) => item.id !== deleteId)
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse({ persisted: true, deleted: deleteId })
    }

    return jsonResponse({ persisted: false, deleted: deleteId })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/auth/verify-domain') {
      return handleVerifyDomain(request)
    }
    if (url.pathname === '/api/auth/send-otp') {
      return handleSendOtp(request, env)
    }
    if (url.pathname === '/api/auth/verify-otp') {
      return handleVerifyOtp(request, env)
    }
    if (url.pathname === '/api/auth/login') {
      return handleAuthLogin(request, env)
    }
    if (
      url.pathname === '/api/portfolios/verify-passcode' ||
      url.pathname === '/api/portfolios/verify'
    ) {
      return handleVerifyPasscode(request, env)
    }
    if (url.pathname === '/api/portfolios') {
      return handlePortfoliosApi(request, env)
    }

    const assetRes = await env.ASSETS.fetch(request)
    if (assetRes.status === 404 && request.method === 'GET') {
      const hasFileExtension = /\.[a-zA-Z0-9]+$/.test(url.pathname)
      if (!hasFileExtension) {
        const indexRequest = new Request(new URL('/index.html', url.origin), {
          method: 'GET',
          headers: request.headers,
        })
        const indexRes = await env.ASSETS.fetch(indexRequest)
        if (indexRes.ok) {
          return new Response(indexRes.body, {
            status: 200,
            headers: indexRes.headers,
          })
        }
      }
    }
    return assetRes
  },
}

interface AuthOtpRecord {
  email: string
  code: string
  payload_json: string | null
  expires_at: number
}

interface AuthUserRecord {
  email: string
  name: string
  role: string
  college_id: string | null
  college_name: string | null
  company_name: string | null
  role_title: string | null
  brand_link: string | null
  account_type: string | null
  password_hash: string
  created_at: number
}

interface LegacyAuthOtpPayload {
  kind?: 'brand' | 'club'
  name?: string
  companyName?: string
  collegeName?: string
}

const AUTH_USERS_KV_KEY = 'clubfolio_auth_users_v1'

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const out = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

async function getOtpHmacKey(env: Env): Promise<CryptoKey> {
  const secret = env.RESEND_API_KEY
    ? `clubfolio-otp:${env.RESEND_API_KEY}`
    : 'clubfolio-otp-local-ephemeral-secret'
  const keyBytes = new TextEncoder().encode(secret)
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function signOtpToken(
  env: Env,
  payload: { email: string; kind: 'brand' | 'club'; otpHash: string; expiresAt: number },
): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload))
  const encodedPayload = base64UrlEncode(jsonBytes)
  const key = await getOtpHmacKey(env)
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encodedPayload)),
  )
  return `${encodedPayload}.${base64UrlEncode(sig)}`
}

async function verifyOtpToken(
  env: Env,
  token: string,
  expectedEmail: string,
  expectedKind: 'brand' | 'club',
  cleanCode: string,
): Promise<{ valid: boolean; expired?: boolean }> {
  const parts = token.split('.')
  if (parts.length !== 2) return { valid: false }
  const [encodedPayload, encodedSig] = parts
  try {
    const key = await getOtpHmacKey(env)
    const sigBytes = base64UrlDecode(encodedSig)
    const okSig = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(encodedPayload),
    )
    if (!okSig) return { valid: false }

    const decoded = new TextDecoder().decode(base64UrlDecode(encodedPayload))
    const payload = JSON.parse(decoded) as {
      email?: string
      kind?: string
      otpHash?: string
      expiresAt?: number
    }
    if (
      (payload.email ?? '').trim().toLowerCase() !== expectedEmail ||
      payload.kind !== expectedKind ||
      !payload.expiresAt ||
      !payload.otpHash
    ) {
      return { valid: false }
    }
    if (Date.now() > Number(payload.expiresAt)) {
      return { valid: false, expired: true }
    }
    const candidateHash = await sha256Hex(`${expectedEmail}:${cleanCode}`)
    return { valid: candidateHash === payload.otpHash }
  } catch {
    return { valid: false }
  }
}

async function ensureAuthTables(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS auth_otps (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      payload_json TEXT,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS auth_users (
      email TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      college_id TEXT,
      college_name TEXT,
      company_name TEXT,
      role_title TEXT,
      brand_link TEXT,
      account_type TEXT,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)

  const otpCols = await db.prepare('PRAGMA table_info(auth_otps)').all<{ name: string }>()
  const otpColSet = new Set(otpCols.results.map((c) => c.name))
  if (!otpColSet.has('code') || !otpColSet.has('payload_json')) {
    await db.exec(`
      DROP TABLE IF EXISTS auth_otps;
      CREATE TABLE auth_otps (
        email TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        payload_json TEXT,
        expires_at INTEGER NOT NULL
      );
    `)
  }

  const userCols = await db.prepare('PRAGMA table_info(auth_users)').all<{ name: string }>()
  const userColSet = new Set(userCols.results.map((c) => c.name))
  if (!userColSet.has('role') || !userColSet.has('created_at')) {
    await db.exec(`
      DROP TABLE IF EXISTS auth_users;
      CREATE TABLE auth_users (
        email TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        college_id TEXT,
        college_name TEXT,
        company_name TEXT,
        role_title TEXT,
        brand_link TEXT,
        account_type TEXT,
        password_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `)
  }
}

async function handleVerifyDomain(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as { domain?: string }
  const domain = (body?.domain ?? '').trim().toLowerCase()

  if (!domain || !domain.includes('.')) {
    return jsonResponse({
      valid: false,
      hasMx: false,
      error: 'Enter a valid domain.',
    })
  }

  if (WORKER_PERSONAL_DOMAINS.has(domain)) {
    return jsonResponse({
      valid: false,
      hasMx: false,
      error: 'Personal email providers are not allowed.',
    })
  }

  try {
    const dnsRes = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
      { headers: { Accept: 'application/dns-json' } },
    )
    if (dnsRes.ok) {
      const dnsJson = (await dnsRes.json()) as {
        Status?: number
        Answer?: Array<{ data?: string }>
      }
      const mxRecords =
        dnsJson.Answer?.map((a) => a.data ?? '').filter(Boolean) ?? []
      if (dnsJson.Status === 0 && mxRecords.length > 0) {
        return jsonResponse({ valid: true, hasMx: true, mxRecords })
      }
      return jsonResponse({
        valid: false,
        hasMx: false,
        error: `No active mail servers (MX records) found for ${domain}.`,
      })
    }
  } catch {
    // Graceful network fallback
  }

  return jsonResponse({ valid: true, hasMx: false })
}

async function handleSendOtp(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as {
    kind?: 'brand' | 'club'
    email?: string
    name?: string
    companyName?: string
    collegeName?: string
  }

  const kind = body?.kind === 'brand' || body?.kind === 'club' ? body.kind : null
  const email = (body?.email ?? '').trim().toLowerCase()
  if (!kind || !email) {
    return jsonResponse({ sent: false, error: 'Account type and email are required.' }, 400)
  }

  const otpBytes = new Uint32Array(1)
  crypto.getRandomValues(otpBytes)
  const otp = String(100000 + (otpBytes[0] % 900000))
  const expiresAt = Date.now() + 10 * 60 * 1000
  const payloadMeta: LegacyAuthOtpPayload = {
    kind,
    name: body.name?.trim(),
    companyName: body.companyName?.trim(),
    collegeName: body.collegeName?.trim(),
  }
  const payloadJson = JSON.stringify(payloadMeta)

  let persisted = false
  if (env.DB) {
    await ensureAuthTables(env.DB)
    await env.DB.prepare(
      `INSERT INTO auth_otps (email, code, payload_json, expires_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         code = excluded.code,
         payload_json = excluded.payload_json,
         expires_at = excluded.expires_at`,
    )
      .bind(email, otp, payloadJson, expiresAt)
      .run()
    persisted = true
  } else if (env.PORTFOLIOS_KV) {
    await env.PORTFOLIOS_KV.put(
      `auth_otp:${email}`,
      JSON.stringify({ email, code: otp, payload_json: payloadJson, expires_at: expiresAt }),
    )
    persisted = true
  }

  const otpHash = await sha256Hex(`${email}:${otp}`)
  const otpToken = persisted
    ? undefined
    : await signOtpToken(env, { email, kind, otpHash, expiresAt })

  if (env.RESEND_API_KEY) {
    try {
      const from = env.FROM_EMAIL || 'Clubfolio Verify <onboarding@resend.dev>'
      const contextLabel =
        kind === 'brand'
          ? body.companyName || 'Corporate Partner'
          : body.collegeName || 'Campus Club'
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject: `${otp} is your Clubfolio verification code`,
          html: `<p>Hi ${body.name || 'there'},</p><p>Your 6-digit Clubfolio verification code for <strong>${contextLabel}</strong> is:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px;">${otp}</p><p>This code expires in 10 minutes.</p>`,
        }),
      })
      if (emailRes.ok) {
        return jsonResponse({ persisted, sent: true, otpToken })
      }
    } catch {
      // Fall through cleanly
    }
  }

  return jsonResponse({
    persisted,
    sent: true,
    otpToken,
    demoOtp: otp,
  })
}

async function handleVerifyOtp(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as {
    kind?: 'brand' | 'club'
    email?: string
    otp?: string
    code?: string
    otpToken?: string
    password?: string
    profile?: Record<string, string>
  }

  const kind = body?.kind === 'brand' || body?.kind === 'club' ? body.kind : null
  const email = (body?.email ?? '').trim().toLowerCase()
  const cleanCode = String(body?.otp ?? body?.code ?? '').replace(/\D/g, '')
  const password = body?.password ?? ''

  if (!kind || !email || cleanCode.length !== 6 || password.length < 6) {
    return jsonResponse(
      { persisted: true, verified: false, error: 'Missing required verification fields.' },
      400,
    )
  }

  const profile = body.profile ?? {}
  const userName =
    (profile.studentName || profile.name || '').trim() || 'User'
  const collegeId = profile.collegeId?.trim() || null
  const collegeName = profile.collegeName?.trim() || null
  const companyName = profile.companyName?.trim() || null
  const roleTitle = profile.designation?.trim() || null
  const brandLink = profile.brandLink?.trim() || null
  const accountType = profile.accountType?.trim() || null
  const passwordHash = await sha256Hex(`${email}:${password}`)
  const createdAt = Date.now()

  if (env.DB) {
    await ensureAuthTables(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT email, code, payload_json, expires_at FROM auth_otps WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<AuthOtpRecord>()
    const storedOtp = results[0] ?? null

    if (!storedOtp || Date.now() > Number(storedOtp.expires_at)) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'OTP expired or not sent. Request a fresh 6-digit code.',
        },
        400,
      )
    }

    const storedCode = String(storedOtp.code ?? '').replace(/\D/g, '')
    if (storedCode !== cleanCode) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect 6-digit verification code.',
        },
        401,
      )
    }

    // Insert or update verified user BEFORE removing the used OTP row
    await env.DB.prepare(
      `INSERT INTO auth_users (
         email, name, role, college_id, college_name, company_name,
         role_title, brand_link, account_type, password_hash, created_at
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = excluded.name,
         role = excluded.role,
         college_id = excluded.college_id,
         college_name = excluded.college_name,
         company_name = excluded.company_name,
         role_title = excluded.role_title,
         brand_link = excluded.brand_link,
         account_type = excluded.account_type,
         password_hash = excluded.password_hash`,
    )
      .bind(
        email,
        userName,
        kind,
        collegeId,
        collegeName,
        companyName,
        roleTitle,
        brandLink,
        accountType,
        passwordHash,
        createdAt,
      )
      .run()

    await env.DB.prepare('DELETE FROM auth_otps WHERE email = ?').bind(email).run()
    return jsonResponse({ persisted: true, verified: true })
  }

  if (env.PORTFOLIOS_KV) {
    const storedOtp = (await env.PORTFOLIOS_KV.get(
      `auth_otp:${email}`,
      'json',
    )) as AuthOtpRecord | null

    if (!storedOtp || Date.now() > Number(storedOtp.expires_at)) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'OTP expired or not sent. Request a fresh 6-digit code.',
        },
        400,
      )
    }

    const storedCode = String(storedOtp.code ?? '').replace(/\D/g, '')
    if (storedCode !== cleanCode) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect 6-digit verification code.',
        },
        401,
      )
    }

    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    const nextUsers: AuthUserRecord[] = [
      {
        email,
        name: userName,
        role: kind,
        college_id: collegeId,
        college_name: collegeName,
        company_name: companyName,
        role_title: roleTitle,
        brand_link: brandLink,
        account_type: accountType,
        password_hash: passwordHash,
        created_at: createdAt,
      },
      ...users.filter((u) => u.email !== email),
    ]
    await env.PORTFOLIOS_KV.put(AUTH_USERS_KV_KEY, JSON.stringify(nextUsers))
    return jsonResponse({ persisted: true, verified: true })
  }

  if (body.otpToken) {
    const tokenCheck = await verifyOtpToken(env, body.otpToken, email, kind, cleanCode)
    if (tokenCheck.expired) {
      return jsonResponse(
        {
          persisted: false,
          tokenVerified: false,
          verified: false,
          error: 'This OTP has expired. Request a fresh 6-digit code.',
        },
        400,
      )
    }
    if (!tokenCheck.valid) {
      return jsonResponse(
        {
          persisted: false,
          tokenVerified: false,
          verified: false,
          error: 'Incorrect 6-digit verification code.',
        },
        401,
      )
    }
    return jsonResponse({ persisted: false, tokenVerified: true, verified: true })
  }

  return jsonResponse({ persisted: false, verified: false })
}

async function handleAuthLogin(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as {
    kind?: 'brand' | 'club'
    email?: string
    password?: string
  }

  const kind = body?.kind === 'brand' || body?.kind === 'club' ? body.kind : null
  const email = (body?.email ?? '').trim().toLowerCase()
  const password = body?.password ?? ''
  if (!kind || !email || !password) {
    return jsonResponse({ persisted: true, ok: false, error: 'Email and password are required.' }, 400)
  }

  const passwordHash = await sha256Hex(`${email}:${password}`)
  let user: AuthUserRecord | null = null

  if (env.DB) {
    await ensureAuthTables(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT * FROM auth_users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<AuthUserRecord>()
    user = results[0] ?? null
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    user = users.find((u) => u.email === email) ?? null
  } else {
    return jsonResponse({ persisted: false, ok: false })
  }

  if (!user || user.role !== kind) {
    return jsonResponse(
      {
        persisted: true,
        ok: false,
        error: 'No verified account found for this email. Please verify your email first.',
      },
      404,
    )
  }

  if (user.password_hash !== passwordHash) {
    return jsonResponse(
      {
        persisted: true,
        ok: false,
        error: 'Incorrect password. Please try again.',
      },
      401,
    )
  }

  const emailDomain = user.email.split('@')[1] ?? ''
  const profile: Record<string, string> =
    kind === 'club'
      ? {
          studentName: user.name,
          collegeId: user.college_id ?? '',
          collegeName: user.college_name ?? '',
          studentEmail: user.email,
        }
      : {
          name: user.name,
          designation: user.role_title ?? '',
          email: user.email,
          companyName: user.company_name ?? '',
          companyDomain:
            user.account_type === 'standard' ? (user.brand_link ?? '') : emailDomain,
          accountType: user.account_type ?? 'corporate',
          brandLink: user.brand_link ?? '',
        }

  return jsonResponse({ persisted: true, ok: true, profile })
}
