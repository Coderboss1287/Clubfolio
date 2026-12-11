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
}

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

interface PortfolioPublic extends Omit<PortfolioStored, 'passcode'> {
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
  const { passcode, ...rest } = item
  return {
    ...rest,
    hasPasscode: Boolean(passcode && passcode.length > 0),
  }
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

    if (existing.passcode && existing.passcode !== entered) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect club management passcode.',
        },
        401,
      )
    }

    return jsonResponse({ persisted: true, verified: true })
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
      []
    const existing = stored.find((item) => item.id === body.id)
    if (!existing) {
      return jsonResponse({ persisted: true, verified: false, error: 'Club record not found.' }, 404)
    }
    if (existing.passcode && existing.passcode !== entered) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Incorrect club management passcode.',
        },
        401,
      )
    }
    return jsonResponse({ persisted: true, verified: true })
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
      passcode: (payload.passcode ?? '').trim(),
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
        { persisted: true, portfolio: toPublicPortfolio(normalizedRecord) },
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
        { persisted: true, portfolio: toPublicPortfolio(normalizedRecord) },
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

      if (existing.passcode && existing.passcode !== currentPasscode) {
        return jsonResponse(
          { error: 'Invalid club management passcode.' },
          401,
        )
      }

      const updated: PortfolioStored = {
        ...existing,
        domainTag: body.domainTag ?? existing.domainTag,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: body.contactEmail ?? existing.contactEmail,
        contactPhone: body.contactPhone ?? existing.contactPhone,
        passcode: nextPasscodeTrimmed || existing.passcode || '',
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
        portfolio: toPublicPortfolio(updated),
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
      if (existing.passcode && existing.passcode !== currentPasscode) {
        return jsonResponse(
          { error: 'Invalid club management passcode.' },
          401,
        )
      }

      const updated: PortfolioStored = {
        ...existing,
        domainTag: body.domainTag ?? existing.domainTag,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: body.contactEmail ?? existing.contactEmail,
        contactPhone: body.contactPhone ?? existing.contactPhone,
        passcode: nextPasscodeTrimmed || existing.passcode || '',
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
        portfolio: toPublicPortfolio(updated),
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
    if (url.pathname === '/api/portfolios/verify') {
      return handleVerifyPasscode(request, env)
    }
    if (url.pathname === '/api/portfolios') {
      return handlePortfoliosApi(request, env)
    }

    return env.ASSETS.fetch(request)
  },
}
