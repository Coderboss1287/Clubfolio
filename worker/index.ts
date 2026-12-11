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
  domain_tag?: string | null
  lead_name: string
  contact_email: string
  contact_phone: string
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

interface PortfolioPayload {
  id: string
  collegeSlug: string
  committeeSlug: string
  clubSlug?: string
  clubName: string
  domainTag?: string
  leadName: string
  contactEmail: string
  contactPhone: string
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

async function ensureTable(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS club_portfolios (
      id TEXT PRIMARY KEY,
      college_slug TEXT NOT NULL,
      committee_slug TEXT NOT NULL,
      club_slug TEXT,
      club_name TEXT NOT NULL,
      domain_tag TEXT,
      lead_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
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
  try {
    await db.exec('ALTER TABLE club_portfolios ADD COLUMN club_slug TEXT;')
  } catch {
    // Column already present
  }
  try {
    await db.exec('ALTER TABLE club_portfolios ADD COLUMN domain_tag TEXT;')
  } catch {
    // Column already present
  }
}

function rowToPortfolio(row: PortfolioRow): PortfolioPayload {
  let tiers: PortfolioPayload['sponsorshipTiers'] = []
  try {
    tiers = JSON.parse(row.sponsorship_tiers_json) as PortfolioPayload['sponsorshipTiers']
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
  items: PortfolioPayload[],
  college: string | null,
  club: string | null,
): PortfolioPayload[] {
  return items.filter((item) => {
    if (college && item.collegeSlug !== college) return false
    if (club && item.committeeSlug !== club) return false
    return true
  })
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
        conditions.push('committee_slug = ?')
        bindings.push(club)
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
        portfolios: results.map(rowToPortfolio),
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioPayload[] | null) ??
        []
      return jsonResponse({
        persisted: true,
        portfolios: filterList(stored, college, club),
      })
    }

    return jsonResponse({ persisted: false, portfolios: [] })
  }

  if (request.method === 'POST') {
    const payload = (await request.json()) as PortfolioPayload
    if (!payload?.id || !payload?.collegeSlug || !payload?.clubName) {
      return jsonResponse({ error: 'Invalid portfolio payload' }, 400)
    }
    const resolvedSlug =
      payload.clubSlug ||
      payload.committeeSlug ||
      payload.clubName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') ||
      'student-club'
    const normalizedPayload: PortfolioPayload = {
      ...payload,
      clubSlug: resolvedSlug,
      committeeSlug: payload.committeeSlug || resolvedSlug,
    }

    if (env.DB) {
      await ensureTable(env.DB)
      await env.DB.prepare(
        `INSERT INTO club_portfolios (
          id, college_slug, committee_slug, club_slug, club_name, domain_tag,
          lead_name, contact_email, contact_phone, event_title, event_schedule,
          expected_footfall, target_audience, sponsorship_tiers_json,
          past_track_record, deck_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          college_slug = excluded.college_slug,
          committee_slug = excluded.committee_slug,
          club_slug = excluded.club_slug,
          club_name = excluded.club_name,
          domain_tag = excluded.domain_tag,
          lead_name = excluded.lead_name,
          contact_email = excluded.contact_email,
          contact_phone = excluded.contact_phone,
          event_title = excluded.event_title,
          event_schedule = excluded.event_schedule,
          expected_footfall = excluded.expected_footfall,
          target_audience = excluded.target_audience,
          sponsorship_tiers_json = excluded.sponsorship_tiers_json,
          past_track_record = excluded.past_track_record,
          deck_url = excluded.deck_url,
          updated_at = excluded.updated_at`,
      )
        .bind(
          normalizedPayload.id,
          normalizedPayload.collegeSlug,
          normalizedPayload.committeeSlug,
          normalizedPayload.clubSlug ?? resolvedSlug,
          normalizedPayload.clubName,
          normalizedPayload.domainTag ?? null,
          normalizedPayload.leadName,
          normalizedPayload.contactEmail,
          normalizedPayload.contactPhone,
          normalizedPayload.eventTitle,
          normalizedPayload.eventSchedule,
          normalizedPayload.expectedFootfall,
          normalizedPayload.targetAudience,
          JSON.stringify(normalizedPayload.sponsorshipTiers ?? []),
          normalizedPayload.pastTrackRecord ?? null,
          normalizedPayload.deckUrl ?? null,
          normalizedPayload.createdAt,
          normalizedPayload.updatedAt,
        )
        .run()

      return jsonResponse({ persisted: true, portfolio: normalizedPayload })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioPayload[] | null) ??
        []
      const next = [
        normalizedPayload,
        ...stored.filter((item) => item.id !== normalizedPayload.id),
      ]
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse({ persisted: true, portfolio: normalizedPayload })
    }

    return jsonResponse({ persisted: false, portfolio: normalizedPayload })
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
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioPayload[] | null) ??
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
    if (url.pathname === '/api/portfolios') {
      return handlePortfoliosApi(request, env)
    }

    return env.ASSETS.fetch(request)
  },
}
