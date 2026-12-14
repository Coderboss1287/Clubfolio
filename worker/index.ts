interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  all<T = unknown>(): Promise<{ results: T[] }>
  run(): Promise<{ meta?: { changes?: number } }>
}

interface D1Database {
  prepare(query: string): D1PreparedStatement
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
  clubfolio_db?: D1Database
  PORTFOLIOS_KV?: KVNamespace
  RESEND_API_KEY?: string
  FROM_EMAIL?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  OAUTH_STATE_SECRET?: string
}

function resolveDbBinding(env: Env): D1Database | undefined {
  if (env.DB && typeof env.DB.prepare === 'function') {
    return env.DB
  }
  if (env.clubfolio_db && typeof env.clubfolio_db.prepare === 'function') {
    return env.clubfolio_db
  }
  for (const value of Object.values(env as unknown as Record<string, unknown>)) {
    if (
      value &&
      typeof value === 'object' &&
      typeof (value as { prepare?: unknown }).prepare === 'function'
    ) {
      return value as D1Database
    }
  }
  return undefined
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

const COLLEGES_CATALOG: ReadonlyArray<{
  id: string
  name: string
  city: 'Navi Mumbai' | 'Mumbai' | 'Pune'
}> = [
    {
      id: 'sies-gst',
      name: 'SIES Graduate School of Technology (SIES GST)',
      city: 'Navi Mumbai',
    },
    {
      id: 'dyp-rait',
      name: 'Ramrao Adik Institute of Technology (DY Patil University)',
      city: 'Navi Mumbai',
    },
    {
      id: 'pillai-pce',
      name: 'Pillai College of Engineering (PCE)',
      city: 'Navi Mumbai',
    },
    {
      id: 'bvcoe-nm',
      name: 'Bharati Vidyapeeth College of Engineering (BVCOE)',
      city: 'Navi Mumbai',
    },
    {
      id: 'fcrit-vashi',
      name: 'Fr. C. Rodrigues Institute of Technology (FCRIT)',
      city: 'Navi Mumbai',
    },
    {
      id: 'terna-nerul',
      name: 'Terna Engineering College',
      city: 'Navi Mumbai',
    },
    {
      id: 'mgm-kamothe',
      name: "MGM's College of Engineering and Technology",
      city: 'Navi Mumbai',
    },
    {
      id: 'dmce-airoli',
      name: 'Datta Meghe College of Engineering (DMCE)',
      city: 'Navi Mumbai',
    },
    {
      id: 'iit-bombay',
      name: 'Indian Institute of Technology Bombay (IIT Bombay)',
      city: 'Mumbai',
    },
    {
      id: 'vjti-matunga',
      name: 'Veermata Jijabai Technological Institute (VJTI)',
      city: 'Mumbai',
    },
    {
      id: 'nmims-vileparle',
      name: "SVKM's NMIMS Mukesh Patel School of Technology",
      city: 'Mumbai',
    },
    {
      id: 'djsce-vileparle',
      name: 'Dwarkadas J. Sanghvi College of Engineering (DJSCE)',
      city: 'Mumbai',
    },
    {
      id: 'spit-andheri',
      name: 'Sardar Patel Institute of Technology (SPIT)',
      city: 'Mumbai',
    },
    {
      id: 'kjsce-vidyavihar',
      name: 'K. J. Somaiya College of Engineering (KJSCE)',
      city: 'Mumbai',
    },
    {
      id: 'tsec-bandra',
      name: 'Thadomal Shahani Engineering College (TSEC)',
      city: 'Mumbai',
    },
    { id: 'xaviers-mumbai', name: "St. Xavier's College", city: 'Mumbai' },
    {
      id: 'coep-pune',
      name: 'COEP Technological University',
      city: 'Pune',
    },
    {
      id: 'pict-pune',
      name: 'Pune Institute of Computer Technology (PICT)',
      city: 'Pune',
    },
    {
      id: 'vit-pune',
      name: 'Vishwakarma Institute of Technology (VIT)',
      city: 'Pune',
    },
    {
      id: 'mit-wpu',
      name: 'MIT World Peace University (MIT-WPU)',
      city: 'Pune',
    },
    {
      id: 'sit-pune',
      name: 'Symbiosis Institute of Technology (SIT)',
      city: 'Pune',
    },
    {
      id: 'pccoe-pune',
      name: 'Pimpri Chinchwad College of Engineering (PCCOE)',
      city: 'Pune',
    },
    {
      id: 'cummins-pune',
      name: "MKSSS's Cummins College of Engineering for Women",
      city: 'Pune',
    },
    { id: 'fergusson-pune', name: 'Fergusson College', city: 'Pune' },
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
): { collegeId: string; collegeSlug: string; collegeName: string; city: string } {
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
      city: matchById.city,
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
        city: matchByName.city,
      }
    }
  }

  return {
    collegeId: cleanId,
    collegeSlug: cleanId,
    collegeName: cleanName || cleanId,
    city: '',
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

async function ensureTable(db: D1Database): Promise<Set<string>> {
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS club_portfolios (id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, college_id TEXT NOT NULL, college_name TEXT NOT NULL, club_name TEXT NOT NULL, domain_tag TEXT, head_name TEXT NOT NULL, head_email TEXT NOT NULL, head_phone TEXT NOT NULL, event_title TEXT, event_dates TEXT, event_start_date TEXT, event_end_date TEXT, expected_footfall TEXT, sponsorship_tiers TEXT, past_sponsors TEXT, brochure_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    // Allow PRAGMA inspection if table already exists; rethrow unexpected DB failure below if PRAGMA also fails
    console.warn('club_portfolios create check:', err)
  }

  const { results: cols } = await db
    .prepare('PRAGMA table_info(club_portfolios)')
    .all<{ name: string }>()
  const existingCols = new Set(cols.map((c) => c.name))

  const migrations: Array<[string, string]> = [
    ['owner_email', "TEXT NOT NULL DEFAULT ''"],
    ['college_id', "TEXT NOT NULL DEFAULT ''"],
    ['college_name', "TEXT NOT NULL DEFAULT ''"],
    ['college_slug', "TEXT DEFAULT ''"],
    ['committee_slug', "TEXT DEFAULT ''"],
    ['club_slug', "TEXT DEFAULT ''"],
    ['club_name', "TEXT NOT NULL DEFAULT ''"],
    ['normalized_club_name', "TEXT DEFAULT ''"],
    ['domain_tag', 'TEXT'],
    ['head_name', "TEXT NOT NULL DEFAULT ''"],
    ['head_email', "TEXT NOT NULL DEFAULT ''"],
    ['head_phone', "TEXT NOT NULL DEFAULT ''"],
    ['lead_name', "TEXT DEFAULT ''"],
    ['contact_email', "TEXT DEFAULT ''"],
    ['contact_phone', "TEXT DEFAULT ''"],
    ['passcode', "TEXT DEFAULT ''"],
    ['event_title', 'TEXT'],
    ['event_dates', 'TEXT'],
    ['event_schedule', "TEXT DEFAULT ''"],
    ['event_start_date', 'TEXT'],
    ['event_end_date', 'TEXT'],
    ['expected_footfall', 'TEXT'],
    ['target_audience', "TEXT DEFAULT ''"],
    ['sponsorship_tiers', 'TEXT'],
    ['sponsorship_tiers_json', "TEXT DEFAULT '[]'"],
    ['past_sponsors', 'TEXT'],
    ['past_track_record', 'TEXT'],
    ['brochure_url', 'TEXT'],
    ['deck_url', 'TEXT'],
    ['created_at', 'INTEGER NOT NULL DEFAULT 0'],
    ['updated_at', 'INTEGER NOT NULL DEFAULT 0'],
  ]

  for (const [colName, colDef] of migrations) {
    if (!existingCols.has(colName)) {
      try {
        await db
          .prepare(`ALTER TABLE club_portfolios ADD COLUMN ${colName} ${colDef}`)
          .run()
        existingCols.add(colName)
      } catch {
        // Ignore if column already exists concurrently
      }
    }
  }

  return existingCols
}

function parseTimestampIso(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return new Date(value).toISOString()
  }
  const str = String(value ?? '').trim()
  if (!str) return new Date(0).toISOString()
  if (/^\d+$/.test(str)) {
    const n = Number(str)
    if (Number.isFinite(n) && n > 0) {
      return new Date(n).toISOString()
    }
  }
  return str
}

function timestampToMs(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const str = String(value ?? '').trim()
  if (!str) return 0
  if (/^\d+$/.test(str)) return Number(str)
  const parsed = Date.parse(str)
  return Number.isNaN(parsed) ? 0 : parsed
}

function pickStr(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = row[key]
    if (typeof val === 'string' && val.trim()) return val.trim()
  }
  return ''
}

function rowToStored(row: Record<string, unknown>): PortfolioStored {
  let tiers: PortfolioStored['sponsorshipTiers'] = []
  const rawTiers =
    row.sponsorship_tiers ??
    row.sponsorshipTiers ??
    row.sponsorship_tiers_json ??
    row.sponsorshipTiersJson
  if (Array.isArray(rawTiers)) {
    tiers = rawTiers as PortfolioStored['sponsorshipTiers']
  } else if (typeof rawTiers === 'string' && rawTiers.trim()) {
    try {
      const parsed = JSON.parse(rawTiers) as unknown
      if (Array.isArray(parsed)) {
        tiers = parsed as PortfolioStored['sponsorshipTiers']
      }
    } catch {
      tiers = [{ tierName: 'Sponsorship', amountInr: 0, deliverables: rawTiers.trim() }]
    }
  }

  const rawCollegeId = pickStr(row, [
    'college_id',
    'collegeId',
    'college_slug',
    'collegeSlug',
  ])
  const rawCollegeName = pickStr(row, ['college_name', 'collegeName'])
  const college = resolveCollegeIdentity(rawCollegeId, rawCollegeName)

  const clubName = pickStr(row, ['club_name', 'clubName'])
  const committeeSlug =
    pickStr(row, ['committee_slug', 'committeeSlug', 'club_slug', 'clubSlug']) ||
    slugifyName(clubName)
  const clubSlug =
    pickStr(row, ['club_slug', 'clubSlug']) || committeeSlug

  const leadName = pickStr(row, [
    'head_name',
    'headName',
    'lead_name',
    'leadName',
  ])
  const contactEmail = pickStr(row, [
    'head_email',
    'headEmail',
    'contact_email',
    'contactEmail',
  ])
  const contactPhone = pickStr(row, [
    'head_phone',
    'headPhone',
    'contact_phone',
    'contactPhone',
  ])
  const ownerEmail = normalizeName(
    pickStr(row, ['owner_email', 'ownerEmail']) || contactEmail,
  )

  const eventTitle = pickStr(row, ['event_title', 'eventTitle'])
  const eventSchedule = pickStr(row, [
    'event_dates',
    'eventDates',
    'event_schedule',
    'eventSchedule',
  ])
  const eventStartDate =
    pickStr(row, ['event_start_date', 'eventStartDate']) || undefined
  const eventEndDate =
    pickStr(row, ['event_end_date', 'eventEndDate']) || undefined

  const rawFootfall = row.expected_footfall ?? row.expectedFootfall ?? 0
  const parsedFootfall = Number(String(rawFootfall).replace(/[^\d.-]/g, ''))
  const expectedFootfall = Number.isFinite(parsedFootfall)
    ? parsedFootfall
    : 0

  const targetAudience = pickStr(row, ['target_audience', 'targetAudience'])
  const pastTrackRecord =
    pickStr(row, [
      'past_sponsors',
      'pastSponsors',
      'past_track_record',
      'pastTrackRecord',
    ]) || undefined
  const deckUrl =
    pickStr(row, ['brochure_url', 'brochureUrl', 'deck_url', 'deckUrl']) ||
    undefined

  const createdRaw = row.created_at ?? row.createdAt ?? ''
  const updatedRaw = row.updated_at ?? row.updatedAt ?? createdRaw

  return {
    id: pickStr(row, ['id', 'ID']),
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    committeeSlug,
    clubSlug,
    clubName,
    domainTag: pickStr(row, ['domain_tag', 'domainTag']) || undefined,
    ownerEmail,
    leadName,
    contactEmail,
    contactPhone,
    eventTitle,
    eventSchedule,
    eventStartDate,
    eventEndDate,
    expectedFootfall,
    targetAudience,
    sponsorshipTiers: tiers,
    pastTrackRecord,
    deckUrl,
    createdAt: parseTimestampIso(createdRaw),
    updatedAt: parseTimestampIso(updatedRaw),
  }
}

async function readAllPortfoliosFromD1(db: D1Database): Promise<PortfolioStored[]> {
  await ensureTable(db)
  const { results: tableRows } = await db
    .prepare("SELECT name FROM sqlite_master WHERE type='table'")
    .all<{ name: string }>()
  const tableSet = new Set(tableRows.map((t) => t.name))

  const combined: PortfolioStored[] = []
  const seenIds = new Set<string>()
  const seenClubKeys = new Set<string>()

  const collectRows = (rows: Array<Record<string, unknown>>) => {
    for (const rawRow of rows) {
      const item = rowToStored(rawRow)
      if (!item.id || !item.clubName) continue
      const clubKey = `${normalizeName(item.collegeId)}::${normalizeName(item.clubName)}`
      if (seenIds.has(item.id) || seenClubKeys.has(clubKey)) continue
      seenIds.add(item.id)
      seenClubKeys.add(clubKey)
      combined.push(item)
    }
  }

  if (tableSet.has('club_portfolios')) {
    const { results } = await db
      .prepare('SELECT * FROM club_portfolios')
      .all<Record<string, unknown>>()
    collectRows(results)
  }

  if (tableSet.has('portfolios')) {
    try {
      const { results: legacyRows } = await db
        .prepare('SELECT * FROM portfolios')
        .all<Record<string, unknown>>()
      collectRows(legacyRows)
    } catch {
      // Ignore unexpected legacy table shape error
    }
  }

  combined.sort(
    (a, b) => timestampToMs(b.updatedAt) - timestampToMs(a.updatedAt),
  )
  return combined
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
    try {
      const allItems = await readAllPortfoliosFromD1(env.DB)
      const existing = allItems.find((item) => item.id === body.id)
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
    } catch (err) {
      return jsonResponse(
        {
          persisted: false,
          verified: false,
          error:
            err instanceof Error
              ? err.message
              : 'Database error verifying portfolio ownership.',
        },
        500,
      )
    }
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
      try {
        const allItems = await readAllPortfoliosFromD1(env.DB)
        return jsonResponse({
          persisted: true,
          portfolios: filterList(allItems, college, club).map(toPublicPortfolio),
        })
      } catch (err) {
        return jsonResponse(
          {
            persisted: false,
            portfolios: [],
            error:
              err instanceof Error
                ? err.message
                : 'Failed to read portfolios from D1 database.',
          },
          500,
        )
      }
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

    return jsonResponse(
      {
        persisted: false,
        portfolios: [],
        error: 'Cloudflare D1 database binding (DB) is not configured on the Worker.',
      },
      500,
    )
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
    const nowMs = Date.now()
    const nowIso = new Date(nowMs).toISOString()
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
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    if (env.DB) {
      try {
        await ensureTable(env.DB)
        const existingAll = await readAllPortfoliosFromD1(env.DB)
        const duplicate = existingAll.find(
          (item) =>
            normalizeName(item.collegeId || item.collegeSlug) ===
            normalizeName(normalizedRecord.collegeId) &&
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

        const tiersJson = JSON.stringify(normalizedRecord.sponsorshipTiers)
        await env.DB.prepare(
          `INSERT INTO club_portfolios (
            id, owner_email, college_id, college_name, college_slug, committee_slug,
            club_slug, club_name, normalized_club_name, domain_tag,
            head_name, head_email, head_phone, lead_name, contact_email, contact_phone,
            passcode, event_title, event_dates, event_schedule, event_start_date, event_end_date,
            expected_footfall, target_audience, sponsorship_tiers, sponsorship_tiers_json,
            past_sponsors, past_track_record, brochure_url, deck_url, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
          .bind(
            normalizedRecord.id,
            ownerEmail || normalizedRecord.contactEmail.toLowerCase(),
            normalizedRecord.collegeId,
            normalizedRecord.collegeName,
            normalizedRecord.collegeSlug,
            normalizedRecord.committeeSlug,
            normalizedRecord.clubSlug,
            normalizedRecord.clubName,
            normalizedClubName,
            normalizedRecord.domainTag ?? null,
            normalizedRecord.leadName,
            normalizedRecord.contactEmail,
            normalizedRecord.contactPhone,
            normalizedRecord.leadName,
            normalizedRecord.contactEmail,
            normalizedRecord.contactPhone,
            '',
            normalizedRecord.eventTitle,
            normalizedRecord.eventSchedule,
            normalizedRecord.eventSchedule,
            normalizedRecord.eventStartDate ?? null,
            normalizedRecord.eventEndDate ?? null,
            String(normalizedRecord.expectedFootfall ?? 0),
            normalizedRecord.targetAudience,
            tiersJson,
            tiersJson,
            normalizedRecord.pastTrackRecord ?? null,
            normalizedRecord.pastTrackRecord ?? null,
            normalizedRecord.deckUrl ?? null,
            normalizedRecord.deckUrl ?? null,
            nowMs,
            nowMs,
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
      } catch (err) {
        return jsonResponse(
          {
            persisted: false,
            error:
              err instanceof Error
                ? `D1 save error: ${err.message}`
                : 'Failed to persist club portfolio in D1 database.',
          },
          500,
        )
      }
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

    return jsonResponse(
      {
        persisted: false,
        error: 'Cloudflare D1 database binding (DB) is not configured on the Worker.',
      },
      500,
    )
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
    const nowMs = Date.now()
    const nowIso = new Date(nowMs).toISOString()

    if (env.DB) {
      try {
        await ensureTable(env.DB)
        const existingAll = await readAllPortfoliosFromD1(env.DB)
        const existing = existingAll.find((item) => item.id === targetId)
        if (!existing) {
          return jsonResponse({ error: 'Club record not found.' }, 404)
        }

        if (!canEmailEditClub(existing, sessionEmail)) {
          return jsonResponse(
            {
              error:
                'Only the registered Club Head email can edit this club portfolio.',
            },
            403,
          )
        }

        const dupOther = existingAll.find(
          (item) =>
            item.id !== targetId &&
            normalizeName(item.collegeId || item.collegeSlug) ===
            normalizeName(resolvedCollege.collegeId) &&
            normalizeName(item.clubName) === normalizedClubName,
        )

        if (dupOther) {
          return jsonResponse(
            {
              error:
                'Another club with this name is already registered under the selected college.',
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
          updatedAt: nowIso,
        }

        const tiersJson = JSON.stringify(updated.sponsorshipTiers)
        const { meta } = await env.DB.prepare(
          `UPDATE club_portfolios SET
            owner_email = ?,
            college_id = ?,
            college_name = ?,
            college_slug = ?,
            committee_slug = ?,
            club_slug = ?,
            club_name = ?,
            normalized_club_name = ?,
            domain_tag = ?,
            head_name = ?,
            head_email = ?,
            head_phone = ?,
            lead_name = ?,
            contact_email = ?,
            contact_phone = ?,
            event_title = ?,
            event_dates = ?,
            event_schedule = ?,
            event_start_date = ?,
            event_end_date = ?,
            expected_footfall = ?,
            target_audience = ?,
            sponsorship_tiers = ?,
            sponsorship_tiers_json = ?,
            past_sponsors = ?,
            past_track_record = ?,
            brochure_url = ?,
            deck_url = ?,
            updated_at = ?
           WHERE id = ?`,
        )
          .bind(
            updated.ownerEmail ?? nextContactEmail.toLowerCase(),
            updated.collegeId,
            updated.collegeName,
            updated.collegeSlug,
            updated.committeeSlug,
            updated.clubSlug,
            updated.clubName,
            normalizedClubName,
            updated.domainTag ?? null,
            updated.leadName,
            updated.contactEmail,
            updated.contactPhone,
            updated.leadName,
            updated.contactEmail,
            updated.contactPhone,
            updated.eventTitle,
            updated.eventSchedule,
            updated.eventSchedule,
            updated.eventStartDate ?? null,
            updated.eventEndDate ?? null,
            String(updated.expectedFootfall ?? 0),
            updated.targetAudience,
            tiersJson,
            tiersJson,
            updated.pastTrackRecord ?? null,
            updated.pastTrackRecord ?? null,
            updated.deckUrl ?? null,
            updated.deckUrl ?? null,
            nowMs,
            updated.id,
          )
          .run()

        // If row originated in legacy `portfolios` table and was not yet in `club_portfolios`, insert it now
        if (!meta?.changes) {
          await env.DB.prepare(
            `INSERT OR REPLACE INTO club_portfolios (
              id, owner_email, college_id, college_name, college_slug, committee_slug,
              club_slug, club_name, normalized_club_name, domain_tag,
              head_name, head_email, head_phone, lead_name, contact_email, contact_phone,
              passcode, event_title, event_dates, event_schedule, event_start_date, event_end_date,
              expected_footfall, target_audience, sponsorship_tiers, sponsorship_tiers_json,
              past_sponsors, past_track_record, brochure_url, deck_url, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
            .bind(
              updated.id,
              updated.ownerEmail ?? nextContactEmail.toLowerCase(),
              updated.collegeId,
              updated.collegeName,
              updated.collegeSlug,
              updated.committeeSlug,
              updated.clubSlug,
              updated.clubName,
              normalizedClubName,
              updated.domainTag ?? null,
              updated.leadName,
              updated.contactEmail,
              updated.contactPhone,
              updated.leadName,
              updated.contactEmail,
              updated.contactPhone,
              '',
              updated.eventTitle,
              updated.eventSchedule,
              updated.eventSchedule,
              updated.eventStartDate ?? null,
              updated.eventEndDate ?? null,
              String(updated.expectedFootfall ?? 0),
              updated.targetAudience,
              tiersJson,
              tiersJson,
              updated.pastTrackRecord ?? null,
              updated.pastTrackRecord ?? null,
              updated.deckUrl ?? null,
              updated.deckUrl ?? null,
              timestampToMs(existing.createdAt) || nowMs,
              nowMs,
            )
            .run()
        }

        return jsonResponse({
          persisted: true,
          portfolio: toUnlockedPortfolio(updated),
        })
      } catch (err) {
        return jsonResponse(
          {
            persisted: false,
            error:
              err instanceof Error
                ? `D1 update error: ${err.message}`
                : 'Failed to update club portfolio in D1 database.',
          },
          500,
        )
      }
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
        updatedAt: nowIso,
      }

      const next = [updated, ...stored.filter((item) => item.id !== updated.id)]
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse({
        persisted: true,
        portfolio: toUnlockedPortfolio(updated),
      })
    }

    return jsonResponse(
      {
        persisted: false,
        error: 'Cloudflare D1 database binding (DB) is not configured on the Worker.',
      },
      500,
    )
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
    const resolvedDb = resolveDbBinding(env)
    const effectiveEnv: Env =
      resolvedDb && !env.DB ? { ...env, DB: resolvedDb } : env
    const url = new URL(request.url)
    if (url.pathname === '/api/admin/verify-challenge') {
      return handleAdminVerifyChallenge(request, effectiveEnv)
    }
    if (url.pathname === '/api/admin/directory') {
      return handleAdminDirectory(request, effectiveEnv)
    }
    if (url.pathname.startsWith('/api/admin/directory/')) {
      return handleAdminDirectoryDelete(request, effectiveEnv, url)
    }
    if (url.pathname.startsWith('/api/admin/')) {
      return jsonResponse({ error: 'Not found' }, 404)
    }
    if (
      url.pathname === '/api/auth/oauth/google' ||
      url.pathname === '/api/auth/oauth/google/start'
    ) {
      return handleGoogleOAuthStart(request, effectiveEnv)
    }
    if (url.pathname === '/api/auth/oauth/google/callback') {
      return handleGoogleOAuthCallback(request, effectiveEnv, ctx)
    }
    if (
      url.pathname === '/api/inquiries' ||
      url.pathname === '/api/sponsorship-inquiries'
    ) {
      return handleSponsorshipInquiriesApi(request, effectiveEnv)
    }
    if (url.pathname === '/api/brand-offers/mine') {
      return handleMyBrandOffer(request, effectiveEnv)
    }
    if (url.pathname === '/api/brand-offers') {
      return handleBrandOffersApi(request, effectiveEnv, ctx)
    }
    if (url.pathname === '/api/brand-pitches') {
      return handleBrandPitchesApi(request, effectiveEnv, ctx)
    }
    if (url.pathname === '/api/portfolios/mine') {
      return handleMyPortfolios(request, effectiveEnv)
    }
    if (url.pathname === '/api/portfolios/claim-edit') {
      return handleClaimPortfolioEdit(request, effectiveEnv)
    }
    if (url.pathname === '/api/portfolios') {
      return handlePortfoliosApi(request, effectiveEnv, undefined, ctx)
    }
    if (url.pathname.startsWith('/api/portfolios/')) {
      const pathId = decodeURIComponent(
        url.pathname.slice('/api/portfolios/'.length),
      )
      if (pathId) {
        return handlePortfoliosApi(request, effectiveEnv, pathId, ctx)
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
const PENDING_CHALLENGE_MAX_AGE_SEC = 5 * 60
const ADMIN_SESSION_MAX_AGE_SEC = 30 * 60
type AdminTokenStage = 'pending_challenge' | 'verified'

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

const OWNER_ADMIN_EMAIL = 'clubfolio01@gmail.com'

function isAuthorizedAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === OWNER_ADMIN_EMAIL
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
        html: `<p><strong>${heading}</strong></p><p>${summaryLine}</p><p><a href="https://clubfolio.in/admin">Open Admin Directory</a></p>`,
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

async function signAdminSessionToken(
  env: Env,
  email: string,
  name: string,
  stage: AdminTokenStage,
): Promise<string> {
  const ttlMs =
    stage === 'pending_challenge'
      ? PENDING_CHALLENGE_MAX_AGE_SEC * 1000
      : ADMIN_SESSION_MAX_AGE_SEC * 1000
  const payload = {
    email: email.trim().toLowerCase(),
    name: name.trim() || email.trim(),
    stage,
    exp: Date.now() + ttlMs,
  }
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)))
  const key = await getAdminCookieKey(env)
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)),
  )
  return `${encoded}.${base64UrlEncode(sig)}`
}

async function verifyAdminSessionFromRequest(
  request: Request,
  env: Env,
  expectedStage: AdminTokenStage = 'verified',
): Promise<{ email: string; name: string; stage: AdminTokenStage } | null> {
  const authHeader = request.headers.get('Authorization') || ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim())
  const token = match ? match[1].trim() : ''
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
    const parsed = JSON.parse(decoded) as {
      email?: string
      name?: string
      stage?: string
      exp?: number
    }
    const email = (parsed.email ?? '').trim().toLowerCase()
    if (!email || !parsed.exp || Date.now() > Number(parsed.exp)) {
      return null
    }
    if (!isAuthorizedAdminEmail(email)) {
      return null
    }
    if (parsed.stage !== expectedStage) {
      return null
    }
    return {
      email: OWNER_ADMIN_EMAIL,
      name: (parsed.name ?? '').trim() || OWNER_ADMIN_EMAIL,
      stage: parsed.stage,
    }
  } catch {
    return null
  }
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
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS auth_users (email TEXT PRIMARY KEY, name TEXT, role TEXT, company_name TEXT, role_title TEXT, brand_link TEXT, account_type TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    console.warn('auth_users create check:', err)
  }

  const userCols = await db
    .prepare('PRAGMA table_info(auth_users)')
    .all<{ name: string }>()
  const userColSet = new Set(userCols.results.map((c) => c.name))

  if (userColSet.has('password_hash')) {
    try {
      await db.prepare('DROP TABLE IF EXISTS auth_users').run()
      await db
        .prepare(
          'CREATE TABLE IF NOT EXISTS auth_users (email TEXT PRIMARY KEY, name TEXT, role TEXT, provider TEXT, college_id TEXT, college_name TEXT, company_name TEXT, role_title TEXT, brand_link TEXT, account_type TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
        )
        .run()
      return
    } catch {
      // Fall through to column additions
    }
  }

  const authMigrations: Array<[string, string]> = [
    ['name', 'TEXT'],
    ['role', 'TEXT'],
    ['provider', "TEXT DEFAULT 'google'"],
    ['college_id', 'TEXT'],
    ['college_name', 'TEXT'],
    ['company_name', 'TEXT'],
    ['role_title', 'TEXT'],
    ['brand_link', 'TEXT'],
    ['account_type', 'TEXT'],
    ['created_at', 'INTEGER DEFAULT 0'],
    ['updated_at', 'INTEGER DEFAULT 0'],
  ]

  for (const [colName, colDef] of authMigrations) {
    if (!userColSet.has(colName)) {
      try {
        await db
          .prepare(`ALTER TABLE auth_users ADD COLUMN ${colName} ${colDef}`)
          .run()
        userColSet.add(colName)
      } catch {
        // Ignore if column already exists concurrently
      }
    }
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
      'INSERT INTO auth_users (email, name, role, provider, company_name, account_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name = excluded.name, role = excluded.role, provider = excluded.provider, company_name = COALESCE(NULLIF(auth_users.company_name, \'\'), excluded.company_name), account_type = COALESCE(NULLIF(auth_users.account_type, \'\'), excluded.account_type), updated_at = excluded.updated_at',
    )
      .bind(
        email,
        name,
        input.role,
        input.provider,
        brandMeta.companyName,
        brandMeta.accountType,
        createdAt,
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
): Response {
  return buildLoginRedirect(origin, role, {
    oauth: '1',
    provider,
    email: user.email,
    name: user.name,
    campus,
  })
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
  if (role === 'admin') {
    authUrl.searchParams.set('max_age', '0')
  }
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
    const displayName = (profile.name || normalizedEmail.split('@')[0] || 'User').trim()

    if (role === 'admin') {
      if (!isAuthorizedAdminEmail(normalizedEmail)) {
        const deniedUrl = new URL('/admin', url.origin)
        deniedUrl.searchParams.set('error', 'unauthorized')
        return buildRedirectResponse(deniedUrl.toString())
      }
      const pendingToken = await signAdminSessionToken(
        env,
        OWNER_ADMIN_EMAIL,
        displayName,
        'pending_challenge',
      )
      const adminUrl = new URL('/admin', url.origin)
      adminUrl.hash = `pending_token=${encodeURIComponent(pendingToken)}`
      return buildRedirectResponse(adminUrl.toString())
    }

    const { user, isNewBrand } = await upsertOAuthUser(env, {
      email: normalizedEmail,
      name: displayName,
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

    return redirectAfterOAuth(url.origin, role, 'google', user, campus)
  } catch {
    return buildLoginRedirect(url.origin, role, {
      error: 'Unexpected error during Google authentication. Please try again.',
      campus,
    })
  }
}

async function handleAdminVerifyChallenge(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const pendingSession = await verifyAdminSessionFromRequest(
    request,
    env,
    'pending_challenge',
  )
  if (!pendingSession || !isAuthorizedAdminEmail(pendingSession.email)) {
    return jsonResponse(
      { error: 'Verification session expired. Please sign in with Google again.' },
      401,
    )
  }

  let body: { answer?: unknown } | null = null
  try {
    body = (await request.json()) as { answer?: unknown }
  } catch {
    return jsonResponse({ error: 'Incorrect answer.' }, 401)
  }

  const normalizedAnswer = String(body?.answer || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

  if (normalizedAnswer !== '9th december' && normalizedAnswer !== '9 december') {
    return jsonResponse({ error: 'Incorrect answer.' }, 401)
  }

  const adminToken = await signAdminSessionToken(
    env,
    OWNER_ADMIN_EMAIL,
    pendingSession.name,
    'verified',
  )

  return jsonResponse({ adminToken })
}

async function handleAdminDirectory(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
  if (!adminSession || !isAuthorizedAdminEmail(adminSession.email)) {
    return jsonResponse({ error: 'Admin access denied' }, 403)
  }
  const adminEmail = OWNER_ADMIN_EMAIL

  const clubs: Array<Record<string, unknown>> = []
  const brands: Array<Record<string, unknown>> = []
  const inquiries: Array<Record<string, unknown>> = []
  const brandOffers: Array<BrandOfferStored | Record<string, unknown>> = []
  const clubPitches: Array<ClubPitchStored | Record<string, unknown>> = []

  if (env.DB) {
    try {
      const allClubs = await readAllPortfoliosFromD1(env.DB)
      for (const item of allClubs) {
        const collegeMeta = resolveCollegeIdentity(item.collegeId, item.collegeName)
        clubs.push({
          id: item.id,
          collegeId: collegeMeta.collegeId,
          collegeName: collegeMeta.collegeName,
          city: collegeMeta.city,
          clubName: item.clubName,
          domainTag: item.domainTag ?? '',
          ownerEmail: item.ownerEmail ?? item.contactEmail,
          headName: item.leadName,
          headEmail: item.contactEmail,
          headPhone: item.contactPhone,
          eventTitle: item.eventTitle,
          eventDates: item.eventSchedule,
          eventStartDate: item.eventStartDate ?? '',
          eventEndDate: item.eventEndDate ?? '',
          expectedFootfall: item.expectedFootfall,
          targetAudience: item.targetAudience,
          sponsorshipTiers: item.sponsorshipTiers,
          pastSponsors: item.pastTrackRecord ?? '',
          brochureUrl: item.deckUrl ?? '',
          createdAt: item.createdAt,
        })
      }

      await ensureAuthTables(env.DB)
      await ensureMarketplaceTables(env.DB)
      await ensureInquiriesTable(env.DB)

      const { results: tableRows } = await env.DB.prepare(
        "SELECT name FROM sqlite_master WHERE type='table'",
      ).all<{ name: string }>()
      const tableSet = new Set(tableRows.map((t) => t.name))

      const inquiryMap = new Map<string, SponsorshipInquiryRecord>()
      const collectInquiries = (rows: Array<Record<string, unknown>>) => {
        for (const row of rows) {
          const item = normalizeInquiryRow(row)
          const key =
            item.id ||
            `${item.brandEmail}::${item.clubName}::${item.createdAt}`
          if (!inquiryMap.has(key)) {
            inquiryMap.set(key, item)
          }
        }
      }

      if (tableSet.has('sponsorship_inquiries')) {
        const { results: spRows } = await env.DB.prepare(
          'SELECT * FROM sponsorship_inquiries ORDER BY created_at DESC',
        ).all<Record<string, unknown>>()
        collectInquiries(spRows)
      }

      for (const legacyTable of ['brand_inquiries', 'inquiries']) {
        if (tableSet.has(legacyTable)) {
          try {
            const { results: legacyRows } = await env.DB.prepare(
              `SELECT * FROM ${legacyTable}`,
            ).all<Record<string, unknown>>()
            collectInquiries(legacyRows)
          } catch {
            // Ignore malformed legacy table
          }
        }
      }

      const sortedInquiries = Array.from(inquiryMap.values()).sort(
        (a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt),
      )
      for (const item of sortedInquiries) {
        inquiries.push(item as unknown as Record<string, unknown>)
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

      const brandMap = new Map<string, Record<string, unknown>>()
      if (tableSet.has('auth_users')) {
        const { results: cols } = await env.DB.prepare(
          'PRAGMA table_info(auth_users)',
        ).all<{ name: string }>()
        const colSet = new Set(cols.map((c) => c.name))
        const roleFilter = colSet.has('role')
          ? "WHERE LOWER(COALESCE(role, '')) = 'brand'"
          : ''
        const orderBy = colSet.has('updated_at')
          ? 'ORDER BY updated_at DESC'
          : colSet.has('created_at')
            ? 'ORDER BY created_at DESC'
            : ''
        const { results: brandRows } = await env.DB.prepare(
          `SELECT * FROM auth_users ${roleFilter} ${orderBy}`,
        ).all<Record<string, unknown>>()

        for (const row of brandRows) {
          const email = normalizeName(String(row.email ?? ''))
          if (!email) continue
          brandMap.set(email, {
            email,
            name: String(row.name ?? ''),
            companyName: String(row.company_name ?? ''),
            roleTitle: String(row.role_title ?? ''),
            brandLink: String(row.brand_link ?? ''),
            accountType: String(row.account_type ?? 'standard'),
            createdAt: row.created_at ?? row.updated_at ?? '',
          })
        }
      }

      for (const inq of sortedInquiries) {
        const email = normalizeName(inq.brandEmail)
        if (!email || brandMap.has(email)) continue
        const inferred = inferBrandDetails(email, inq.brandName || inq.brandContactName)
        brandMap.set(email, {
          email,
          name: inq.brandContactName,
          companyName: inq.brandName || inferred.companyName,
          roleTitle: 'Sponsor Inquiry Lead',
          brandLink: inq.brandWebsite,
          accountType: inferred.accountType,
          createdAt: inq.createdAt,
        })
      }

      for (const offer of brandOffers) {
        const rec = offer as Record<string, unknown>
        const email = normalizeName(String(rec.ownerEmail ?? ''))
        if (!email || brandMap.has(email)) continue
        const brandName = String(rec.brandName ?? '')
        const inferred = inferBrandDetails(email, brandName)
        brandMap.set(email, {
          email,
          name: brandName,
          companyName: brandName || inferred.companyName,
          roleTitle: 'Brand Offer Host',
          brandLink: '',
          accountType: inferred.accountType,
          createdAt: rec.updatedAt ?? '',
        })
      }

      for (const brandItem of brandMap.values()) {
        brands.push(brandItem)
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
    } catch (err) {
      return jsonResponse(
        {
          error:
            err instanceof Error
              ? `Admin D1 query error: ${err.message}`
              : 'Failed to load admin directory from D1.',
        },
        500,
      )
    }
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

async function handleAdminDirectoryDelete(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response> {
  if (request.method !== 'DELETE') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
  if (!adminSession || !isAuthorizedAdminEmail(adminSession.email)) {
    return jsonResponse({ error: 'Admin access denied' }, 403)
  }

  const rest = url.pathname.slice('/api/admin/directory/'.length)
  const slashIndex = rest.indexOf('/')
  if (slashIndex <= 0) {
    return jsonResponse({ error: 'Collection and record ID are required.' }, 400)
  }

  const collection = rest.slice(0, slashIndex).trim().toLowerCase()
  const rawId = rest.slice(slashIndex + 1)
  let id = ''
  try {
    id = decodeURIComponent(rawId).trim()
  } catch {
    return jsonResponse({ error: 'Invalid record ID encoding.' }, 400)
  }

  if (!id) {
    return jsonResponse({ error: 'Record ID cannot be empty.' }, 400)
  }

  const db = env.DB
  if (!db) {
    return jsonResponse(
      { error: 'Cloudflare D1 database binding (DB) is not configured.' },
      500,
    )
  }

  try {
    let changes = 0

    if (collection === 'clubs') {
      const res = await db.prepare('DELETE FROM club_portfolios WHERE id = ?').bind(id).run()
      changes += Number(res.meta?.changes ?? 0)
      try {
        const legacyRes = await db.prepare('DELETE FROM portfolios WHERE id = ?').bind(id).run()
        changes += Number(legacyRes.meta?.changes ?? 0)
      } catch {
        // Ignore if legacy portfolios table does not exist
      }
    } else if (collection === 'brands') {
      if (isAuthorizedAdminEmail(id)) {
        return jsonResponse({ error: 'Owner account cannot be deleted.' }, 403)
      }
      const res = await db
        .prepare("DELETE FROM auth_users WHERE email = ? AND LOWER(email) != 'clubfolio01@gmail.com'")
        .bind(id)
        .run()
      changes += Number(res.meta?.changes ?? 0)
      if (changes === 0 && id !== id.toLowerCase()) {
        const lowerRes = await db
          .prepare("DELETE FROM auth_users WHERE email = ? AND LOWER(email) != 'clubfolio01@gmail.com'")
          .bind(id.toLowerCase())
          .run()
        changes += Number(lowerRes.meta?.changes ?? 0)
      }
    } else if (collection === 'offers') {
      const res = await db.prepare('DELETE FROM brand_offers WHERE id = ?').bind(id).run()
      changes += Number(res.meta?.changes ?? 0)
    } else if (collection === 'pitches') {
      const res = await db.prepare('DELETE FROM club_pitches WHERE id = ?').bind(id).run()
      changes += Number(res.meta?.changes ?? 0)
    } else if (collection === 'inquiries') {
      const res = await db.prepare('DELETE FROM sponsorship_inquiries WHERE id = ?').bind(id).run()
      changes += Number(res.meta?.changes ?? 0)
      for (const legacyTable of ['brand_inquiries', 'inquiries']) {
        try {
          const legacyRes = await db
            .prepare(`DELETE FROM ${legacyTable} WHERE id = ?`)
            .bind(id)
            .run()
          changes += Number(legacyRes.meta?.changes ?? 0)
        } catch {
          // Ignore if legacy inquiry table does not exist
        }
      }
    } else {
      return jsonResponse({ error: `Unsupported collection: ${collection}` }, 400)
    }

    return jsonResponse({ ok: true, collection, id, changes })
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? `Failed to delete ${collection} record: ${err.message}`
            : `Failed to delete ${collection} record.`,
      },
      500,
    )
  }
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
const INQUIRIES_KV_KEY = 'clubfolio_sponsorship_inquiries_v1'

interface SponsorshipInquiryRecord {
  id: string
  clubId: string
  clubName: string
  collegeName: string
  brandContactName: string
  brandName: string
  brandEmail: string
  brandWebsite: string
  brandPhone: string
  industry: string
  collaborationFormat: string
  budgetRange: string
  proposalNote: string
  createdAt: number | string
}

async function ensureInquiriesTable(db: D1Database): Promise<void> {
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS sponsorship_inquiries (id TEXT PRIMARY KEY, club_id TEXT, club_name TEXT, college_name TEXT, brand_contact_name TEXT, brand_name TEXT, brand_email TEXT, brand_website TEXT, brand_phone TEXT, industry TEXT, collaboration_format TEXT, budget_range TEXT, proposal_note TEXT, created_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    console.warn('sponsorship_inquiries create check:', err)
  }

  const { results: cols } = await db
    .prepare('PRAGMA table_info(sponsorship_inquiries)')
    .all<{ name: string }>()
  const existingCols = new Set(cols.map((c) => c.name))

  const migrations: Array<[string, string]> = [
    ['club_id', 'TEXT'],
    ['club_name', 'TEXT'],
    ['college_name', 'TEXT'],
    ['brand_contact_name', 'TEXT'],
    ['brand_name', 'TEXT'],
    ['brand_email', 'TEXT'],
    ['brand_website', 'TEXT'],
    ['brand_phone', 'TEXT'],
    ['industry', 'TEXT'],
    ['collaboration_format', 'TEXT'],
    ['budget_range', 'TEXT'],
    ['proposal_note', 'TEXT'],
    ['created_at', 'INTEGER DEFAULT 0'],
  ]

  for (const [colName, colDef] of migrations) {
    if (!existingCols.has(colName)) {
      try {
        await db
          .prepare(`ALTER TABLE sponsorship_inquiries ADD COLUMN ${colName} ${colDef}`)
          .run()
        existingCols.add(colName)
      } catch {
        // Ignore if column already exists concurrently
      }
    }
  }
}

function normalizeInquiryRow(row: Record<string, unknown>): SponsorshipInquiryRecord {
  const collabRaw =
    row.collaboration_format ??
    row.collaborationFormat ??
    row.collaborationInterests
  const collabStr = Array.isArray(collabRaw)
    ? collabRaw.map((x) => String(x)).join(', ')
    : String(collabRaw ?? '')

  const createdRaw = row.created_at ?? row.createdAt ?? row.submittedAt ?? 0
  return {
    id: pickStr(row, ['id', 'ID']),
    clubId: pickStr(row, ['club_id', 'clubId', 'targetPortfolioId']),
    clubName: pickStr(row, ['club_name', 'clubName', 'targetClubName']),
    collegeName: pickStr(row, ['college_name', 'collegeName']),
    brandContactName: pickStr(row, [
      'brand_contact_name',
      'brandContactName',
      'contactPerson',
    ]),
    brandName: pickStr(row, ['brand_name', 'brandName', 'companyName']),
    brandEmail: pickStr(row, ['brand_email', 'brandEmail', 'workEmail']),
    brandWebsite: pickStr(row, [
      'brand_website',
      'brandWebsite',
      'website',
      'brandLink',
    ]),
    brandPhone: pickStr(row, ['brand_phone', 'brandPhone', 'phoneNumber']),
    industry: pickStr(row, ['industry']),
    collaborationFormat: collabStr,
    budgetRange: pickStr(row, [
      'budget_range',
      'budgetRange',
      'approximateBudget',
    ]),
    proposalNote: pickStr(row, [
      'proposal_note',
      'proposalNote',
      'marketingObjective',
    ]),
    createdAt:
      typeof createdRaw === 'number'
        ? createdRaw
        : /^\d+$/.test(String(createdRaw))
          ? Number(createdRaw)
          : String(createdRaw ?? ''),
  }
}

async function handleSponsorshipInquiriesApi(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405)
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400)
  }

  const record = normalizeInquiryRow(body)
  const sessionEmail = normalizeName(String(body.sessionEmail ?? ''))
  if (!record.brandEmail) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid brand email address.' },
      400,
    )
  }
  if (!record.brandPhone || record.brandPhone.replace(/\D/g, '').length < 6) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid phone or WhatsApp number.' },
      400,
    )
  }
  if (!record.proposalNote || record.proposalNote.length < 12) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please enter a sponsorship proposal note (at least 12 characters).',
      },
      400,
    )
  }
  if (!record.brandName || !record.brandContactName) {
    return jsonResponse(
      { ok: false, error: 'Please enter your name and brand / company name.' },
      400,
    )
  }

  const nowMs = Date.now()
  const inquiry: SponsorshipInquiryRecord = {
    ...record,
    id:
      record.id ||
      `INQ-${nowMs.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    brandEmail: normalizeName(record.brandEmail),
    createdAt: nowMs,
  }

  if (env.DB) {
    try {
      await ensureInquiriesTable(env.DB)
      await ensureAuthTables(env.DB)

      await env.DB.prepare(
        'INSERT INTO sponsorship_inquiries (id, club_id, club_name, college_name, brand_contact_name, brand_name, brand_email, brand_website, brand_phone, industry, collaboration_format, budget_range, proposal_note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      )
        .bind(
          inquiry.id,
          inquiry.clubId || null,
          inquiry.clubName || null,
          inquiry.collegeName || null,
          inquiry.brandContactName,
          inquiry.brandName,
          inquiry.brandEmail || null,
          inquiry.brandWebsite || null,
          inquiry.brandPhone,
          inquiry.industry || null,
          inquiry.collaborationFormat || null,
          inquiry.budgetRange || null,
          inquiry.proposalNote,
          nowMs,
        )
        .run()

      const emailsToSync = Array.from(
        new Set([inquiry.brandEmail, sessionEmail].filter(Boolean)),
      )
      for (const brandEmailToUpsert of emailsToSync) {
        const inferred = inferBrandDetails(brandEmailToUpsert, inquiry.brandName)
        await env.DB.prepare(
          'INSERT INTO auth_users (email, name, role, provider, company_name, role_title, brand_link, account_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name = COALESCE(NULLIF(auth_users.name, \'\'), excluded.name), role = \'brand\', company_name = COALESCE(NULLIF(excluded.company_name, \'\'), auth_users.company_name), brand_link = COALESCE(NULLIF(excluded.brand_link, \'\'), auth_users.brand_link), updated_at = excluded.updated_at',
        )
          .bind(
            brandEmailToUpsert,
            inquiry.brandContactName,
            'brand',
            'google',
            inquiry.brandName || inferred.companyName,
            'Sponsor Inquiry Lead',
            inquiry.brandWebsite || null,
            inferred.accountType,
            nowMs,
            nowMs,
          )
          .run()
      }

      return jsonResponse({ ok: true, persisted: true, inquiry }, 201)
    } catch (err) {
      return jsonResponse(
        {
          ok: false,
          error:
            err instanceof Error
              ? `D1 inquiry save error: ${err.message}`
              : 'Failed to save sponsorship inquiry to D1.',
        },
        500,
      )
    }
  }

  if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(INQUIRIES_KV_KEY, 'json')) as SponsorshipInquiryRecord[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(
      INQUIRIES_KV_KEY,
      JSON.stringify([inquiry, ...stored]),
    )
    return jsonResponse({ ok: true, persisted: true, inquiry }, 201)
  }

  return jsonResponse(
    {
      ok: false,
      error: 'Cloudflare D1 database binding (DB) is not configured on the Worker.',
    },
    500,
  )
}

async function ensureMarketplaceTables(db: D1Database): Promise<void> {
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS brand_offers (id TEXT PRIMARY KEY, owner_email TEXT UNIQUE NOT NULL, brand_name TEXT NOT NULL, category TEXT NOT NULL, contribution_type TEXT NOT NULL, budget_range TEXT NOT NULL, target_cities TEXT NOT NULL, contribution_details TEXT NOT NULL, deliverables TEXT NOT NULL, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    console.warn('brand_offers create check:', err)
  }

  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS club_pitches (id TEXT PRIMARY KEY, brand_offer_id TEXT NOT NULL, brand_name TEXT NOT NULL, club_id TEXT NOT NULL, club_name TEXT NOT NULL, college_name TEXT NOT NULL, club_email TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    console.warn('club_pitches create check:', err)
  }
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
    try {
      const allClubs = await readAllPortfoliosFromD1(env.DB)
      const mine = allClubs.filter((item) => canEmailEditClub(item, email))
      return jsonResponse({
        persisted: true,
        clubs: mine.map(toUnlockedPortfolio),
      })
    } catch (err) {
      return jsonResponse(
        {
          persisted: false,
          clubs: [],
          error:
            err instanceof Error
              ? err.message
              : 'Failed to load your submitted portfolios from D1.',
        },
        500,
      )
    }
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
