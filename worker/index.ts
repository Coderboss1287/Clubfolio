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

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void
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
  ADMIN_EMAIL?: string
}

interface PortfolioRow {
  id: string
  college_slug: string
  college_id?: string | null
  college_name?: string | null
  committee_slug: string
  club_slug?: string | null
  club_name: string
  normalized_club_name?: string | null
  domain_tag?: string | null
  owner_email?: string | null
  lead_name: string
  contact_email: string
  contact_phone: string
  event_title: string
  event_schedule: string
  event_start_date?: string | null
  event_end_date?: string | null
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
  collegeId: string
  collegeSlug: string
  collegeName: string
  committeeSlug: string
  clubSlug: string
  clubName: string
  domainTag?: string
  ownerEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  eventStartDate?: string
  eventEndDate?: string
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
  collegeId: string
  collegeSlug: string
  collegeName: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  createdAt: string
  updatedAt: string
}

interface PortfolioUnlocked extends PortfolioStored {
  headName: string
  headEmail: string
  headPhone: string
  eventDates: string
  pastSponsors: string
  brochureUrl: string
}

interface UpdatePortfolioRequest {
  id: string
  collegeId?: string
  collegeSlug: string
  collegeName?: string
  clubName: string
  domainTag?: string
  sessionEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventTitle: string
  eventSchedule: string
  eventStartDate?: string
  eventEndDate?: string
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

const COLLEGES_CATALOG: ReadonlyArray<{ id: string; name: string }> = [
  { id: 'sies-gst', name: 'SIES Graduate School of Technology (SIES GST)' },
  {
    id: 'dyp-rait',
    name: 'Ramrao Adik Institute of Technology (DY Patil University)',
  },
  { id: 'pillai-pce', name: 'Pillai College of Engineering (PCE)' },
  {
    id: 'bvcoe-nm',
    name: 'Bharati Vidyapeeth College of Engineering (BVCOE)',
  },
  {
    id: 'fcrit-vashi',
    name: 'Fr. C. Rodrigues Institute of Technology (FCRIT)',
  },
  { id: 'terna-nerul', name: 'Terna Engineering College' },
  { id: 'mgm-kamothe', name: "MGM's College of Engineering and Technology" },
  { id: 'dmce-airoli', name: 'Datta Meghe College of Engineering (DMCE)' },
  {
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay (IIT Bombay)',
  },
  {
    id: 'vjti-matunga',
    name: 'Veermata Jijabai Technological Institute (VJTI)',
  },
  {
    id: 'nmims-vileparle',
    name: "SVKM's NMIMS Mukesh Patel School of Technology",
  },
  {
    id: 'djsce-vileparle',
    name: 'Dwarkadas J. Sanghvi College of Engineering (DJSCE)',
  },
  {
    id: 'spit-andheri',
    name: 'Sardar Patel Institute of Technology (SPIT)',
  },
  {
    id: 'kjsce-vidyavihar',
    name: 'K. J. Somaiya College of Engineering (KJSCE)',
  },
  { id: 'tsec-bandra', name: 'Thadomal Shahani Engineering College (TSEC)' },
  { id: 'xaviers-mumbai', name: "St. Xavier's College" },
  { id: 'coep-pune', name: 'COEP Technological University' },
  {
    id: 'pict-pune',
    name: 'Pune Institute of Computer Technology (PICT)',
  },
  { id: 'vit-pune', name: 'Vishwakarma Institute of Technology (VIT)' },
  { id: 'mit-wpu', name: 'MIT World Peace University (MIT-WPU)' },
  { id: 'sit-pune', name: 'Symbiosis Institute of Technology (SIT)' },
  {
    id: 'pccoe-pune',
    name: 'Pimpri Chinchwad College of Engineering (PCCOE)',
  },
  {
    id: 'cummins-pune',
    name: "MKSSS's Cummins College of Engineering for Women",
  },
  { id: 'fergusson-pune', name: 'Fergusson College' },
]

const LEGACY_COLLEGE_ID_MAP: Record<string, string> = {
  'dy-patil': 'dyp-rait',
  'pillai-college': 'pillai-pce',
  'bharati-vidyapeeth': 'bvcoe-nm',
  'vjti-mumbai': 'vjti-matunga',
  'nmims-mumbai': 'nmims-vileparle',
  'djsce-mumbai': 'djsce-vileparle',
  'spit-mumbai': 'spit-andheri',
  'kjsce-mumbai': 'kjsce-vidyavihar',
  'tsec-mumbai': 'tsec-bandra',
  'st-xaviers-mumbai': 'xaviers-mumbai',
}

function resolveCollegeIdentity(
  rawId?: string | null,
  rawName?: string | null,
): { collegeId: string; collegeSlug: string; collegeName: string } {
  const cleanId = (rawId ?? '').trim()
  const lowerId = cleanId.toLowerCase()
  const mappedId = LEGACY_COLLEGE_ID_MAP[lowerId] ?? lowerId
  const cleanName = (rawName ?? '').trim()
  const lowerName = cleanName.toLowerCase()

  const matchById = COLLEGES_CATALOG.find((c) => c.id === mappedId)
  if (matchById) {
    return {
      collegeId: matchById.id,
      collegeSlug: matchById.id,
      collegeName: matchById.name,
    }
  }

  if (lowerName) {
    const matchByName = COLLEGES_CATALOG.find(
      (c) => c.name.toLowerCase() === lowerName,
    )
    if (matchByName) {
      return {
        collegeId: matchByName.id,
        collegeSlug: matchByName.id,
        collegeName: matchByName.name,
      }
    }
  }

  return {
    collegeId: cleanId,
    collegeSlug: cleanId,
    collegeName: cleanName || cleanId,
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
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
  const college = resolveCollegeIdentity(
    item.collegeId || item.collegeSlug,
    item.collegeName,
  )
  return {
    id: item.id,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    clubSlug: item.clubSlug,
    committeeSlug: item.committeeSlug,
    clubName: item.clubName,
    domainTag: item.domainTag,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

function toUnlockedPortfolio(item: PortfolioStored): PortfolioUnlocked {
  const college = resolveCollegeIdentity(
    item.collegeId || item.collegeSlug,
    item.collegeName,
  )
  return {
    ...item,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    ownerEmail: normalizeName(item.ownerEmail || item.contactEmail),
    headName: item.leadName,
    headEmail: item.contactEmail,
    headPhone: item.contactPhone,
    eventDates: item.eventSchedule,
    pastSponsors: item.pastTrackRecord ?? '',
    brochureUrl: item.deckUrl ?? '',
  }
}

function canEmailEditClub(existing: PortfolioStored, email: string): boolean {
  const clean = normalizeName(email)
  if (!clean) return false
  return (
    normalizeName(existing.ownerEmail ?? '') === clean ||
    normalizeName(existing.contactEmail ?? '') === clean
  )
}

async function ensureTable(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS club_portfolios (
      id TEXT PRIMARY KEY,
      college_slug TEXT NOT NULL,
      college_id TEXT,
      college_name TEXT,
      committee_slug TEXT NOT NULL,
      club_slug TEXT,
      club_name TEXT NOT NULL,
      normalized_club_name TEXT,
      domain_tag TEXT,
      owner_email TEXT,
      lead_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      passcode TEXT NOT NULL DEFAULT '',
      event_title TEXT NOT NULL,
      event_schedule TEXT NOT NULL,
      event_start_date TEXT,
      event_end_date TEXT,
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
    'ALTER TABLE club_portfolios ADD COLUMN college_id TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN college_name TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN club_slug TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN normalized_club_name TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN domain_tag TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN owner_email TEXT;',
    "ALTER TABLE club_portfolios ADD COLUMN passcode TEXT NOT NULL DEFAULT '';",
    'ALTER TABLE club_portfolios ADD COLUMN event_start_date TEXT;',
    'ALTER TABLE club_portfolios ADD COLUMN event_end_date TEXT;',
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

  const college = resolveCollegeIdentity(
    row.college_id || row.college_slug,
    row.college_name,
  )

  return {
    id: row.id,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    committeeSlug: row.committee_slug,
    clubSlug: row.club_slug ?? row.committee_slug,
    clubName: row.club_name,
    domainTag: row.domain_tag ?? undefined,
    ownerEmail: normalizeName(row.owner_email || row.contact_email),
    leadName: row.lead_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    eventTitle: row.event_title,
    eventSchedule: row.event_schedule,
    eventStartDate: row.event_start_date ?? undefined,
    eventEndDate: row.event_end_date ?? undefined,
    expectedFootfall: row.expected_footfall,
    targetAudience: row.target_audience,
    sponsorshipTiers: tiers,
    pastTrackRecord: row.past_track_record ?? undefined,
    deckUrl: row.deck_url ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function matchesCollegeFilter(item: PortfolioStored, collegeQuery: string): boolean {
  const clean = normalizeName(collegeQuery)
  if (!clean) return true
  const resolvedQuery = resolveCollegeIdentity(collegeQuery, collegeQuery)
  return (
    normalizeName(item.collegeId) === clean ||
    normalizeName(item.collegeSlug) === clean ||
    normalizeName(item.collegeId) === normalizeName(resolvedQuery.collegeId) ||
    normalizeName(item.collegeName) === clean
  )
}

function filterList(
  items: PortfolioStored[],
  college: string | null,
  club: string | null,
): PortfolioStored[] {
  return items.filter((item) => {
    if (college && !matchesCollegeFilter(item, college)) return false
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

async function handleClaimPortfolioEdit(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const body = (await request.json()) as { id?: string; email?: string }
  const cleanEmail = normalizeName(body?.email ?? '')
  if (!body?.id || !cleanEmail) {
    return jsonResponse(
      {
        persisted: true,
        verified: false,
        error: 'Only the registered Club Head email can edit this club portfolio.',
      },
      403,
    )
  }

  if (env.DB) {
    await ensureTable(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT * FROM club_portfolios WHERE id = ? LIMIT 1',
    )
      .bind(body.id)
      .all<PortfolioRow>()

    const existing = results[0] ? rowToStored(results[0]) : undefined
    if (!existing) {
      return jsonResponse(
        { persisted: true, verified: false, error: 'Club record not found.' },
        404,
      )
    }

    if (!canEmailEditClub(existing, cleanEmail)) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Only the registered Club Head email can edit this club portfolio.',
        },
        403,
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
      return jsonResponse(
        { persisted: true, verified: false, error: 'Club record not found.' },
        404,
      )
    }
    if (!canEmailEditClub(existing, cleanEmail)) {
      return jsonResponse(
        {
          persisted: true,
          verified: false,
          error: 'Only the registered Club Head email can edit this club portfolio.',
        },
        403,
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

async function handlePortfoliosApi(
  request: Request,
  env: Env,
  pathId?: string,
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)
  const college = url.searchParams.get('college')
  const club = url.searchParams.get('club')
  const deleteId = pathId || url.searchParams.get('id')

  if (request.method === 'GET') {
    if (env.DB) {
      await ensureTable(env.DB)
      const conditions: string[] = []
      const bindings: unknown[] = []
      if (college) {
        const resolved = resolveCollegeIdentity(college, college)
        conditions.push(
          "(college_slug = ? OR college_id = ? OR LOWER(TRIM(COALESCE(college_name, ''))) = ?)",
        )
        bindings.push(
          resolved.collegeId,
          resolved.collegeId,
          normalizeName(resolved.collegeName),
        )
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
    const resolvedCollege = resolveCollegeIdentity(
      payload?.collegeId || payload?.collegeSlug,
      payload?.collegeName,
    )
    if (!payload?.id || !resolvedCollege.collegeId || !payload?.clubName) {
      return jsonResponse({ error: 'Invalid portfolio payload.' }, 400)
    }

    const resolvedSlug =
      payload.clubSlug?.trim() ||
      payload.committeeSlug?.trim() ||
      slugifyName(payload.clubName)
    const normalizedClubName = normalizeName(payload.clubName)
    const now = new Date().toISOString()
    const ownerEmail = normalizeName(payload.ownerEmail || payload.contactEmail || '')

    const normalizedRecord: PortfolioStored = {
      id: payload.id,
      collegeId: resolvedCollege.collegeId,
      collegeSlug: resolvedCollege.collegeSlug,
      collegeName: resolvedCollege.collegeName,
      committeeSlug: payload.committeeSlug?.trim() || resolvedSlug,
      clubSlug: resolvedSlug,
      clubName: payload.clubName.trim(),
      domainTag: payload.domainTag,
      ownerEmail,
      leadName: payload.leadName ?? '',
      contactEmail: (payload.contactEmail ?? '').trim(),
      contactPhone: (payload.contactPhone ?? '').trim(),
      eventTitle: payload.eventTitle ?? '',
      eventSchedule: payload.eventSchedule ?? '',
      eventStartDate: payload.eventStartDate,
      eventEndDate: payload.eventEndDate,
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
         WHERE (college_slug = ? OR college_id = ?)
           AND (normalized_club_name = ? OR LOWER(TRIM(club_name)) = ?)
         LIMIT 1`,
      )
        .bind(
          normalizedRecord.collegeId,
          normalizedRecord.collegeId,
          normalizedClubName,
          normalizedClubName,
        )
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
          id, college_slug, college_id, college_name, committee_slug, club_slug,
          club_name, normalized_club_name, domain_tag, owner_email, lead_name,
          contact_email, contact_phone, passcode, event_title, event_schedule,
          event_start_date, event_end_date, expected_footfall, target_audience,
          sponsorship_tiers_json, past_track_record, deck_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          normalizedRecord.id,
          normalizedRecord.collegeSlug,
          normalizedRecord.collegeId,
          normalizedRecord.collegeName,
          normalizedRecord.committeeSlug,
          normalizedRecord.clubSlug,
          normalizedRecord.clubName,
          normalizedClubName,
          normalizedRecord.domainTag ?? null,
          ownerEmail || null,
          normalizedRecord.leadName,
          normalizedRecord.contactEmail,
          normalizedRecord.contactPhone,
          '',
          normalizedRecord.eventTitle,
          normalizedRecord.eventSchedule,
          normalizedRecord.eventStartDate ?? null,
          normalizedRecord.eventEndDate ?? null,
          normalizedRecord.expectedFootfall,
          normalizedRecord.targetAudience,
          JSON.stringify(normalizedRecord.sponsorshipTiers),
          normalizedRecord.pastTrackRecord ?? null,
          normalizedRecord.deckUrl ?? null,
          normalizedRecord.createdAt,
          normalizedRecord.updatedAt,
        )
        .run()

      scheduleRegistrationAlert(ctx, env, {
        kind: 'club',
        subjectName: normalizedRecord.clubName,
        detailLabel: normalizedRecord.collegeName,
      })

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
          (item.collegeId || item.collegeSlug) === normalizedRecord.collegeId &&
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

      scheduleRegistrationAlert(ctx, env, {
        kind: 'club',
        subjectName: normalizedRecord.clubName,
        detailLabel: normalizedRecord.collegeName,
      })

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
    const targetId = pathId || body?.id
    const resolvedCollege = resolveCollegeIdentity(
      body?.collegeId || body?.collegeSlug,
      body?.collegeName,
    )
    if (!targetId || !resolvedCollege.collegeId || !body?.clubName) {
      return jsonResponse({ error: 'Invalid update payload.' }, 400)
    }

    const sessionEmail = normalizeName(body.sessionEmail ?? '')
    const cleanClubName = body.clubName.trim()
    const normalizedClubName = normalizeName(cleanClubName)
    const nextClubSlug = slugifyName(cleanClubName)
    const now = new Date().toISOString()

    if (env.DB) {
      await ensureTable(env.DB)
      const { results } = await env.DB.prepare(
        'SELECT * FROM club_portfolios WHERE id = ? LIMIT 1',
      )
        .bind(targetId)
        .all<PortfolioRow>()

      const existing = results[0] ? rowToStored(results[0]) : undefined
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }

      if (!canEmailEditClub(existing, sessionEmail)) {
        return jsonResponse(
          { error: 'Only the registered Club Head email can edit this club portfolio.' },
          403,
        )
      }

      const { results: dupOther } = await env.DB.prepare(
        `SELECT * FROM club_portfolios
         WHERE id != ?
           AND (college_slug = ? OR college_id = ?)
           AND (normalized_club_name = ? OR LOWER(TRIM(club_name)) = ?)
         LIMIT 1`,
      )
        .bind(
          targetId,
          resolvedCollege.collegeId,
          resolvedCollege.collegeId,
          normalizedClubName,
          normalizedClubName,
        )
        .all<PortfolioRow>()

      if (dupOther.length > 0) {
        return jsonResponse(
          {
            error: 'Another club with this name is already registered under the selected college.',
            code: 'DUPLICATE_CLUB',
          },
          409,
        )
      }

      const nextContactEmail = (body.contactEmail ?? existing.contactEmail).trim()
      const nextOwnerEmail = normalizeName(
        existing.ownerEmail || nextContactEmail || sessionEmail,
      )

      const updated: PortfolioStored = {
        ...existing,
        collegeId: resolvedCollege.collegeId,
        collegeSlug: resolvedCollege.collegeSlug,
        collegeName: resolvedCollege.collegeName,
        clubSlug: nextClubSlug,
        committeeSlug: nextClubSlug,
        clubName: cleanClubName,
        domainTag: body.domainTag ?? existing.domainTag,
        ownerEmail: nextOwnerEmail,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: nextContactEmail,
        contactPhone: (body.contactPhone ?? existing.contactPhone).trim(),
        eventTitle: body.eventTitle ?? existing.eventTitle,
        eventSchedule: body.eventSchedule ?? existing.eventSchedule,
        eventStartDate: body.eventStartDate ?? existing.eventStartDate,
        eventEndDate: body.eventEndDate ?? existing.eventEndDate,
        expectedFootfall: body.expectedFootfall ?? existing.expectedFootfall,
        targetAudience: body.targetAudience ?? existing.targetAudience,
        sponsorshipTiers: body.sponsorshipTiers ?? existing.sponsorshipTiers,
        pastTrackRecord: body.pastTrackRecord,
        deckUrl: body.deckUrl,
        updatedAt: now,
      }

      await env.DB.prepare(
        `UPDATE club_portfolios SET
          college_slug = ?,
          college_id = ?,
          college_name = ?,
          committee_slug = ?,
          club_slug = ?,
          club_name = ?,
          normalized_club_name = ?,
          domain_tag = ?,
          owner_email = ?,
          lead_name = ?,
          contact_email = ?,
          contact_phone = ?,
          event_title = ?,
          event_schedule = ?,
          event_start_date = ?,
          event_end_date = ?,
          expected_footfall = ?,
          target_audience = ?,
          sponsorship_tiers_json = ?,
          past_track_record = ?,
          deck_url = ?,
          updated_at = ?
         WHERE id = ?`,
      )
        .bind(
          updated.collegeSlug,
          updated.collegeId,
          updated.collegeName,
          updated.committeeSlug,
          updated.clubSlug,
          updated.clubName,
          normalizedClubName,
          updated.domainTag ?? null,
          updated.ownerEmail ?? null,
          updated.leadName,
          updated.contactEmail,
          updated.contactPhone,
          updated.eventTitle,
          updated.eventSchedule,
          updated.eventStartDate ?? null,
          updated.eventEndDate ?? null,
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
      const existing = stored.find((item) => item.id === targetId)
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }
      if (!canEmailEditClub(existing, sessionEmail)) {
        return jsonResponse(
          { error: 'Only the registered Club Head email can edit this club portfolio.' },
          403,
        )
      }

      const nextContactEmail = (body.contactEmail ?? existing.contactEmail).trim()
      const nextOwnerEmail = normalizeName(
        existing.ownerEmail || nextContactEmail || sessionEmail,
      )

      const updated: PortfolioStored = {
        ...existing,
        collegeId: resolvedCollege.collegeId,
        collegeSlug: resolvedCollege.collegeSlug,
        collegeName: resolvedCollege.collegeName,
        clubSlug: nextClubSlug,
        committeeSlug: nextClubSlug,
        clubName: cleanClubName,
        domainTag: body.domainTag ?? existing.domainTag,
        ownerEmail: nextOwnerEmail,
        leadName: body.leadName ?? existing.leadName,
        contactEmail: nextContactEmail,
        contactPhone: (body.contactPhone ?? existing.contactPhone).trim(),
        eventTitle: body.eventTitle ?? existing.eventTitle,
        eventSchedule: body.eventSchedule ?? existing.eventSchedule,
        eventStartDate: body.eventStartDate ?? existing.eventStartDate,
        eventEndDate: body.eventEndDate ?? existing.eventEndDate,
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
  async fetch(
    request: Request,
    env: Env,
    ctx?: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/admin/directory') {
      return handleAdminDirectory(request, env)
    }
    if (url.pathname === '/api/admin/logout') {
      return handleAdminLogout(request)
    }
    if (url.pathname === '/api/auth/oauth/google') {
      return handleGoogleOAuthStart(request, env)
    }
    if (url.pathname === '/api/auth/oauth/google/callback') {
      return handleGoogleOAuthCallback(request, env, ctx)
    }
    if (url.pathname === '/api/brand-offers/mine') {
      return handleMyBrandOffer(request, env)
    }
    if (url.pathname === '/api/brand-offers') {
      return handleBrandOffersApi(request, env, ctx)
    }
    if (url.pathname === '/api/brand-pitches') {
      return handleBrandPitchesApi(request, env, ctx)
    }
    if (url.pathname === '/api/portfolios/mine') {
      return handleMyPortfolios(request, env)
    }
    if (url.pathname === '/api/portfolios/claim-edit') {
      return handleClaimPortfolioEdit(request, env)
    }
    if (url.pathname === '/api/portfolios') {
      return handlePortfoliosApi(request, env, undefined, ctx)
    }
    if (url.pathname.startsWith('/api/portfolios/')) {
      const pathId = decodeURIComponent(
        url.pathname.slice('/api/portfolios/'.length),
      )
      if (pathId) {
        return handlePortfoliosApi(request, env, pathId, ctx)
      }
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

type OAuthRole = 'brand' | 'club' | 'admin'
type OAuthProvider = 'google'

interface OAuthStatePayload {
  role: OAuthRole
  provider: OAuthProvider
  campus?: string
  exp: number
}

const AUTH_USERS_KV_KEY = 'clubfolio_auth_users_v2'
const ADMIN_COOKIE_NAME = 'cf_admin_session'
const ADMIN_SESSION_MAX_AGE_SEC = 604800

const PERSONAL_EMAIL_DOMAINS = new Set<string>([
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

function getAllowedAdmins(env: Env): string[] {
  return (env.ADMIN_EMAIL || 'clubfolio01@gmail.com')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

function inferBrandDetails(email: string, fallbackName: string): {
  companyName: string
  accountType: 'corporate' | 'standard'
} {
  const domain = (email.split('@')[1] || '').trim().toLowerCase()
  if (!domain || PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return {
      companyName: fallbackName,
      accountType: 'standard',
    }
  }
  const primary = domain.split('.')[0] || fallbackName
  const companyName =
    primary.length > 0
      ? primary.charAt(0).toUpperCase() + primary.slice(1)
      : fallbackName
  return {
    companyName,
    accountType: 'corporate',
  }
}

async function sendRegistrationAlertEmail(
  env: Env,
  alert: { kind: 'club' | 'brand'; subjectName: string; detailLabel: string },
): Promise<void> {
  const apiKey = (env.RESEND_API_KEY || '').trim()
  if (!apiKey) return

  const heading =
    alert.kind === 'club'
      ? `New Club Registered: ${alert.subjectName}`
      : `New Brand Signed Up: ${alert.subjectName}`
  const summaryLine =
    alert.kind === 'club'
      ? `College ID: ${alert.detailLabel}`
      : `Account Type: ${alert.detailLabel}`

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'ClubFolio <onboarding@resend.dev>',
        to: ['clubfolio01@gmail.com'],
        subject: heading,
        html: `<p><strong>${heading}</strong></p><p>${summaryLine}</p><p><a href="https://clubfolio1.dhruvsawangikar1287.workers.dev/admin">Open Admin Directory</a></p>`,
      }),
    })
  } catch {
    // Non-blocking: ignore notification errors
  }
}

function scheduleRegistrationAlert(
  ctx: ExecutionContext | undefined,
  env: Env,
  alert: { kind: 'club' | 'brand'; subjectName: string; detailLabel: string },
): void {
  if (!(env.RESEND_API_KEY || '').trim()) return
  const task = sendRegistrationAlertEmail(env, alert)
  if (ctx) {
    ctx.waitUntil(task)
  } else {
    void task
  }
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

function normalizeRoleParam(value: string | null): OAuthRole {
  if (value === 'club') return 'club'
  if (value === 'admin') return 'admin'
  return 'brand'
}

function buildRedirectResponse(
  location: string,
  setCookieHeader?: string,
): Response {
  const headers = new Headers({ Location: location })
  if (setCookieHeader) {
    headers.set('Set-Cookie', setCookieHeader)
  }
  return new Response(null, { status: 302, headers })
}

function buildLoginRedirect(
  origin: string,
  role: OAuthRole,
  params: Record<string, string | undefined | null>,
  setCookieHeader?: string,
): Response {
  const pathname = role === 'admin' ? '/admin' : `/${role}/login`
  const target = new URL(pathname, origin)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      target.searchParams.set(key, value)
    }
  }
  return buildRedirectResponse(target.toString(), setCookieHeader)
}

async function getAdminCookieKey(env: Env): Promise<CryptoKey> {
  const secret =
    (env.GOOGLE_CLIENT_SECRET || '').trim() ||
    (env.OAUTH_STATE_SECRET || '').trim() ||
    'clubfolio-admin-fallback'
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function signAdminSessionToken(env: Env, email: string): Promise<string> {
  const payload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + ADMIN_SESSION_MAX_AGE_SEC * 1000,
  }
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)))
  const key = await getAdminCookieKey(env)
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)),
  )
  return `${encoded}.${base64UrlEncode(sig)}`
}

function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null
  const prefix = `${name}=`
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length)
    }
  }
  return null
}

async function verifyAdminSessionFromRequest(
  request: Request,
  env: Env,
): Promise<string | null> {
  const token = parseCookieValue(request.headers.get('Cookie'), ADMIN_COOKIE_NAME)
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  try {
    const key = await getAdminCookieKey(env)
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(sig),
      new TextEncoder().encode(encoded),
    )
    if (!ok) return null
    const decoded = new TextDecoder().decode(base64UrlDecode(encoded))
    const parsed = JSON.parse(decoded) as { email?: string; exp?: number }
    const email = (parsed.email ?? '').trim().toLowerCase()
    if (!email || !parsed.exp || Date.now() > Number(parsed.exp)) {
      return null
    }
    const allowedAdmins = getAllowedAdmins(env)
    return allowedAdmins.includes(email) ? email : null
  } catch {
    return null
  }
}

function buildAdminSetCookieHeader(token: string): string {
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${ADMIN_SESSION_MAX_AGE_SEC}`
}

async function getOAuthStateKey(env: Env): Promise<CryptoKey> {
  const secret =
    (env.OAUTH_STATE_SECRET || '').trim() ||
    (env.GOOGLE_CLIENT_SECRET || '').trim() ||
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
    const resolvedRole: OAuthRole =
      parsed.role === 'club'
        ? 'club'
        : parsed.role === 'admin'
          ? 'admin'
          : 'brand'
    return {
      role: resolvedRole,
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
): Promise<{ user: AuthUserRecord; isNewBrand: boolean }> {
  const email = input.email.trim().toLowerCase()
  const name = input.name.trim() || email.split('@')[0] || 'User'
  const createdAt = Date.now()
  const brandMeta =
    input.role === 'brand'
      ? inferBrandDetails(email, name)
      : { companyName: null, accountType: null }

  if (env.DB) {
    await ensureAuthTables(env.DB)
    const { results: existingRows } = await env.DB.prepare(
      'SELECT email, role FROM auth_users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<{ email: string; role: string }>()
    const isNewBrand = input.role === 'brand' && existingRows.length === 0

    await env.DB.prepare(
      `INSERT INTO auth_users (
         email, name, role, provider, company_name, account_type, created_at
       )
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = excluded.name,
         role = excluded.role,
         provider = excluded.provider,
         company_name = COALESCE(NULLIF(auth_users.company_name, ''), excluded.company_name),
         account_type = COALESCE(NULLIF(auth_users.account_type, ''), excluded.account_type)`,
    )
      .bind(
        email,
        name,
        input.role,
        input.provider,
        brandMeta.companyName,
        brandMeta.accountType,
        createdAt,
      )
      .run()

    const { results } = await env.DB.prepare(
      'SELECT * FROM auth_users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<AuthUserRecord>()
    if (results[0]) {
      return { user: results[0], isNewBrand }
    }
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    const existing = users.find((u) => u.email === email)
    const isNewBrand = input.role === 'brand' && !existing
    const record: AuthUserRecord = {
      email,
      name,
      role: input.role,
      provider: input.provider,
      college_id: existing?.college_id ?? null,
      college_name: existing?.college_name ?? null,
      company_name: existing?.company_name ?? brandMeta.companyName,
      role_title: existing?.role_title ?? null,
      brand_link: existing?.brand_link ?? null,
      account_type: existing?.account_type ?? brandMeta.accountType,
      created_at: existing?.created_at ?? createdAt,
    }
    const nextUsers = [record, ...users.filter((u) => u.email !== email)]
    await env.PORTFOLIOS_KV.put(AUTH_USERS_KV_KEY, JSON.stringify(nextUsers))
    return { user: record, isNewBrand }
  }

  return {
    user: {
      email,
      name,
      role: input.role,
      provider: input.provider,
      college_id: null,
      college_name: null,
      company_name: brandMeta.companyName,
      role_title: null,
      brand_link: null,
      account_type: brandMeta.accountType,
      created_at: createdAt,
    },
    isNewBrand: input.role === 'brand',
  }
}

function redirectAfterOAuth(
  origin: string,
  role: OAuthRole,
  provider: OAuthProvider,
  user: AuthUserRecord,
  campus?: string,
  setCookieHeader?: string,
  adminAllowed?: boolean,
): Response {
  if (role === 'admin') {
    const target = new URL('/admin', origin)
    if (!adminAllowed) {
      target.searchParams.set('denied', '1')
    }
    return buildRedirectResponse(target.toString(), setCookieHeader)
  }

  return buildLoginRedirect(
    origin,
    role,
    {
      oauth: '1',
      provider,
      email: user.email,
      name: user.name,
      campus,
    },
    setCookieHeader,
  )
}

async function handleGoogleOAuthStart(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const role = normalizeRoleParam(url.searchParams.get('role'))
  const campus = url.searchParams.get('campus') || undefined
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim()

  if (!clientId) {
    return buildLoginRedirect(url.origin, role, {
      error: 'Google OAuth secret not configured',
      campus,
    })
  }

  const state = campus
    ? await signOAuthState(env, {
        role,
        provider: 'google',
        campus,
        exp: Date.now() + 15 * 60 * 1000,
      })
    : role

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  authUrl.searchParams.set('client_id', clientId)
  authUrl.searchParams.set('redirect_uri', `${url.origin}/api/auth/oauth/google/callback`)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', 'openid email profile')
  authUrl.searchParams.set('prompt', 'select_account')
  authUrl.searchParams.set('state', state)

  return Response.redirect(authUrl.toString(), 302)
}

async function handleGoogleOAuthCallback(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)
  const rawState = url.searchParams.get('state')
  const stateData =
    rawState === 'club' || rawState === 'brand' || rawState === 'admin'
      ? { role: rawState as OAuthRole, provider: 'google' as const, campus: undefined }
      : await verifyOAuthState(env, rawState)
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
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim()
  const clientSecret = (env.GOOGLE_CLIENT_SECRET || '').trim()
  if (!stateData || !code || !clientId || !clientSecret) {
    return buildLoginRedirect(url.origin, role, {
      error: !clientId || !clientSecret
        ? 'Google OAuth secret not configured'
        : 'Google authentication could not be verified. Please try again.',
      campus,
    })
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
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

    const normalizedEmail = profile.email.trim().toLowerCase()
    const allowedAdmins = getAllowedAdmins(env)
    const isAllowedAdmin = allowedAdmins.includes(normalizedEmail)
    const setCookieHeader = isAllowedAdmin
      ? buildAdminSetCookieHeader(await signAdminSessionToken(env, normalizedEmail))
      : undefined

    const { user, isNewBrand } = await upsertOAuthUser(env, {
      email: normalizedEmail,
      name: profile.name || normalizedEmail.split('@')[0] || 'User',
      role,
      provider: 'google',
    })

    if (isNewBrand) {
      scheduleRegistrationAlert(ctx, env, {
        kind: 'brand',
        subjectName: user.company_name || user.name,
        detailLabel: `${user.account_type || 'standard'} account`,
      })
    }

    return redirectAfterOAuth(
      url.origin,
      role,
      'google',
      user,
      campus,
      setCookieHeader,
      isAllowedAdmin,
    )
  } catch {
    return buildLoginRedirect(url.origin, role, {
      error: 'Unexpected error during Google authentication. Please try again.',
      campus,
    })
  }
}

async function handleAdminLogout(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
      'Cache-Control': 'no-store',
    },
  })
}

async function handleAdminDirectory(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const adminEmail = await verifyAdminSessionFromRequest(request, env)
  if (!adminEmail) {
    return jsonResponse({ error: 'Admin access denied' }, 403)
  }

  const clubs: Array<Record<string, unknown>> = []
  const brands: Array<Record<string, unknown>> = []
  const inquiries: Array<Record<string, unknown>> = []
  const brandOffers: Array<BrandOfferStored | Record<string, unknown>> = []
  const clubPitches: Array<ClubPitchStored | Record<string, unknown>> = []

  if (env.DB) {
    const { results: tableRows } = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type='table'",
    ).all<{ name: string }>()
    const tableSet = new Set(tableRows.map((t) => t.name))

    if (tableSet.has('club_portfolios')) {
      const { results: rows } = await env.DB.prepare(
        'SELECT * FROM club_portfolios ORDER BY updated_at DESC',
      ).all<Record<string, unknown>>()

      for (const row of rows) {
        let tiers: unknown[] = []
        const rawTiers = row.sponsorship_tiers_json
        if (typeof rawTiers === 'string' && rawTiers.trim()) {
          try {
            const parsed = JSON.parse(rawTiers) as unknown
            if (Array.isArray(parsed)) tiers = parsed
          } catch {
            tiers = []
          }
        }
        clubs.push({
          id: String(row.id ?? ''),
          collegeId: String(row.college_slug ?? ''),
          collegeName: String(row.college_slug ?? ''),
          city: '',
          clubName: String(row.club_name ?? ''),
          domainTag: String(row.domain_tag ?? ''),
          ownerEmail: String(row.owner_email ?? row.contact_email ?? ''),
          headName: String(row.lead_name ?? ''),
          headEmail: String(row.contact_email ?? ''),
          headPhone: String(row.contact_phone ?? ''),
          eventTitle: String(row.event_title ?? ''),
          eventDates: String(row.event_schedule ?? ''),
          expectedFootfall: Number(row.expected_footfall ?? 0),
          targetAudience: String(row.target_audience ?? ''),
          sponsorshipTiers: tiers,
          pastSponsors: String(row.past_track_record ?? ''),
          brochureUrl: String(row.deck_url ?? ''),
          createdAt: String(row.created_at ?? ''),
        })
      }
    }

    if (tableSet.has('auth_users')) {
      const { results: cols } = await env.DB.prepare(
        'PRAGMA table_info(auth_users)',
      ).all<{ name: string }>()
      const colSet = new Set(cols.map((c) => c.name))
      const roleFilter = colSet.has('role') ? "WHERE role = 'brand'" : ''
      const orderBy = colSet.has('created_at') ? 'ORDER BY created_at DESC' : ''
      const { results: brandRows } = await env.DB.prepare(
        `SELECT * FROM auth_users ${roleFilter} ${orderBy}`,
      ).all<Record<string, unknown>>()

      for (const row of brandRows) {
        brands.push({
          email: String(row.email ?? ''),
          name: String(row.name ?? ''),
          companyName: String(row.company_name ?? ''),
          roleTitle: String(row.role_title ?? ''),
          brandLink: String(row.brand_link ?? ''),
          accountType: String(row.account_type ?? 'standard'),
          createdAt: row.created_at ?? '',
        })
      }
    }

    const inquiryTableName = tableSet.has('brand_inquiries')
      ? 'brand_inquiries'
      : tableSet.has('inquiries')
        ? 'inquiries'
        : null
    if (inquiryTableName) {
      const { results: inquiryRows } = await env.DB.prepare(
        `SELECT * FROM ${inquiryTableName}`,
      ).all<Record<string, unknown>>()
      for (const row of inquiryRows) {
        inquiries.push(row)
      }
    }

    if (tableSet.has('brand_offers')) {
      const { results: offerRows } = await env.DB.prepare(
        'SELECT * FROM brand_offers ORDER BY updated_at DESC',
      ).all<BrandOfferRow>()
      for (const row of offerRows) {
        brandOffers.push({
          ...rowToBrandOffer(row),
          ownerEmail: row.owner_email,
        })
      }
    }

    if (tableSet.has('club_pitches')) {
      const { results: pitchRows } = await env.DB.prepare(
        'SELECT * FROM club_pitches ORDER BY created_at DESC',
      ).all<ClubPitchRow>()
      for (const row of pitchRows) {
        clubPitches.push({
          id: row.id,
          brandOfferId: row.brand_offer_id,
          brandName: row.brand_name,
          clubId: row.club_id,
          clubName: row.club_name,
          collegeName: row.college_name,
          clubEmail: row.club_email,
          message: row.message,
          createdAt: row.created_at,
        })
      }
    }

    return jsonResponse({
      adminEmail,
      clubs,
      brands,
      inquiries,
      brandOffers,
      clubPitches,
    })
  }

  if (env.PORTFOLIOS_KV) {
    const storedClubs =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
      []
    for (const item of storedClubs) {
      clubs.push({
        id: item.id,
        collegeId: item.collegeSlug,
        collegeName: item.collegeSlug,
        city: '',
        clubName: item.clubName,
        domainTag: item.domainTag ?? '',
        ownerEmail: item.ownerEmail ?? item.contactEmail,
        headName: item.leadName,
        headEmail: item.contactEmail,
        headPhone: item.contactPhone,
        eventTitle: item.eventTitle,
        eventDates: item.eventSchedule,
        expectedFootfall: item.expectedFootfall,
        targetAudience: item.targetAudience,
        sponsorshipTiers: item.sponsorshipTiers,
        pastSponsors: item.pastTrackRecord ?? '',
        brochureUrl: item.deckUrl ?? '',
        createdAt: item.createdAt,
      })
    }

    const storedUsers =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    for (const user of storedUsers.filter((u) => u.role === 'brand')) {
      brands.push({
        email: user.email,
        name: user.name,
        companyName: user.company_name ?? '',
        roleTitle: user.role_title ?? '',
        brandLink: user.brand_link ?? '',
        accountType: user.account_type ?? 'standard',
        createdAt: user.created_at,
      })
    }

    const storedOffers =
      ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
      []
    for (const offer of storedOffers) {
      brandOffers.push(offer)
    }

    const storedPitches =
      ((await env.PORTFOLIOS_KV.get(CLUB_PITCHES_KV_KEY, 'json')) as ClubPitchStored[] | null) ??
      []
    for (const pitch of storedPitches) {
      clubPitches.push(pitch)
    }
  }

  return jsonResponse({
    adminEmail,
    clubs,
    brands,
    inquiries,
    brandOffers,
    clubPitches,
  })
}

interface BrandOfferRow {
  id: string
  owner_email: string
  brand_name: string
  category: string
  contribution_type: string
  budget_range: string
  target_cities: string
  contribution_details: string
  deliverables: string
  updated_at: number
}

interface BrandOfferStored {
  id: string
  ownerEmail: string
  brandName: string
  category: string
  contributionType: string
  budgetRange: string
  targetCities: string[]
  contributionDetails: string
  deliverables: string
  updatedAt: number
}

interface ClubPitchRow {
  id: string
  brand_offer_id: string
  brand_name: string
  club_id: string
  club_name: string
  college_name: string
  club_email: string
  message: string
  created_at: number
}

interface ClubPitchStored {
  id: string
  brandOfferId: string
  brandName: string
  clubId: string
  clubName: string
  collegeName: string
  clubEmail: string
  message: string
  createdAt: number
}

const BRAND_OFFERS_KV_KEY = 'clubfolio_brand_offers_v1'
const CLUB_PITCHES_KV_KEY = 'clubfolio_club_pitches_v1'

async function ensureMarketplaceTables(db: D1Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS brand_offers (
      id TEXT PRIMARY KEY,
      owner_email TEXT UNIQUE NOT NULL,
      brand_name TEXT NOT NULL,
      category TEXT NOT NULL,
      contribution_type TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      target_cities TEXT NOT NULL,
      contribution_details TEXT NOT NULL,
      deliverables TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS club_pitches (
      id TEXT PRIMARY KEY,
      brand_offer_id TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      club_id TEXT NOT NULL,
      club_name TEXT NOT NULL,
      college_name TEXT NOT NULL,
      club_email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)
}

function parseCitiesString(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (Array.isArray(parsed)) {
      return parsed.map((c) => String(c)).filter(Boolean)
    }
  } catch {
    // Fallback comma-separated
  }
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function rowToBrandOffer(row: BrandOfferRow): Omit<BrandOfferStored, 'ownerEmail'> {
  return {
    id: row.id,
    brandName: row.brand_name,
    category: row.category,
    contributionType: row.contribution_type,
    budgetRange: row.budget_range,
    targetCities: parseCitiesString(row.target_cities),
    contributionDetails: row.contribution_details,
    deliverables: row.deliverables,
    updatedAt: Number(row.updated_at ?? 0),
  }
}

async function handleBrandOffersApi(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  if (request.method === 'GET') {
    if (env.DB) {
      await ensureMarketplaceTables(env.DB)
      const { results } = await env.DB.prepare(
        'SELECT * FROM brand_offers ORDER BY updated_at DESC',
      ).all<BrandOfferRow>()
      return jsonResponse({
        persisted: true,
        offers: results.map(rowToBrandOffer),
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
        []
      const publicOffers = stored
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map(({ ownerEmail: _omit, ...rest }) => rest)
      return jsonResponse({ persisted: true, offers: publicOffers })
    }

    return jsonResponse({ persisted: false, offers: [] })
  }

  if (request.method === 'POST') {
    const body = (await request.json()) as {
      ownerEmail?: string
      email?: string
      brandName?: string
      category?: string
      contributionType?: string
      budgetRange?: string
      targetCities?: string[]
      contributionDetails?: string
      deliverables?: string
    }

    const ownerEmail = normalizeName(body?.ownerEmail || body?.email || '')
    const brandName = (body?.brandName ?? '').trim()
    const category = (body?.category ?? '').trim()
    const contributionType = (body?.contributionType ?? '').trim()
    const budgetRange = (body?.budgetRange ?? '').trim()
    const targetCities = Array.isArray(body?.targetCities)
      ? body.targetCities.map((c) => String(c).trim()).filter(Boolean)
      : []
    const contributionDetails = (body?.contributionDetails ?? '').trim()
    const deliverables = (body?.deliverables ?? '').trim()

    if (
      !ownerEmail ||
      !brandName ||
      !category ||
      !contributionType ||
      !budgetRange ||
      targetCities.length === 0 ||
      !contributionDetails ||
      !deliverables
    ) {
      return jsonResponse(
        { ok: false, error: 'Please complete all required Brand Offer fields.' },
        400,
      )
    }

    const updatedAt = Date.now()
    const newId = `BO-${updatedAt.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

    if (env.DB) {
      await ensureMarketplaceTables(env.DB)
      const { results: existingRows } = await env.DB.prepare(
        'SELECT id FROM brand_offers WHERE owner_email = ? LIMIT 1',
      )
        .bind(ownerEmail)
        .all<{ id: string }>()
      const finalId = existingRows[0]?.id ?? newId

      await env.DB.prepare(
        `INSERT INTO brand_offers (
           id, owner_email, brand_name, category, contribution_type,
           budget_range, target_cities, contribution_details, deliverables, updated_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(owner_email) DO UPDATE SET
           brand_name = excluded.brand_name,
           category = excluded.category,
           contribution_type = excluded.contribution_type,
           budget_range = excluded.budget_range,
           target_cities = excluded.target_cities,
           contribution_details = excluded.contribution_details,
           deliverables = excluded.deliverables,
           updated_at = excluded.updated_at`,
      )
        .bind(
          finalId,
          ownerEmail,
          brandName,
          category,
          contributionType,
          budgetRange,
          JSON.stringify(targetCities),
          contributionDetails,
          deliverables,
          updatedAt,
        )
        .run()

      if (existingRows.length === 0) {
        scheduleRegistrationAlert(ctx, env, {
          kind: 'brand',
          subjectName: `${brandName} (Brand Offer)`,
          detailLabel: `${contributionType} · ${budgetRange}`,
        })
      }

      return jsonResponse({
        persisted: true,
        ok: true,
        offer: {
          id: finalId,
          brandName,
          category,
          contributionType,
          budgetRange,
          targetCities,
          contributionDetails,
          deliverables,
          updatedAt,
        },
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
        []
      const existing = stored.find((o) => normalizeName(o.ownerEmail) === ownerEmail)
      const finalId = existing?.id ?? newId
      const saved: BrandOfferStored = {
        id: finalId,
        ownerEmail,
        brandName,
        category,
        contributionType,
        budgetRange,
        targetCities,
        contributionDetails,
        deliverables,
        updatedAt,
      }
      await env.PORTFOLIOS_KV.put(
        BRAND_OFFERS_KV_KEY,
        JSON.stringify([
          saved,
          ...stored.filter((o) => normalizeName(o.ownerEmail) !== ownerEmail),
        ]),
      )
      const { ownerEmail: _omit, ...publicOffer } = saved
      return jsonResponse({ persisted: true, ok: true, offer: publicOffer })
    }

    return jsonResponse({ persisted: false, ok: true })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

async function handleMyBrandOffer(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const url = new URL(request.url)
  const email = normalizeName(url.searchParams.get('email') || '')
  if (!email) {
    return jsonResponse({ persisted: true, offer: null })
  }

  if (env.DB) {
    await ensureMarketplaceTables(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT * FROM brand_offers WHERE owner_email = ? LIMIT 1',
    )
      .bind(email)
      .all<BrandOfferRow>()
    return jsonResponse({
      persisted: true,
      offer: results[0] ? rowToBrandOffer(results[0]) : null,
    })
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
      []
    const found = stored.find((o) => normalizeName(o.ownerEmail) === email)
    if (!found) {
      return jsonResponse({ persisted: true, offer: null })
    }
    const { ownerEmail: _omit, ...publicOffer } = found
    return jsonResponse({ persisted: true, offer: publicOffer })
  }

  return jsonResponse({ persisted: false, offer: null })
}

async function handleMyPortfolios(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const url = new URL(request.url)
  const email = normalizeName(url.searchParams.get('email') || '')
  if (!email) {
    return jsonResponse({ persisted: true, clubs: [] })
  }

  if (env.DB) {
    await ensureTable(env.DB)
    const { results } = await env.DB.prepare(
      `SELECT * FROM club_portfolios
       WHERE LOWER(TRIM(COALESCE(owner_email, ''))) = ?
          OR LOWER(TRIM(contact_email)) = ?
       ORDER BY updated_at DESC`,
    )
      .bind(email, email)
      .all<PortfolioRow>()

    return jsonResponse({
      persisted: true,
      clubs: results.map((r) => toUnlockedPortfolio(rowToStored(r))),
    })
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
      []
    const mine = stored.filter((item) => canEmailEditClub(item, email))
    return jsonResponse({
      persisted: true,
      clubs: mine.map(toUnlockedPortfolio),
    })
  }

  return jsonResponse({ persisted: false, clubs: [] })
}

async function handleBrandPitchesApi(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const body = (await request.json()) as {
    brandOfferId?: string
    brandName?: string
    clubId?: string
    clubName?: string
    collegeName?: string
    clubEmail?: string
    message?: string
  }

  const brandOfferId = (body?.brandOfferId ?? '').trim()
  const brandName = (body?.brandName ?? '').trim()
  const clubId = (body?.clubId ?? '').trim()
  const clubName = (body?.clubName ?? '').trim()
  const collegeName = (body?.collegeName ?? '').trim()
  const clubEmail = normalizeName(body?.clubEmail ?? '')
  const message = (body?.message ?? '').trim()

  if (!brandOfferId || !brandName || !clubId || !clubName || !clubEmail || !message) {
    return jsonResponse(
      { ok: false, error: 'Please select your club and enter a pitch message.' },
      400,
    )
  }

  const createdAt = Date.now()
  const id = `PITCH-${createdAt.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  const pitch: ClubPitchStored = {
    id,
    brandOfferId,
    brandName,
    clubId,
    clubName,
    collegeName,
    clubEmail,
    message,
    createdAt,
  }

  if (env.DB) {
    await ensureMarketplaceTables(env.DB)
    await env.DB.prepare(
      `INSERT INTO club_pitches (
         id, brand_offer_id, brand_name, club_id, club_name, college_name,
         club_email, message, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        pitch.id,
        pitch.brandOfferId,
        pitch.brandName,
        pitch.clubId,
        pitch.clubName,
        pitch.collegeName,
        pitch.clubEmail,
        pitch.message,
        pitch.createdAt,
      )
      .run()

    scheduleRegistrationAlert(ctx, env, {
      kind: 'club',
      subjectName: `${clubName} pitched ${brandName}`,
      detailLabel: collegeName || clubId,
    })

    return jsonResponse({ persisted: true, ok: true, pitch }, 201)
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(CLUB_PITCHES_KV_KEY, 'json')) as ClubPitchStored[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(CLUB_PITCHES_KV_KEY, JSON.stringify([pitch, ...stored]))
    return jsonResponse({ persisted: true, ok: true, pitch }, 201)
  }

  return jsonResponse({ persisted: false, ok: true, pitch })
}
