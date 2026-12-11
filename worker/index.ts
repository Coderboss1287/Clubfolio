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
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  OAUTH_STATE_SECRET?: string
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

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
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
    if (url.pathname === '/api/auth/oauth/google') {
      return handleGoogleOAuthStart(request, env)
    }
    if (url.pathname === '/api/auth/oauth/google/callback') {
      return handleGoogleOAuthCallback(request, env)
    }
    if (url.pathname === '/api/auth/complete-club-profile') {
      return handleCompleteClubProfile(request, env)
    }
    if (url.pathname === '/api/auth/complete-brand-profile') {
      return handleCompleteBrandProfile(request, env)
    }
    if (url.pathname === '/api/auth/verify-domain') {
      return handleVerifyDomain(request)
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

interface AuthUserRecord {
  email: string
  name: string
  role: string
  provider: string
  college_id: string | null
  college_name: string | null
  company_name: string | null
  role_title: string | null
  brand_link: string | null
  account_type: string | null
  created_at: number
}

type OAuthRole = 'brand' | 'club'
type OAuthProvider = 'google'

interface OAuthStatePayload {
  role: OAuthRole
  provider: OAuthProvider
  campus?: string
  exp: number
}

const AUTH_USERS_KV_KEY = 'clubfolio_auth_users_v2'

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

function normalizeRoleParam(value: string | null): OAuthRole {
  return value === 'club' ? 'club' : 'brand'
}

function buildLoginRedirect(
  origin: string,
  role: OAuthRole,
  params: Record<string, string | undefined | null>,
): Response {
  const target = new URL(`/${role}/login`, origin)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      target.searchParams.set(key, value)
    }
  }
  return Response.redirect(target.toString(), 302)
}

async function getOAuthStateKey(env: Env): Promise<CryptoKey> {
  const secret =
    env.OAUTH_STATE_SECRET ||
    env.GOOGLE_CLIENT_SECRET ||
    'clubfolio-oauth-state-fallback'
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function signOAuthState(env: Env, payload: OAuthStatePayload): Promise<string> {
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)))
  const key = await getOAuthStateKey(env)
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)),
  )
  return `${encoded}.${base64UrlEncode(sig)}`
}

async function verifyOAuthState(
  env: Env,
  stateParam: string | null,
): Promise<OAuthStatePayload | null> {
  if (!stateParam) return null
  const parts = stateParam.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  try {
    const key = await getOAuthStateKey(env)
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(sig),
      new TextEncoder().encode(encoded),
    )
    if (!ok) return null
    const decoded = new TextDecoder().decode(base64UrlDecode(encoded))
    const parsed = JSON.parse(decoded) as Partial<OAuthStatePayload>
    if (!parsed.role || !parsed.provider || !parsed.exp || Date.now() > parsed.exp) {
      return null
    }
    return {
      role: parsed.role === 'club' ? 'club' : 'brand',
      provider: parsed.provider,
      campus: parsed.campus,
      exp: parsed.exp,
    }
  } catch {
    return null
  }
}

async function ensureAuthTables(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS auth_users (
      email TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      provider TEXT NOT NULL,
      college_id TEXT,
      college_name TEXT,
      company_name TEXT,
      role_title TEXT,
      brand_link TEXT,
      account_type TEXT,
      created_at INTEGER NOT NULL
    );
  `)

  const userCols = await db.prepare('PRAGMA table_info(auth_users)').all<{ name: string }>()
  const userColSet = new Set(userCols.results.map((c) => c.name))
  if (!userColSet.has('provider') || userColSet.has('password_hash')) {
    await db.exec(`
      DROP TABLE IF EXISTS auth_users;
      CREATE TABLE auth_users (
        email TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        provider TEXT NOT NULL,
        college_id TEXT,
        college_name TEXT,
        company_name TEXT,
        role_title TEXT,
        brand_link TEXT,
        account_type TEXT,
        created_at INTEGER NOT NULL
      );
    `)
  }
}

async function upsertOAuthUser(
  env: Env,
  input: {
    email: string
    name: string
    role: OAuthRole
    provider: OAuthProvider
  },
): Promise<AuthUserRecord> {
  const email = input.email.trim().toLowerCase()
  const name = input.name.trim() || email.split('@')[0] || 'User'
  const createdAt = Date.now()

  if (env.DB) {
    await ensureAuthTables(env.DB)
    await env.DB.prepare(
      `INSERT INTO auth_users (email, name, role, provider, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = excluded.name,
         role = excluded.role,
         provider = excluded.provider`,
    )
      .bind(email, name, input.role, input.provider, createdAt)
      .run()

    const { results } = await env.DB.prepare(
      'SELECT * FROM auth_users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<AuthUserRecord>()
    if (results[0]) {
      return results[0]
    }
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    const existing = users.find((u) => u.email === email)
    const record: AuthUserRecord = {
      email,
      name,
      role: input.role,
      provider: input.provider,
      college_id: existing?.college_id ?? null,
      college_name: existing?.college_name ?? null,
      company_name: existing?.company_name ?? null,
      role_title: existing?.role_title ?? null,
      brand_link: existing?.brand_link ?? null,
      account_type: existing?.account_type ?? null,
      created_at: existing?.created_at ?? createdAt,
    }
    const nextUsers = [record, ...users.filter((u) => u.email !== email)]
    await env.PORTFOLIOS_KV.put(AUTH_USERS_KV_KEY, JSON.stringify(nextUsers))
    return record
  }

  return {
    email,
    name,
    role: input.role,
    provider: input.provider,
    college_id: null,
    college_name: null,
    company_name: null,
    role_title: null,
    brand_link: null,
    account_type: null,
    created_at: createdAt,
  }
}

function redirectAfterOAuth(
  origin: string,
  role: OAuthRole,
  provider: OAuthProvider,
  user: AuthUserRecord,
  campus?: string,
): Response {
  const params: Record<string, string | undefined | null> = {
    oauth: '1',
    provider,
    email: user.email,
    name: user.name,
    campus,
  }

  if (role === 'club' && user.college_id) {
    params.collegeId = user.college_id
    params.collegeName = user.college_name ?? ''
  }

  if (role === 'brand' && user.company_name) {
    params.companyName = user.company_name
    params.roleTitle = user.role_title ?? ''
    params.brandLink = user.brand_link ?? ''
    params.accountType = user.account_type ?? 'corporate'
  }

  return buildLoginRedirect(origin, role, params)
}

async function handleGoogleOAuthStart(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const role = normalizeRoleParam(url.searchParams.get('role'))
  const campus = url.searchParams.get('campus') || undefined

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return buildLoginRedirect(url.origin, role, {
      error:
        'Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Cloudflare.',
      campus,
    })
  }

  const state = await signOAuthState(env, {
    role,
    provider: 'google',
    campus,
    exp: Date.now() + 15 * 60 * 1000,
  })

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID)
  authUrl.searchParams.set('redirect_uri', `${url.origin}/api/auth/oauth/google/callback`)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', 'openid email profile')
  authUrl.searchParams.set('prompt', 'select_account')
  authUrl.searchParams.set('state', state)

  return Response.redirect(authUrl.toString(), 302)
}

async function handleGoogleOAuthCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const stateData = await verifyOAuthState(env, url.searchParams.get('state'))
  const role: OAuthRole = stateData?.role ?? 'club'
  const campus = stateData?.campus

  const oauthError = url.searchParams.get('error')
  if (oauthError) {
    return buildLoginRedirect(url.origin, role, {
      error: 'Google sign-in was cancelled. Please try again.',
      campus,
    })
  }

  const code = url.searchParams.get('code')
  if (!stateData || !code || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return buildLoginRedirect(url.origin, role, {
      error: 'Google authentication could not be verified. Please try again.',
      campus,
    })
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${url.origin}/api/auth/oauth/google/callback`,
        grant_type: 'authorization_code',
      }).toString(),
    })

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string
      error_description?: string
    }
    if (!tokenRes.ok || !tokenJson.access_token) {
      return buildLoginRedirect(url.origin, role, {
        error: tokenJson.error_description || 'Google token exchange failed.',
        campus,
      })
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    })
    const profile = (await userInfoRes.json()) as {
      email?: string
      name?: string
    }

    if (!userInfoRes.ok || !profile.email) {
      return buildLoginRedirect(url.origin, role, {
        error: 'Unable to retrieve your verified email from Google.',
        campus,
      })
    }

    const user = await upsertOAuthUser(env, {
      email: profile.email,
      name: profile.name || profile.email.split('@')[0] || 'User',
      role,
      provider: 'google',
    })

    return redirectAfterOAuth(url.origin, role, 'google', user, campus)
  } catch {
    return buildLoginRedirect(url.origin, role, {
      error: 'Unexpected error during Google authentication. Please try again.',
      campus,
    })
  }
}

async function handleCompleteClubProfile(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as {
    email?: string
    name?: string
    collegeId?: string
    collegeName?: string
    provider?: string
  }

  const email = (body?.email ?? '').trim().toLowerCase()
  const name = (body?.name ?? '').trim() || 'Club Lead'
  const collegeId = (body?.collegeId ?? '').trim()
  const collegeName = (body?.collegeName ?? '').trim()
  const provider = (body?.provider ?? 'google').trim()

  if (!email || !collegeId || !collegeName) {
    return jsonResponse(
      { ok: false, error: 'Email and college selection are required.' },
      400,
    )
  }

  const createdAt = Date.now()
  let persisted = false

  if (env.DB) {
    await ensureAuthTables(env.DB)
    await env.DB.prepare(
      `INSERT INTO auth_users (
         email, name, role, provider, college_id, college_name, created_at
       )
       VALUES (?, ?, 'club', ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = excluded.name,
         role = 'club',
         provider = excluded.provider,
         college_id = excluded.college_id,
         college_name = excluded.college_name`,
    )
      .bind(email, name, provider, collegeId, collegeName, createdAt)
      .run()
    persisted = true
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    const existing = users.find((u) => u.email === email)
    const nextRecord: AuthUserRecord = {
      email,
      name,
      role: 'club',
      provider,
      college_id: collegeId,
      college_name: collegeName,
      company_name: existing?.company_name ?? null,
      role_title: existing?.role_title ?? null,
      brand_link: existing?.brand_link ?? null,
      account_type: existing?.account_type ?? null,
      created_at: existing?.created_at ?? createdAt,
    }
    await env.PORTFOLIOS_KV.put(
      AUTH_USERS_KV_KEY,
      JSON.stringify([nextRecord, ...users.filter((u) => u.email !== email)]),
    )
    persisted = true
  }

  return jsonResponse({
    ok: true,
    persisted,
    session: {
      email,
      name,
      collegeId,
      collegeName,
      role: 'club',
    },
  })
}

async function handleCompleteBrandProfile(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const body = (await request.json()) as {
    email?: string
    name?: string
    companyName?: string
    roleTitle?: string
    brandLink?: string
    accountType?: string
    provider?: string
  }

  const email = (body?.email ?? '').trim().toLowerCase()
  const name = (body?.name ?? '').trim() || 'Brand Partner'
  const companyName = (body?.companyName ?? '').trim()
  const roleTitle = (body?.roleTitle ?? '').trim()
  const brandLink = (body?.brandLink ?? '').trim()
  const provider = (body?.provider ?? 'google').trim()

  if (!email || !companyName || !roleTitle) {
    return jsonResponse(
      { ok: false, error: 'Company name and role are required.' },
      400,
    )
  }

  const emailDomain = email.split('@')[1] ?? ''
  const accountType: 'corporate' | 'standard' =
    body?.accountType === 'standard' || body?.accountType === 'corporate'
      ? body.accountType
      : WORKER_PERSONAL_DOMAINS.has(emailDomain)
        ? 'standard'
        : 'corporate'

  const createdAt = Date.now()
  let persisted = false

  if (env.DB) {
    await ensureAuthTables(env.DB)
    await env.DB.prepare(
      `INSERT INTO auth_users (
         email, name, role, provider, company_name, role_title,
         brand_link, account_type, created_at
       )
       VALUES (?, ?, 'brand', ?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = excluded.name,
         role = 'brand',
         provider = excluded.provider,
         company_name = excluded.company_name,
         role_title = excluded.role_title,
         brand_link = excluded.brand_link,
         account_type = excluded.account_type`,
    )
      .bind(
        email,
        name,
        provider,
        companyName,
        roleTitle,
        brandLink || null,
        accountType,
        createdAt,
      )
      .run()
    persisted = true
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    const existing = users.find((u) => u.email === email)
    const nextRecord: AuthUserRecord = {
      email,
      name,
      role: 'brand',
      provider,
      college_id: existing?.college_id ?? null,
      college_name: existing?.college_name ?? null,
      company_name: companyName,
      role_title: roleTitle,
      brand_link: brandLink || null,
      account_type: accountType,
      created_at: existing?.created_at ?? createdAt,
    }
    await env.PORTFOLIOS_KV.put(
      AUTH_USERS_KV_KEY,
      JSON.stringify([nextRecord, ...users.filter((u) => u.email !== email)]),
    )
    persisted = true
  }

  return jsonResponse({
    ok: true,
    persisted,
    session: {
      email,
      name,
      companyName,
      roleTitle,
      brandLink: brandLink || undefined,
      accountType,
      role: 'brand',
    },
  })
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
