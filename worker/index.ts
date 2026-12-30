import {
  formatContributionTypes,
  normalizeContributionType,
  parseContributionTypes,
} from '../src/lib/contributionTypes'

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
  SESSION_SECRET?: string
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
  city: string
  stream: string
  committeeSlug: string
  clubSlug: string
  clubName: string
  domainTag?: string
  ownerEmail?: string
  leadName: string
  contactEmail: string
  contactPhone: string
  eventName: string
  eventTitle: string
  eventSchedule: string
  eventStartDate?: string
  eventEndDate?: string
  description?: string
  footfall: number
  expectedFootfall: number
  targetAudience: string
  deliverables?: string
  sponsorshipTiers: Array<{
    tierName: string
    amountInr: number
    deliverables: string
  }>
  pastTrackRecord?: string
  brochureUrl?: string
  deckUrl?: string
  createdAt: string
  updatedAt: string
}

interface PortfolioPublic {
  id: string
  collegeId: string
  collegeSlug: string
  collegeName: string
  city: string
  stream: string
  clubSlug: string
  committeeSlug: string
  clubName: string
  domainTag?: string
  eventName: string
  eventDescription: string
}

interface PortfolioUnlocked extends PortfolioStored {
  headName: string
  headEmail: string
  headPhone: string
  eventDates: string
  pastSponsors: string
  brochureUrl: string
}

const KV_KEY = 'club_portfolios_v1'

function normalizePortfolioCity(raw?: string | null): 'Mumbai' | 'Navi Mumbai' | '' {
  const clean = (raw ?? '').trim().toLowerCase()
  if (clean === 'mumbai') return 'Mumbai'
  if (clean === 'navi mumbai' || clean === 'navimumbai') return 'Navi Mumbai'
  return ''
}

function summarizeDeliverables(
  tiers: Array<{ tierName: string; amountInr: number; deliverables: string }>,
  explicit?: string,
): string {
  const cleanExplicit = (explicit ?? '').trim()
  if (cleanExplicit) return cleanExplicit
  if (!Array.isArray(tiers) || tiers.length === 0) return ''
  return tiers
    .map((tier) => {
      const amountLabel =
        Number(tier.amountInr ?? 0) > 0
          ? ` (₹${Number(tier.amountInr).toLocaleString('en-IN')})`
          : ''
      return `${tier.tierName}${amountLabel}: ${tier.deliverables}`
    })
    .join(' · ')
}

function resolveCollegeIdentity(
  rawId?: string | null,
  rawName?: string | null,
  rawCity?: string | null,
): { collegeId: string; collegeSlug: string; collegeName: string; city: string } {
  const cleanName = (rawName ?? '').trim()
  const cleanId = (rawId ?? '').trim()
  const resolvedName = cleanName || cleanId
  const derivedId = resolvedName ? slugifyName(resolvedName) : slugifyName(cleanId)
  const resolvedCity = normalizePortfolioCity(rawCity)

  return {
    collegeId: cleanId || derivedId,
    collegeSlug: cleanId || derivedId,
    collegeName: resolvedName,
    city: resolvedCity,
  }
}

const CSP_POLICY =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"

function applySecurityHeaders(
  headers: Headers,
  isHtml: boolean,
): void {
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  headers.set('X-Permitted-Cross-Domain-Policies', 'none')
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  if (isHtml) {
    if (!headers.has('Content-Security-Policy')) {
      headers.set('Content-Security-Policy', CSP_POLICY)
    }
    headers.set('Cache-Control', 'no-cache, must-revalidate')
  }
}

function withSecurityHeaders(
  response: Response,
  isHtml = false,
): Response {
  const headers = new Headers(response.headers)
  applySecurityHeaders(headers, isHtml)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

type WorkerLogLevel = 'info' | 'warn' | 'error'

function logWorkerEvent(
  level: WorkerLogLevel,
  event: string,
  fields?: Record<string, string | number | boolean | null | undefined>,
  err?: unknown,
): void {
  const payload: Record<string, unknown> = {
    ts: new Date().toISOString(),
    level,
    event,
  }
  if (fields) {
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) payload[k] = v
    }
  }
  if (err !== undefined) {
    payload.errorName = err instanceof Error ? err.name : 'UnknownError'
    payload.errorMessage =
      err instanceof Error
        ? err.message
            .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[redacted-email]')
            .slice(0, 240)
        : 'non-error thrown'
  }
  const line = JSON.stringify(payload)
  if (level === 'error') {
    console.error(line)
  } else if (level === 'warn') {
    console.warn(line)
  } else {
    console.log(line)
  }
}

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
  setCookies?: string[],
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    ...extraHeaders,
  })
  if (status === 429 && !headers.has('Retry-After')) {
    headers.set('Retry-After', '600')
  }
  applySecurityHeaders(headers, false)
  if (setCookies) {
    for (const cookie of setCookies) {
      headers.append('Set-Cookie', cookie)
    }
  }
  return new Response(JSON.stringify(body), { status, headers })
}

function sanitizeHttpUrl(raw?: string | null, maxLen = 500): string {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed || trimmed.length > maxLen) return ''
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes('.') && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
        ? `https://${trimmed}`
        : trimmed
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return ''
    }
    return parsed.toString().slice(0, maxLen)
  } catch {
    return ''
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const FORBIDDEN_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function stripUnsafeJsonKeys(value: unknown, depth = 0): unknown {
  if (depth > 16) {
    throw new Error('JSON nesting limit exceeded.')
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripUnsafeJsonKeys(item, depth + 1))
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value as Record<string, unknown>)) {
      if (FORBIDDEN_JSON_KEYS.has(key)) continue
      out[key] = stripUnsafeJsonKeys(
        (value as Record<string, unknown>)[key],
        depth + 1,
      )
    }
    return out
  }
  return value
}

class UpstreamTimeoutError extends Error {
  readonly upstream: string
  readonly timeoutMs: number

  constructor(upstream: string, timeoutMs: number) {
    super('Upstream service timed out.')
    this.name = 'UpstreamTimeoutError'
    this.upstream = upstream
    this.timeoutMs = timeoutMs
  }
}

async function fetchWithTimeout<T>(
  upstream: string,
  url: string,
  init: RequestInit,
  timeoutMs: number,
  readBody: (res: Response) => Promise<T>,
): Promise<T> {
  const { signal: parentSignal, ...restInit } = init
  const controller = new AbortController()
  let timedOut = false
  const onParentAbort = () => controller.abort(parentSignal?.reason)
  if (parentSignal) {
    if (parentSignal.aborted) {
      controller.abort(parentSignal.reason)
    } else {
      parentSignal.addEventListener('abort', onParentAbort, { once: true })
    }
  }
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  try {
    const res = await fetch(url, { ...restInit, signal: controller.signal })
    return await readBody(res)
  } catch (err) {
    if (timedOut) {
      logWorkerEvent('warn', 'upstream_timeout', {
        upstream,
        timeout_ms: timeoutMs,
      })
      throw new UpstreamTimeoutError(upstream, timeoutMs)
    }
    throw err
  } finally {
    clearTimeout(timer)
    if (parentSignal) {
      parentSignal.removeEventListener('abort', onParentAbort)
    }
  }
}

class PayloadTooLargeError extends Error {
  constructor() {
    super('Request body too large.')
  }
}

const DEFAULT_JSON_BODY_MAX_BYTES = 64 * 1024
const BRAND_OFFER_JSON_BODY_MAX_BYTES = 256 * 1024

async function readBoundedRequestText(
  request: Request,
  maxBytes: number,
): Promise<string> {
  const headerLen = Number(request.headers.get('Content-Length') || '')
  if (Number.isFinite(headerLen) && headerLen > maxBytes) {
    throw new PayloadTooLargeError()
  }
  if (!request.body) {
    return ''
  }
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value) {
        total += value.byteLength
        if (total > maxBytes) {
          await reader.cancel().catch(() => {})
          throw new PayloadTooLargeError()
        }
        chunks.push(value)
      }
    }
  } finally {
    reader.releaseLock()
  }
  const combined = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    combined.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(combined)
}

async function readSafeJsonObject(
  request: Request,
  maxBytes = DEFAULT_JSON_BODY_MAX_BYTES,
): Promise<Record<string, unknown>> {
  const rawText = await readBoundedRequestText(request, maxBytes)
  const parsed = JSON.parse(rawText) as unknown
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected JSON object body.')
  }
  return stripUnsafeJsonKeys(parsed) as Record<string, unknown>
}

function clampText(value: unknown, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen)
}

function generateSecureId(prefix: string): string {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  let suffix = ''
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += bytes[i].toString(16).padStart(2, '0')
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${suffix.toUpperCase()}`
}

function parseEmailInput(value: unknown): string {
  if (typeof value !== 'string') return ''
  const clean = value.normalize('NFC').trim().toLowerCase()
  if (!clean || clean.length > 254) return ''
  // Reject compatibility-form homoglyphs or locale-unstable case folding (e.g. U+0130)
  if (clean !== clean.normalize('NFKC').toLowerCase()) return ''
  for (let i = 0; i < clean.length; i += 1) {
    const code = clean.charCodeAt(i)
    if (code < 32 || code >= 127) return ''
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) ? clean : ''
}

function hasHoneypotTriggered(body: Record<string, unknown>): boolean {
  for (const key of ['company_hp', 'website_confirm', '_gotcha', 'honeypot']) {
    const val = body[key]
    if (typeof val === 'string' && val.trim().length > 0) {
      return true
    }
  }
  return false
}

const USER_SESSION_COOKIE = 'cf_user_session'
const OAUTH_STATE_COOKIE = 'cf_oauth_state'
const USER_SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60
const OAUTH_STATE_MAX_AGE_SEC = 15 * 60
const CURRENT_POLICY_VERSION = '2026-12-15'

function resolvePolicyVersion(raw: unknown): string {
  const clean = clampText(raw, 40)
  return clean || CURRENT_POLICY_VERSION
}

async function stampUserPolicyConsent(
  db: D1Database,
  email: string,
  acceptedAtMs: number,
  policyVersion: string,
): Promise<void> {
  if (!email) return
  try {
    await ensureAuthTables(db)
    await db
      .prepare(
        'UPDATE auth_users SET terms_accepted_at = COALESCE(terms_accepted_at, ?), policy_version = ? WHERE LOWER(email) = ?',
      )
      .bind(acceptedAtMs, policyVersion, email.trim().toLowerCase())
      .run()
  } catch {
    // Non-blocking consent audit update
  }
}

function isAllowedRequestOrigin(originStr: string): boolean {
  if (!originStr || originStr === 'null') return false
  if (CANONICAL_PUBLIC_ORIGINS.has(originStr)) return true
  try {
    const parsed = new URL(originStr)
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    )
  } catch {
    return false
  }
}

function verifySameOriginApiMutation(request: Request, url: URL): Response | null {
  const method = request.method.toUpperCase()
  if (method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
    return jsonResponse({ error: 'Cross-origin preflight is not allowed.' }, 403)
  }
  const isMutation =
    method === 'POST' ||
    method === 'PUT' ||
    method === 'PATCH' ||
    method === 'DELETE'
  if (!isMutation || !url.pathname.startsWith('/api/')) {
    return null
  }
  const fetchSite = (request.headers.get('Sec-Fetch-Site') || '').trim().toLowerCase()
  if (fetchSite === 'cross-site') {
    return jsonResponse({ error: 'Cross-origin request blocked.' }, 403)
  }
  const originHeader = request.headers.get('Origin')
  if (originHeader !== null) {
    if (!isAllowedRequestOrigin(originHeader.trim())) {
      return jsonResponse({ error: 'Cross-origin request blocked.' }, 403)
    }
    return null
  }
  const refererHeader = request.headers.get('Referer')
  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin
      if (!isAllowedRequestOrigin(refOrigin)) {
        return jsonResponse({ error: 'Cross-origin request blocked.' }, 403)
      }
    } catch {
      return jsonResponse({ error: 'Cross-origin request blocked.' }, 403)
    }
  }
  return null
}

function isLocalHttpOrigin(originOrUrl: string): boolean {
  return (
    originOrUrl.startsWith('http://localhost') ||
    originOrUrl.startsWith('http://127.0.0.1')
  )
}

const CANONICAL_PUBLIC_ORIGINS = new Set<string>([
  'https://clubfolio.in',
  'https://www.clubfolio.in',
])

function resolveAllowedOrigin(requestUrl: URL): string {
  const origin = requestUrl.origin
  if (CANONICAL_PUBLIC_ORIGINS.has(origin)) {
    return origin
  }
  if (
    requestUrl.protocol === 'http:' &&
    (requestUrl.hostname === 'localhost' || requestUrl.hostname === '127.0.0.1')
  ) {
    return origin
  }
  return 'https://clubfolio.in'
}

function buildCookieString(
  name: string,
  value: string,
  maxAgeSec: number,
  originOrUrl: string,
): string {
  const securePart = isLocalHttpOrigin(originOrUrl) ? '' : ' Secure;'
  return `${name}=${value}; Path=/; HttpOnly;${securePart} SameSite=Lax; Max-Age=${maxAgeSec}`
}

function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get('Cookie') || ''
  const out: Record<string, string> = {}
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) {
      try {
        out[key] = decodeURIComponent(val)
      } catch {
        out[key] = val
      }
    }
  }
  return out
}

class MissingServerSecretError extends Error {
  constructor() {
    super('Server configuration error.')
  }
}

let portfolioSchemaReady = false
let authSchemaReady = false
let inquirySchemaReady = false
let marketplaceSchemaReady = false
let rateLimitSchemaReady = false
let revokedTokensSchemaReady = false

async function ensureRevokedTokensTable(db: D1Database): Promise<void> {
  if (revokedTokensSchemaReady) return
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS revoked_tokens (jti TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'revoked_tokens' }, err)
  }
  revokedTokensSchemaReady = true
}

async function revokeTokenJti(
  env: Env,
  jti: string | undefined,
  expiresAtMs: number | undefined,
): Promise<void> {
  const cleanJti = clampText(jti, 128)
  if (!cleanJti || !env.DB) return
  const exp = Number.isFinite(Number(expiresAtMs))
    ? Number(expiresAtMs)
    : Date.now() + USER_SESSION_MAX_AGE_SEC * 1000
  try {
    await ensureRevokedTokensTable(env.DB)
    await env.DB.prepare(
      'INSERT OR REPLACE INTO revoked_tokens (jti, expires_at) VALUES (?, ?)',
    )
      .bind(cleanJti, exp)
      .run()
    await env.DB.prepare('DELETE FROM revoked_tokens WHERE expires_at < ?')
      .bind(Date.now())
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'revoke_token_jti_failed', undefined, err)
  }
}

async function isTokenJtiRevoked(
  env: Env,
  jti: string | undefined,
): Promise<boolean> {
  const cleanJti = clampText(jti, 128)
  if (!cleanJti || !env.DB) return false
  try {
    await ensureRevokedTokensTable(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT jti FROM revoked_tokens WHERE jti = ? AND expires_at >= ? LIMIT 1',
    )
      .bind(cleanJti, Date.now())
      .all<{ jti: string }>()
    return results.length > 0
  } catch {
    return false
  }
}

async function timingSafeEqualStrings(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder()
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ])
  const bytesA = new Uint8Array(hashA)
  const bytesB = new Uint8Array(hashB)
  let diff = 0
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i]
  }
  return diff === 0
}

async function deriveDomainHmacKey(
  rawSecret: string,
  purpose: 'admin-session' | 'user-session' | 'oauth-state',
): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${purpose}:${rawSecret}`),
  )
  return crypto.subtle.importKey(
    'raw',
    digest,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function checkRateLimit(
  request: Request,
  db: D1Database | undefined,
  bucket: string,
  maxRequests = 12,
  windowMs = 10 * 60 * 1000,
  subjectKey?: string,
  failClosedOnError = false,
): Promise<boolean> {
  if (!db) return true
  try {
    if (!rateLimitSchemaReady) {
      await db
        .prepare(
          'CREATE TABLE IF NOT EXISTS rate_limits (rate_key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)',
        )
        .run()
      rateLimitSchemaReady = true
    }
    // Only trust edge-injected CF-Connecting-IP; ignore spoofable X-Forwarded-For.
    const rawIp = request.headers.get('CF-Connecting-IP') || 'local'
    const ip = rawIp.trim().slice(0, 64) || 'local'
    const keys = [`${bucket}:ip:${ip}`]
    const cleanSubject = (subjectKey || '').trim().toLowerCase().slice(0, 120)
    if (cleanSubject) {
      keys.push(`${bucket}:acct:${cleanSubject}`)
    }
    const now = Date.now()
    for (const key of keys) {
      const { results } = await db
        .prepare('SELECT count, reset_at FROM rate_limits WHERE rate_key = ? LIMIT 1')
        .bind(key)
        .all<{ count: number; reset_at: number }>()
      const current = results[0]
      if (!current || Number(current.reset_at) <= now) {
        await db
          .prepare(
            'INSERT INTO rate_limits (rate_key, count, reset_at) VALUES (?, ?, ?) ON CONFLICT(rate_key) DO UPDATE SET count = excluded.count, reset_at = excluded.reset_at',
          )
          .bind(key, 1, now + windowMs)
          .run()
        continue
      }
      const nextCount = Number(current.count) + 1
      if (nextCount > maxRequests) {
        return false
      }
      await db
        .prepare('UPDATE rate_limits SET count = ? WHERE rate_key = ?')
        .bind(nextCount, key)
        .run()
    }
    if (Math.floor(now / 1000) % 25 === 0) {
      await db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').bind(now).run()
    }
    return true
  } catch (err) {
    logWorkerEvent('warn', 'rate_limit_check_skipped', { bucket, failClosed: failClosedOnError }, err)
    return !failClosedOnError
  }
}

function normalizeName(name: string): string {
  return name.normalize('NFC').trim().toLowerCase()
}

function slugifyName(name: string): string {
  const slug = name
    .normalize('NFC')
    .slice(0, 160)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'student-club'
}

const PUBLIC_DESCRIPTION_BLOCKED_PATTERN =
  /₹|\brs\.?\b|\binr\b|\brupees?\b|\$|\busd\b|\blakhs?\b|\bcrores?\b|\bthousands?\b|\bsponsorship\s+(?:tier|tiers|amount|fee|fees|budget|cost|price|pricing|package|packages|deck|ask)\b|\b(?:tier\s+(?:pricing|details|amounts?|benefits)|title\s+sponsor|associate\s+partner|gold\s+partner|silver\s+partner|platinum\s+partner|bronze\s+partner|cash\s+ask|target\s+amount|powered\s+by\b)|\b(?:budget|fee|fees|cost|price|pricing|amount)\s*[:=-]\s*\d|\S+@\S+\.\S+|https?:\/\/\S+|www\.\S+|(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/i

function sanitizePublicEventDescription(raw?: string | null): string {
  const text = String(raw ?? '').trim()
  if (!text) return ''

  const keptLines: string[] = []
  for (const rawLine of text.split(/\r?\n+/)) {
    const line = rawLine.trim()
    if (!line) continue
    const sentences = line.split(/(?<=[.!?])\s+/)
    const safeSentences = sentences
      .map((s) => s.trim())
      .filter((s) => s && !PUBLIC_DESCRIPTION_BLOCKED_PATTERN.test(s))
    if (safeSentences.length > 0) {
      keptLines.push(safeSentences.join(' '))
    }
  }

  const joined = keptLines.join('\n').replace(/[ \t]{2,}/g, ' ').trim()
  if (!joined) return ''
  if (joined.length <= 1200) return joined
  const sliced = joined.slice(0, 1200)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 800 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function selectLatestPortfoliosPerClub(
  items: PortfolioStored[],
): PortfolioStored[] {
  const sorted = [...items].sort((a, b) => {
    const aUpdated = Math.max(timestampToMs(a.updatedAt), timestampToMs(a.createdAt))
    const bUpdated = Math.max(timestampToMs(b.updatedAt), timestampToMs(b.createdAt))
    if (bUpdated !== aUpdated) return bUpdated - aUpdated
    return timestampToMs(b.createdAt) - timestampToMs(a.createdAt)
  })

  const seen = new Set<string>()
  const latest: PortfolioStored[] = []
  for (const item of sorted) {
    const college = resolveCollegeIdentity(
      item.collegeId || item.collegeSlug,
      item.collegeName,
      item.city,
    )
    const collegeKey = normalizeName(
      college.collegeId || college.collegeSlug || college.collegeName,
    )
    const clubKey = normalizeName(
      item.clubName || item.clubSlug || item.committeeSlug,
    )
    const dedupeKey = `${collegeKey}::${clubKey}`
    if (collegeKey && clubKey && seen.has(dedupeKey)) continue
    if (collegeKey && clubKey) seen.add(dedupeKey)
    latest.push(item)
  }
  return latest
}

function toPublicPortfolio(item: PortfolioStored): PortfolioPublic {
  const college = resolveCollegeIdentity(
    item.collegeId || item.collegeSlug,
    item.collegeName,
    item.city,
  )
  const resolvedEventName = item.eventName || item.eventTitle || ''
  return {
    id: item.id,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    city: college.city || item.city || '',
    stream: item.stream || '',
    clubSlug: item.clubSlug,
    committeeSlug: item.committeeSlug,
    clubName: item.clubName,
    domainTag: item.domainTag,
    eventName: resolvedEventName,
    eventDescription: sanitizePublicEventDescription(item.description),
  }
}

function toUnlockedPortfolio(item: PortfolioStored): PortfolioUnlocked {
  const college = resolveCollegeIdentity(
    item.collegeId || item.collegeSlug,
    item.collegeName,
    item.city,
  )
  return {
    ...item,
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    city: college.city || item.city || '',
    stream: item.stream || '',
    ownerEmail: normalizeName(item.ownerEmail || item.contactEmail),
    headName: item.leadName,
    headEmail: item.contactEmail,
    headPhone: item.contactPhone,
    eventDates: item.eventSchedule,
    pastSponsors: item.pastTrackRecord ?? '',
    brochureUrl: item.brochureUrl ?? item.deckUrl ?? '',
  }
}

function canEmailEditClub(existing: PortfolioStored, email: string): boolean {
  const clean = normalizeName(email)
  if (!clean) return false
  const owner = normalizeName(existing.ownerEmail ?? '')
  if (owner) {
    return owner === clean
  }
  return normalizeName(existing.contactEmail ?? '') === clean
}

async function ensureTable(db: D1Database): Promise<void> {
  if (portfolioSchemaReady) return
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS club_portfolios (id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, college_id TEXT NOT NULL, college_name TEXT NOT NULL, club_name TEXT NOT NULL, domain_tag TEXT, head_name TEXT NOT NULL, head_email TEXT NOT NULL, head_phone TEXT NOT NULL, event_title TEXT, event_dates TEXT, event_start_date TEXT, event_end_date TEXT, expected_footfall TEXT, sponsorship_tiers TEXT, past_sponsors TEXT, brochure_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    // Allow PRAGMA inspection if table already exists; rethrow unexpected DB failure below if PRAGMA also fails
    logWorkerEvent('warn', 'schema_create_check', { table: 'club_portfolios' }, err)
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
    ['city', "TEXT DEFAULT ''"],
    ['stream', "TEXT DEFAULT ''"],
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
    ['event_name', 'TEXT'],
    ['event_title', 'TEXT'],
    ['event_dates', 'TEXT'],
    ['event_schedule', "TEXT DEFAULT ''"],
    ['event_start_date', 'TEXT'],
    ['event_end_date', 'TEXT'],
    ['description', 'TEXT'],
    ['footfall', 'TEXT'],
    ['expected_footfall', 'TEXT'],
    ['target_audience', "TEXT DEFAULT ''"],
    ['deliverables', 'TEXT'],
    ['sponsorship_tiers', 'TEXT'],
    ['sponsorship_tiers_json', "TEXT DEFAULT '[]'"],
    ['past_sponsors', 'TEXT'],
    ['past_track_record', 'TEXT'],
    ['brochure_url', 'TEXT'],
    ['deck_url', 'TEXT'],
    ['terms_accepted_at', 'INTEGER'],
    ['policy_version', 'TEXT'],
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

  portfolioSchemaReady = true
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
  const rawCity = pickStr(row, ['city'])
  const college = resolveCollegeIdentity(rawCollegeId, rawCollegeName, rawCity)
  const stream = pickStr(row, ['stream'])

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

  const eventName = pickStr(row, [
    'event_name',
    'eventName',
    'event_title',
    'eventTitle',
  ])
  const eventTitle = pickStr(row, ['event_title', 'eventTitle']) || eventName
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
  const description = pickStr(row, ['description']) || undefined

  const rawFootfall =
    row.footfall ?? row.expected_footfall ?? row.expectedFootfall ?? 0
  const parsedFootfall = Number(String(rawFootfall).replace(/[^\d.-]/g, ''))
  const expectedFootfall = Number.isFinite(parsedFootfall)
    ? parsedFootfall
    : 0

  const targetAudience = pickStr(row, ['target_audience', 'targetAudience'])
  const deliverables = summarizeDeliverables(
    tiers,
    pickStr(row, ['deliverables']),
  ) || undefined
  const pastTrackRecord =
    pickStr(row, [
      'past_sponsors',
      'pastSponsors',
      'past_track_record',
      'pastTrackRecord',
    ]) || undefined
  const rawDeckUrl =
    pickStr(row, ['brochure_url', 'brochureUrl', 'deck_url', 'deckUrl']) ||
    undefined
  const deckUrl = rawDeckUrl ? sanitizeHttpUrl(rawDeckUrl) || undefined : undefined

  const createdRaw = row.created_at ?? row.createdAt ?? ''
  const updatedRaw = row.updated_at ?? row.updatedAt ?? createdRaw

  return {
    id: pickStr(row, ['id', 'ID']),
    collegeId: college.collegeId,
    collegeSlug: college.collegeSlug,
    collegeName: college.collegeName,
    city: college.city || rawCity,
    stream,
    committeeSlug,
    clubSlug,
    clubName,
    domainTag: pickStr(row, ['domain_tag', 'domainTag']) || undefined,
    ownerEmail,
    leadName,
    contactEmail,
    contactPhone,
    eventName,
    eventTitle,
    eventSchedule,
    eventStartDate,
    eventEndDate,
    description,
    footfall: expectedFootfall,
    expectedFootfall,
    targetAudience,
    deliverables,
    sponsorshipTiers: tiers,
    pastTrackRecord,
    brochureUrl: deckUrl,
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
    (a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt),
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

function validateSponsorshipTiers(
  raw: unknown,
): { ok: true; tiers: PortfolioStored['sponsorshipTiers'] } | { ok: false; error: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'Sponsorship tiers must be a list.' }
  }
  if (raw.length === 0 || raw.length > 20) {
    return { ok: false, error: 'Please include between 1 and 20 sponsorship tiers.' }
  }
  const clean: PortfolioStored['sponsorshipTiers'] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Invalid sponsorship tier entry.' }
    }
    const rec = item as Record<string, unknown>
    const tierName = clampText(rec.tierName, 120)
    const deliverables = clampText(rec.deliverables, 1000)
    const amount = Number(rec.amountInr)
    if (!tierName || !deliverables || !Number.isFinite(amount) || amount < 0 || amount > 50_000_000) {
      return {
        ok: false,
        error: 'Each tier requires a name, deliverables, and a valid INR amount (0 - 50,000,000).',
      }
    }
    clean.push({
      tierName,
      amountInr: Math.round(amount),
      deliverables,
    })
  }
  return { ok: true, tiers: clean }
}

async function handleClaimPortfolioEdit(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse(
      {
        persisted: true,
        verified: false,
        error: 'Please sign in with Google first.',
      },
      401,
    )
  }

  const allowed = await checkRateLimit(
    request,
    env.DB,
    'portfolios_claim_edit',
    20,
    10 * 60 * 1000,
    session.email,
  )
  if (!allowed) {
    return jsonResponse(
      {
        persisted: true,
        verified: false,
        error: 'Too many requests. Please wait a few minutes and try again.',
      },
      429,
    )
  }

  let body: { id?: string } = {}
  try {
    body = (await readSafeJsonObject(request)) as { id?: string }
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return jsonResponse({ persisted: true, verified: false, error: 'Request payload too large.' }, 413)
    }
    return jsonResponse({ persisted: true, verified: false, error: 'Invalid JSON body.' }, 400)
  }

  const targetId = clampText(body?.id, 120)
  const cleanEmail = session.email
  if (!targetId || !cleanEmail) {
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
      const existing = allItems.find((item) => item.id === targetId)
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
      logWorkerEvent('error', 'd1_error', { route: 'POST /api/portfolios/claim-edit' }, err)
      return jsonResponse(
        {
          persisted: false,
          verified: false,
          error: 'Database error verifying portfolio ownership.',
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

  return jsonResponse({ persisted: false, verified: false }, 500)
}

async function handlePortfoliosApi(
  request: Request,
  env: Env,
  pathId?: string,
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)
  const college = clampText(url.searchParams.get('college'), 160) || null
  const club = clampText(url.searchParams.get('club'), 160) || null
  const deleteId = clampText(pathId || url.searchParams.get('id'), 160) || null

  if (request.method === 'GET') {
    if (env.DB) {
      try {
        const allItems = await readAllPortfoliosFromD1(env.DB)
        return jsonResponse({
          persisted: true,
          portfolios: selectLatestPortfoliosPerClub(
            filterList(allItems, college, club),
          ).map(toPublicPortfolio),
        })
      } catch (err) {
        logWorkerEvent('error', 'd1_error', { route: 'GET /api/portfolios' }, err)
        return jsonResponse(
          {
            persisted: false,
            portfolios: [],
            error: 'Failed to read portfolios.',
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
        portfolios: selectLatestPortfoliosPerClub(
          filterList(stored, college, club),
        ).map(toPublicPortfolio),
      })
    }

    return jsonResponse(
      {
        persisted: false,
        portfolios: [],
        error: 'Service storage is unavailable.',
      },
      500,
    )
  }

  if (request.method === 'POST') {
    const userSession = await verifyUserSessionFromRequest(request, env)
    if (!userSession) {
      return jsonResponse({ error: 'Please sign in with Google first.' }, 401)
    }

    const allowed = await checkRateLimit(
      request,
      env.DB,
      'portfolios_write',
      12,
      10 * 60 * 1000,
      userSession.email,
    )
    if (!allowed) {
      return jsonResponse(
        { error: 'Too many requests. Please wait a few minutes and try again.' },
        429,
      )
    }

    let payload: Record<string, unknown>
    try {
      payload = await readSafeJsonObject(request)
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        return jsonResponse({ error: 'Request payload too large.' }, 413)
      }
      return jsonResponse({ error: 'Invalid JSON body.' }, 400)
    }

    if (hasHoneypotTriggered(payload)) {
      return jsonResponse({ error: 'Invalid portfolio payload.' }, 400)
    }
    if (payload.eligibilityConfirmed !== true) {
      return jsonResponse(
        { error: 'Please confirm that you are 18+ and an authorized club representative.' },
        400,
      )
    }

    const cleanId = generateSecureId('PORT')
    const cleanClubName = clampText(payload.clubName, 160)
    const rawCollegeName = clampText(payload.collegeName, 200)
    const rawCity = normalizePortfolioCity(clampText(payload.city, 40))
    const rawStream = clampText(payload.stream, 100)
    const resolvedCollege = resolveCollegeIdentity(
      clampText(payload.collegeId || payload.collegeSlug, 120),
      rawCollegeName,
      rawCity,
    )
    if (!resolvedCollege.collegeName || resolvedCollege.collegeName.length < 2 || !cleanClubName) {
      return jsonResponse({ error: 'Invalid portfolio payload.' }, 400)
    }
    if (!rawCity) {
      return jsonResponse({ error: 'Please select Mumbai or Navi Mumbai as the campus city.' }, 400)
    }
    if (!rawStream) {
      return jsonResponse({ error: 'Please select a college stream.' }, 400)
    }

    const leadName = clampText(payload.leadName, 120)
    const contactEmail = parseEmailInput(payload.contactEmail)
    const contactPhone = clampText(payload.contactPhone, 30)
    const eventTitle = clampText(payload.eventTitle || payload.eventName, 180)
    const eventName = clampText(payload.eventName || payload.eventTitle, 180)
    const eventSchedule = clampText(payload.eventSchedule, 160)
    const description = clampText(payload.description, 2000) || undefined
    const targetAudience = clampText(payload.targetAudience, 300)
    const domainTag = clampText(payload.domainTag, 120) || undefined
    const pastTrackRecord = clampText(payload.pastTrackRecord, 1200) || undefined
    const rawDeckUrl = clampText(payload.brochureUrl || payload.deckUrl, 500)
    const sanitizedDeckUrl = rawDeckUrl ? sanitizeHttpUrl(rawDeckUrl) : ''
    if (rawDeckUrl && !sanitizedDeckUrl) {
      return jsonResponse({ error: 'Please enter a valid http(s) URL for the brochure or deck.' }, 400)
    }

    const footfallNum = Number(payload.footfall ?? payload.expectedFootfall ?? 0)
    if (!Number.isFinite(footfallNum) || footfallNum < 1 || footfallNum > 500_000) {
      return jsonResponse({ error: 'Expected student footfall must be between 1 and 500,000.' }, 400)
    }

    if (!leadName || !contactEmail || contactPhone.replace(/\D/g, '').length < 6 || !eventTitle || !eventSchedule || !targetAudience) {
      return jsonResponse({ error: 'Please complete all required club and event fields.' }, 400)
    }

    const tiersResult = validateSponsorshipTiers(payload.sponsorshipTiers)
    if (!tiersResult.ok) {
      return jsonResponse({ error: tiersResult.error }, 400)
    }

    const deliverablesSummary = summarizeDeliverables(
      tiersResult.tiers,
      clampText(payload.deliverables, 2000),
    )

    const policyVersion = resolvePolicyVersion(payload.policyVersion)
    const resolvedSlug =
      clampText(payload.clubSlug, 120) ||
      clampText(payload.committeeSlug, 120) ||
      slugifyName(cleanClubName)
    const normalizedClubName = normalizeName(cleanClubName)
    const nowMs = Date.now()
    const nowIso = new Date(nowMs).toISOString()
    const ownerEmail = userSession.email

    const normalizedRecord: PortfolioStored = {
      id: cleanId,
      collegeId: resolvedCollege.collegeId,
      collegeSlug: resolvedCollege.collegeSlug,
      collegeName: resolvedCollege.collegeName,
      city: rawCity,
      stream: rawStream,
      committeeSlug: clampText(payload.committeeSlug, 120) || resolvedSlug,
      clubSlug: resolvedSlug,
      clubName: cleanClubName,
      domainTag,
      ownerEmail,
      leadName,
      contactEmail,
      contactPhone,
      eventName,
      eventTitle,
      eventSchedule,
      eventStartDate: clampText(payload.eventStartDate, 40) || undefined,
      eventEndDate: clampText(payload.eventEndDate, 40) || undefined,
      description,
      footfall: Math.round(footfallNum),
      expectedFootfall: Math.round(footfallNum),
      targetAudience,
      deliverables: deliverablesSummary,
      sponsorshipTiers: tiersResult.tiers,
      pastTrackRecord,
      brochureUrl: sanitizedDeckUrl || undefined,
      deckUrl: sanitizedDeckUrl || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    if (env.DB) {
      try {
        await ensureTable(env.DB)
        const existingAll = await readAllPortfoliosFromD1(env.DB)
        const duplicate = existingAll.find(
          (item) =>
            (normalizeName(item.collegeId || item.collegeSlug) ===
              normalizeName(normalizedRecord.collegeId) ||
              normalizeName(item.collegeName) ===
                normalizeName(normalizedRecord.collegeName)) &&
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
            id, owner_email, college_id, college_name, college_slug, city, stream, committee_slug,
            club_slug, club_name, normalized_club_name, domain_tag,
            head_name, head_email, head_phone, lead_name, contact_email, contact_phone,
            passcode, event_name, event_title, event_dates, event_schedule, event_start_date, event_end_date,
            description, footfall, expected_footfall, target_audience, deliverables, sponsorship_tiers, sponsorship_tiers_json,
            past_sponsors, past_track_record, brochure_url, deck_url, terms_accepted_at, policy_version, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
          .bind(
            normalizedRecord.id,
            ownerEmail || normalizedRecord.contactEmail.toLowerCase(),
            normalizedRecord.collegeId,
            normalizedRecord.collegeName,
            normalizedRecord.collegeSlug,
            normalizedRecord.city,
            normalizedRecord.stream,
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
            normalizedRecord.eventName,
            normalizedRecord.eventTitle,
            normalizedRecord.eventSchedule,
            normalizedRecord.eventSchedule,
            normalizedRecord.eventStartDate ?? null,
            normalizedRecord.eventEndDate ?? null,
            normalizedRecord.description ?? null,
            String(normalizedRecord.footfall ?? 0),
            String(normalizedRecord.expectedFootfall ?? 0),
            normalizedRecord.targetAudience,
            normalizedRecord.deliverables ?? null,
            tiersJson,
            tiersJson,
            normalizedRecord.pastTrackRecord ?? null,
            normalizedRecord.pastTrackRecord ?? null,
            normalizedRecord.deckUrl ?? null,
            normalizedRecord.deckUrl ?? null,
            nowMs,
            policyVersion,
            nowMs,
            nowMs,
          )
          .run()

        await stampUserPolicyConsent(env.DB, ownerEmail, nowMs, policyVersion)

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
        logWorkerEvent('error', 'd1_error', { route: 'POST /api/portfolios' }, err)
        return jsonResponse(
          {
            persisted: false,
            error: 'Failed to save club portfolio.',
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
        error: 'Service storage is unavailable.',
      },
      500,
    )
  }

  if (request.method === 'PUT') {
    const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
    const userSession = adminSession
      ? null
      : await verifyUserSessionFromRequest(request, env)
    if (!adminSession && !userSession) {
      return jsonResponse({ error: 'Please sign in with Google first.' }, 401)
    }

    const allowed = await checkRateLimit(
      request,
      env.DB,
      'portfolios_write',
      20,
      10 * 60 * 1000,
      adminSession ? adminSession.email : userSession?.email,
    )
    if (!allowed) {
      return jsonResponse(
        { error: 'Too many requests. Please wait a few minutes and try again.' },
        429,
      )
    }

    let body: Record<string, unknown>
    try {
      body = await readSafeJsonObject(request)
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        return jsonResponse({ error: 'Request payload too large.' }, 413)
      }
      return jsonResponse({ error: 'Invalid JSON body.' }, 400)
    }

    const targetId = pathId || clampText(body?.id, 120)
    const cleanClubName = clampText(body?.clubName, 160)
    const rawCity =
      body?.city !== undefined
        ? normalizePortfolioCity(clampText(body.city, 40))
        : undefined
    if (body?.city !== undefined && !rawCity) {
      return jsonResponse({ error: 'Please select Mumbai or Navi Mumbai as the campus city.' }, 400)
    }
    const rawStream =
      body?.stream !== undefined ? clampText(body.stream, 100) : undefined
    const resolvedCollege = resolveCollegeIdentity(
      clampText(body?.collegeId || body?.collegeSlug, 120),
      clampText(body?.collegeName, 200),
      rawCity,
    )
    if (!targetId || !resolvedCollege.collegeName || !cleanClubName) {
      return jsonResponse({ error: 'Invalid update payload.' }, 400)
    }

    const rawDeckUrl = clampText(body?.deckUrl, 500)
    const sanitizedDeckUrl = rawDeckUrl ? sanitizeHttpUrl(rawDeckUrl) : ''
    if (rawDeckUrl && !sanitizedDeckUrl) {
      return jsonResponse({ error: 'Please enter a valid http(s) URL for the brochure or deck.' }, 400)
    }

    const footfallNum =
      body?.expectedFootfall !== undefined ? Number(body.expectedFootfall) : undefined
    if (
      footfallNum !== undefined &&
      (!Number.isFinite(footfallNum) || footfallNum < 1 || footfallNum > 500_000)
    ) {
      return jsonResponse({ error: 'Expected student footfall must be between 1 and 500,000.' }, 400)
    }

    let validatedTiers: PortfolioStored['sponsorshipTiers'] | undefined
    if (body?.sponsorshipTiers !== undefined) {
      const tiersResult = validateSponsorshipTiers(body.sponsorshipTiers)
      if (!tiersResult.ok) {
        return jsonResponse({ error: tiersResult.error }, 400)
      }
      validatedTiers = tiersResult.tiers
    }

    const actorEmail = adminSession ? adminSession.email : (userSession?.email ?? '')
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

        if (!adminSession && !canEmailEditClub(existing, actorEmail)) {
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
            (normalizeName(item.collegeId || item.collegeSlug) ===
              normalizeName(resolvedCollege.collegeId) ||
              normalizeName(item.collegeName) ===
                normalizeName(resolvedCollege.collegeName)) &&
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

        const parsedContactEmail =
          body?.contactEmail !== undefined
            ? parseEmailInput(body.contactEmail)
            : existing.contactEmail
        if (body?.contactEmail !== undefined && !parsedContactEmail) {
          return jsonResponse({ error: 'Please enter a valid Club Head email.' }, 400)
        }
        const nextContactEmail = parsedContactEmail
        const nextOwnerEmail = normalizeName(
          existing.ownerEmail || (adminSession ? nextContactEmail : actorEmail) || nextContactEmail,
        )
        const nextEventName =
          body?.eventName !== undefined || body?.eventTitle !== undefined
            ? clampText(body?.eventName || body?.eventTitle, 180)
            : existing.eventName || existing.eventTitle
        const nextTiers = validatedTiers ?? existing.sponsorshipTiers
        const nextDeliverables = summarizeDeliverables(
          nextTiers,
          body?.deliverables !== undefined
            ? clampText(body.deliverables, 2000)
            : existing.deliverables,
        )
        const nextFootfall =
          footfallNum !== undefined ? Math.round(footfallNum) : existing.expectedFootfall
        const nextBrochure =
          body?.brochureUrl !== undefined || body?.deckUrl !== undefined
            ? sanitizedDeckUrl || undefined
            : existing.brochureUrl ?? existing.deckUrl

        const updated: PortfolioStored = {
          ...existing,
          collegeId: resolvedCollege.collegeId,
          collegeSlug: resolvedCollege.collegeSlug,
          collegeName: resolvedCollege.collegeName,
          city: rawCity || existing.city || '',
          stream: rawStream !== undefined ? rawStream : existing.stream || '',
          clubSlug: nextClubSlug,
          committeeSlug: nextClubSlug,
          clubName: cleanClubName,
          domainTag:
            body?.domainTag !== undefined
              ? clampText(body.domainTag, 120) || undefined
              : existing.domainTag,
          ownerEmail: nextOwnerEmail,
          leadName:
            body?.leadName !== undefined
              ? clampText(body.leadName, 120)
              : existing.leadName,
          contactEmail: nextContactEmail,
          contactPhone:
            body?.contactPhone !== undefined
              ? clampText(body.contactPhone, 30)
              : existing.contactPhone,
          eventName: nextEventName,
          eventTitle: nextEventName,
          eventSchedule:
            body?.eventSchedule !== undefined
              ? clampText(body.eventSchedule, 160)
              : existing.eventSchedule,
          eventStartDate:
            body?.eventStartDate !== undefined
              ? clampText(body.eventStartDate, 40) || undefined
              : existing.eventStartDate,
          eventEndDate:
            body?.eventEndDate !== undefined
              ? clampText(body.eventEndDate, 40) || undefined
              : existing.eventEndDate,
          description:
            body?.description !== undefined
              ? clampText(body.description, 2000) || undefined
              : existing.description,
          footfall: nextFootfall,
          expectedFootfall: nextFootfall,
          targetAudience:
            body?.targetAudience !== undefined
              ? clampText(body.targetAudience, 300)
              : existing.targetAudience,
          deliverables: nextDeliverables || undefined,
          sponsorshipTiers: nextTiers,
          pastTrackRecord:
            body?.pastTrackRecord !== undefined
              ? clampText(body.pastTrackRecord, 1200) || undefined
              : existing.pastTrackRecord,
          brochureUrl: nextBrochure,
          deckUrl: nextBrochure,
          updatedAt: nowIso,
        }

        const tiersJson = JSON.stringify(updated.sponsorshipTiers)
        const { meta } = await env.DB.prepare(
          `UPDATE club_portfolios SET
            owner_email = ?,
            college_id = ?,
            college_name = ?,
            college_slug = ?,
            city = ?,
            stream = ?,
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
            event_name = ?,
            event_title = ?,
            event_dates = ?,
            event_schedule = ?,
            event_start_date = ?,
            event_end_date = ?,
            description = ?,
            footfall = ?,
            expected_footfall = ?,
            target_audience = ?,
            deliverables = ?,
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
            updated.city,
            updated.stream,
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
            updated.eventName,
            updated.eventTitle,
            updated.eventSchedule,
            updated.eventSchedule,
            updated.eventStartDate ?? null,
            updated.eventEndDate ?? null,
            updated.description ?? null,
            String(updated.footfall ?? 0),
            String(updated.expectedFootfall ?? 0),
            updated.targetAudience,
            updated.deliverables ?? null,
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
              id, owner_email, college_id, college_name, college_slug, city, stream, committee_slug,
              club_slug, club_name, normalized_club_name, domain_tag,
              head_name, head_email, head_phone, lead_name, contact_email, contact_phone,
              passcode, event_name, event_title, event_dates, event_schedule, event_start_date, event_end_date,
              description, footfall, expected_footfall, target_audience, deliverables, sponsorship_tiers, sponsorship_tiers_json,
              past_sponsors, past_track_record, brochure_url, deck_url, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
            .bind(
              updated.id,
              updated.ownerEmail ?? nextContactEmail.toLowerCase(),
              updated.collegeId,
              updated.collegeName,
              updated.collegeSlug,
              updated.city,
              updated.stream,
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
              updated.eventName,
              updated.eventTitle,
              updated.eventSchedule,
              updated.eventSchedule,
              updated.eventStartDate ?? null,
              updated.eventEndDate ?? null,
              updated.description ?? null,
              String(updated.footfall ?? 0),
              String(updated.expectedFootfall ?? 0),
              updated.targetAudience,
              updated.deliverables ?? null,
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
        logWorkerEvent('error', 'd1_error', { route: 'PUT /api/portfolios' }, err)
        return jsonResponse(
          {
            persisted: false,
            error: 'Failed to update club portfolio.',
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
      if (!adminSession && !canEmailEditClub(existing, actorEmail)) {
        return jsonResponse(
          { error: 'Only the registered Club Head email can edit this club portfolio.' },
          403,
        )
      }

      const parsedContactEmail =
        body?.contactEmail !== undefined
          ? parseEmailInput(body.contactEmail)
          : existing.contactEmail
      if (body?.contactEmail !== undefined && !parsedContactEmail) {
        return jsonResponse({ error: 'Please enter a valid Club Head email.' }, 400)
      }
      const nextContactEmail = parsedContactEmail
      const nextOwnerEmail = normalizeName(
        existing.ownerEmail || nextContactEmail || actorEmail,
      )

      const nextEventName =
        body?.eventName !== undefined || body?.eventTitle !== undefined
          ? clampText(body?.eventName || body?.eventTitle, 180)
          : existing.eventName || existing.eventTitle
      const nextTiers = validatedTiers ?? existing.sponsorshipTiers
      const nextDeliverables = summarizeDeliverables(
        nextTiers,
        body?.deliverables !== undefined
          ? clampText(body.deliverables, 2000)
          : existing.deliverables,
      )
      const nextFootfall =
        footfallNum !== undefined ? Math.round(footfallNum) : existing.expectedFootfall
      const nextBrochure =
        body?.brochureUrl !== undefined || body?.deckUrl !== undefined
          ? sanitizedDeckUrl || undefined
          : existing.brochureUrl ?? existing.deckUrl

      const updated: PortfolioStored = {
        ...existing,
        collegeId: resolvedCollege.collegeId,
        collegeSlug: resolvedCollege.collegeSlug,
        collegeName: resolvedCollege.collegeName,
        city: rawCity || existing.city || '',
        stream: rawStream !== undefined ? rawStream : existing.stream || '',
        clubSlug: nextClubSlug,
        committeeSlug: nextClubSlug,
        clubName: cleanClubName,
        domainTag:
          body?.domainTag !== undefined
            ? clampText(body.domainTag, 120) || undefined
            : existing.domainTag,
        ownerEmail: nextOwnerEmail,
        leadName:
          body?.leadName !== undefined
            ? clampText(body.leadName, 120)
            : existing.leadName,
        contactEmail: nextContactEmail,
        contactPhone:
          body?.contactPhone !== undefined
            ? clampText(body.contactPhone, 30)
            : existing.contactPhone,
        eventName: nextEventName,
        eventTitle: nextEventName,
        eventSchedule:
          body?.eventSchedule !== undefined
            ? clampText(body.eventSchedule, 160)
            : existing.eventSchedule,
        eventStartDate:
          body?.eventStartDate !== undefined
            ? clampText(body.eventStartDate, 40) || undefined
            : existing.eventStartDate,
        eventEndDate:
          body?.eventEndDate !== undefined
            ? clampText(body.eventEndDate, 40) || undefined
            : existing.eventEndDate,
        description:
          body?.description !== undefined
            ? clampText(body.description, 2000) || undefined
            : existing.description,
        footfall: nextFootfall,
        expectedFootfall: nextFootfall,
        targetAudience:
          body?.targetAudience !== undefined
            ? clampText(body.targetAudience, 300)
            : existing.targetAudience,
        deliverables: nextDeliverables || undefined,
        sponsorshipTiers: nextTiers,
        pastTrackRecord:
          body?.pastTrackRecord !== undefined
            ? clampText(body.pastTrackRecord, 1200) || undefined
            : existing.pastTrackRecord,
        brochureUrl: nextBrochure,
        deckUrl: nextBrochure,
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
        error: 'Service storage is unavailable.',
      },
      500,
    )
  }

  if (request.method === 'DELETE' && deleteId) {
    const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
    const userSession = adminSession
      ? null
      : await verifyUserSessionFromRequest(request, env)
    if (!adminSession && !userSession) {
      return jsonResponse({ error: 'Authentication required.' }, 401)
    }

    const allowed = await checkRateLimit(
      request,
      env.DB,
      'portfolios_delete',
      20,
      10 * 60 * 1000,
      adminSession ? adminSession.email : userSession?.email,
    )
    if (!allowed) {
      return jsonResponse(
        { error: 'Too many requests. Please wait a few minutes and try again.' },
        429,
      )
    }

    if (env.DB) {
      await ensureTable(env.DB)
      const allItems = await readAllPortfoliosFromD1(env.DB)
      const existing = allItems.find((item) => item.id === deleteId)
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }
      if (!adminSession && !canEmailEditClub(existing, userSession?.email ?? '')) {
        return jsonResponse(
          { error: 'Only the registered Club Head email can delete this club portfolio.' },
          403,
        )
      }
      await env.DB.prepare('DELETE FROM club_portfolios WHERE id = ?')
        .bind(deleteId)
        .run()
      try {
        await env.DB.prepare('DELETE FROM portfolios WHERE id = ?')
          .bind(deleteId)
          .run()
      } catch {
        // Ignore if legacy table does not exist
      }
      return jsonResponse({ persisted: true, deleted: deleteId })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ??
        []
      const existing = stored.find((item) => item.id === deleteId)
      if (!existing) {
        return jsonResponse({ error: 'Club record not found.' }, 404)
      }
      if (!adminSession && !canEmailEditClub(existing, userSession?.email ?? '')) {
        return jsonResponse(
          { error: 'Only the registered Club Head email can delete this club portfolio.' },
          403,
        )
      }
      const next = stored.filter((item) => item.id !== deleteId)
      await env.PORTFOLIOS_KV.put(KV_KEY, JSON.stringify(next))
      return jsonResponse({ persisted: true, deleted: deleteId })
    }

    return jsonResponse({ error: 'Database not configured.' }, 500)
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

interface StatsDayRow {
  day: string | null
  cnt: number
}

interface StatsTimelineBucket {
  label: string
  clubs: number
  brands: number
  connections: number
  total: number
}

function getUtcWeekKey(isoDay: string): string {
  const parts = isoDay.split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return ''
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
  // Align to Monday UTC for stable weekly buckets
  const dow = (dt.getUTCDay() + 6) % 7
  dt.setUTCDate(dt.getUTCDate() - dow)
  const y = dt.getUTCFullYear()
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const d = String(dt.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatMonthBucketLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return ym
  return `${SHORT_MONTHS[m - 1]} ${y}`
}

function formatWeekBucketLabel(isoDay: string): string {
  const [, m, d] = isoDay.split('-').map(Number)
  if (!Number.isFinite(m) || !Number.isFinite(d) || m < 1 || m > 12) return isoDay
  return `${SHORT_MONTHS[m - 1]} ${d}`
}

function dayEpochMs(isoDay: string): number {
  const parts = isoDay.split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return 0
  return Date.UTC(parts[0], parts[1] - 1, parts[2])
}

async function queryStatsDayCounts(
  db: D1Database,
  table: 'club_portfolios' | 'brand_offers' | 'club_pitches' | 'sponsorship_inquiries',
  hasUpdatedFallback: boolean,
): Promise<StatsDayRow[]> {
  const tsExpr = hasUpdatedFallback
    ? 'COALESCE(NULLIF(created_at, 0), updated_at, 0)'
    : 'created_at'
  const dayExpr = `CASE WHEN typeof(${tsExpr}) IN ('integer', 'real') THEN CASE WHEN ${tsExpr} > 100000000000 THEN strftime('%Y-%m-%d', ${tsExpr} / 1000, 'unixepoch') WHEN ${tsExpr} > 0 THEN strftime('%Y-%m-%d', ${tsExpr}, 'unixepoch') END WHEN typeof(${tsExpr}) = 'text' AND length(${tsExpr}) >= 10 THEN strftime('%Y-%m-%d', ${tsExpr}) END`
  const sql = `SELECT ${dayExpr} AS day, COUNT(*) AS cnt FROM ${table} GROUP BY day`
  const { results } = await db.prepare(sql).all<StatsDayRow>()
  return results
}

function buildPublicStatsTimeline(
  clubDays: StatsDayRow[],
  brandDays: StatsDayRow[],
  connectionDays: StatsDayRow[],
): { timeline: StatsTimelineBucket[]; granularity: 'week' | 'month' } {
  const validDays = new Set<string>()
  const collectDays = (rows: StatsDayRow[]) => {
    for (const row of rows) {
      if (row.day && /^\d{4}-\d{2}-\d{2}$/.test(row.day) && Number(row.cnt) > 0) {
        validDays.add(row.day)
      }
    }
  }
  collectDays(clubDays)
  collectDays(brandDays)
  collectDays(connectionDays)

  if (validDays.size === 0) {
    return { timeline: [], granularity: 'month' }
  }

  const sortedDays = Array.from(validDays).sort()
  const spanDays = Math.round(
    (dayEpochMs(sortedDays[sortedDays.length - 1]) - dayEpochMs(sortedDays[0])) /
      86_400_000,
  )
  const granularity: 'week' | 'month' = spanDays <= 35 ? 'week' : 'month'

  const bucketMap = new Map<
    string,
    { clubs: number; brands: number; connections: number }
  >()
  const addRows = (
    rows: StatsDayRow[],
    field: 'clubs' | 'brands' | 'connections',
  ) => {
    for (const row of rows) {
      const cnt = Number(row.cnt)
      if (!row.day || !/^\d{4}-\d{2}-\d{2}$/.test(row.day) || !cnt) continue
      const key =
        granularity === 'week' ? getUtcWeekKey(row.day) : row.day.slice(0, 7)
      if (!key) continue
      const current = bucketMap.get(key) ?? { clubs: 0, brands: 0, connections: 0 }
      current[field] += cnt
      bucketMap.set(key, current)
    }
  }

  addRows(clubDays, 'clubs')
  addRows(brandDays, 'brands')
  addRows(connectionDays, 'connections')

  const orderedKeys = Array.from(bucketMap.keys()).sort().slice(-6)
  const timeline: StatsTimelineBucket[] = orderedKeys.map((key) => {
    const counts = bucketMap.get(key)!
    return {
      label:
        granularity === 'week'
          ? formatWeekBucketLabel(key)
          : formatMonthBucketLabel(key),
      clubs: counts.clubs,
      brands: counts.brands,
      connections: counts.connections,
      total: counts.clubs + counts.brands + counts.connections,
    }
  })

  return { timeline, granularity }
}

async function handlePublicStats(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const respond = (body: unknown, status: number, cacheControl: string) => {
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    })
    const res = withSecurityHeaders(
      new Response(request.method === 'HEAD' ? null : JSON.stringify(body), {
        status,
        headers,
      }),
      false,
    )
    return res
  }

  if (!env.DB) {
    logWorkerEvent('error', 'stats_failed', { reason: 'db_binding_missing' })
    return respond(
      { error: 'Stats temporarily unavailable' },
      503,
      'no-store',
    )
  }

  try {
    const { results: tableRows } = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('club_portfolios', 'brand_offers', 'club_pitches', 'sponsorship_inquiries')",
    ).all<{ name: string }>()
    const tableSet = new Set(tableRows.map((r) => r.name))

    let hasCityCol = false
    if (tableSet.has('club_portfolios')) {
      const { results: colRows } = await env.DB.prepare(
        'PRAGMA table_info(club_portfolios)',
      ).all<{ name: string }>()
      hasCityCol = colRows.some((c) => c.name === 'city')
    }

    const [
      clubCountsRes,
      brandCountRes,
      pitchCountRes,
      inquiryCountRes,
      clubDays,
      brandDays,
      pitchDays,
      inquiryDays,
    ] = await Promise.all([
      tableSet.has('club_portfolios')
        ? env.DB.prepare(
            hasCityCol
              ? "SELECT COUNT(*) AS cnt, COUNT(DISTINCT NULLIF(TRIM(LOWER(city)), '')) AS cities FROM club_portfolios"
              : 'SELECT COUNT(*) AS cnt, 0 AS cities FROM club_portfolios',
          ).first<{ cnt: number; cities: number }>()
        : Promise.resolve({ cnt: 0, cities: 0 }),
      tableSet.has('brand_offers')
        ? env.DB.prepare('SELECT COUNT(*) AS cnt FROM brand_offers').first<{
            cnt: number
          }>()
        : Promise.resolve({ cnt: 0 }),
      tableSet.has('club_pitches')
        ? env.DB.prepare('SELECT COUNT(*) AS cnt FROM club_pitches').first<{
            cnt: number
          }>()
        : Promise.resolve({ cnt: 0 }),
      tableSet.has('sponsorship_inquiries')
        ? env.DB.prepare(
            'SELECT COUNT(*) AS cnt FROM sponsorship_inquiries',
          ).first<{ cnt: number }>()
        : Promise.resolve({ cnt: 0 }),
      tableSet.has('club_portfolios')
        ? queryStatsDayCounts(env.DB, 'club_portfolios', false)
        : Promise.resolve([]),
      tableSet.has('brand_offers')
        ? queryStatsDayCounts(env.DB, 'brand_offers', true)
        : Promise.resolve([]),
      tableSet.has('club_pitches')
        ? queryStatsDayCounts(env.DB, 'club_pitches', false)
        : Promise.resolve([]),
      tableSet.has('sponsorship_inquiries')
        ? queryStatsDayCounts(env.DB, 'sponsorship_inquiries', false)
        : Promise.resolve([]),
    ])

    const registeredClubs = Number(clubCountsRes?.cnt ?? 0)
    const citiesCovered = Number(clubCountsRes?.cities ?? 0)
    const activeBrandOffers = Number(brandCountRes?.cnt ?? 0)
    const totalConnections =
      Number(pitchCountRes?.cnt ?? 0) + Number(inquiryCountRes?.cnt ?? 0)

    const { timeline, granularity } = buildPublicStatsTimeline(
      clubDays,
      brandDays,
      [...pitchDays, ...inquiryDays],
    )

    return respond(
      {
        registeredClubs,
        activeBrandOffers,
        totalConnections,
        citiesCovered,
        timeline,
        granularity,
        updatedAt: new Date().toISOString(),
      },
      200,
      'public, max-age=60, s-maxage=300',
    )
  } catch (err) {
    logWorkerEvent('error', 'stats_failed', undefined, err)
    return respond(
      { error: 'Stats temporarily unavailable' },
      503,
      'no-store',
    )
  }
}

let userReviewsSchemaReady = false

async function ensureUserReviewsTable(db: D1Database): Promise<void> {
  if (userReviewsSchemaReady) return
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS user_reviews (
          id TEXT PRIMARY KEY,
          reviewer_name TEXT NOT NULL,
          reviewer_role TEXT NOT NULL CHECK (reviewer_role IN ('club', 'brand')),
          organization TEXT NOT NULL DEFAULT '',
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          review_text TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
          created_at INTEGER NOT NULL,
          reviewed_at INTEGER
        )`,
      )
      .run()
    await db
      .prepare(
        'CREATE INDEX IF NOT EXISTS idx_user_reviews_status_created_at ON user_reviews (status, created_at DESC)',
      )
      .run()
    userReviewsSchemaReady = true
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'user_reviews' }, err)
    throw err
  }
}

interface UserReviewRow {
  id: string
  reviewer_name: string
  reviewer_role: string
  organization: string | null
  rating: number
  review_text: string
  status?: string
  created_at: number
  reviewed_at?: number | null
}

function toPublicReviewDto(row: UserReviewRow) {
  return {
    id: row.id,
    reviewerName: row.reviewer_name,
    reviewerRole: row.reviewer_role === 'brand' ? 'brand' : 'club',
    organization: row.organization ?? '',
    rating: Number(row.rating),
    reviewText: row.review_text,
    createdAt: Number(row.created_at),
  }
}

async function handlePublicReviewsApi(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method === 'GET' || request.method === 'HEAD') {
    const respond = (body: unknown, status: number, cacheControl: string) =>
      withSecurityHeaders(
        new Response(request.method === 'HEAD' ? null : JSON.stringify(body), {
          status,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': cacheControl,
          },
        }),
        false,
      )

    if (!env.DB) {
      logWorkerEvent('error', 'reviews_read_failed', {
        reason: 'db_binding_missing',
      })
      return respond({ error: 'Reviews temporarily unavailable' }, 503, 'no-store')
    }

    try {
      const tableCheck = await env.DB.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='user_reviews' LIMIT 1",
      ).first<{ name: string }>()
      if (!tableCheck) {
        return respond(
          { reviews: [], count: 0, averageRating: null },
          200,
          'public, max-age=60, s-maxage=300',
        )
      }

      const [listRes, aggRes] = await Promise.all([
        env.DB.prepare(
          "SELECT id, reviewer_name, reviewer_role, organization, rating, review_text, created_at FROM user_reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 30",
        ).all<UserReviewRow>(),
        env.DB.prepare(
          "SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM user_reviews WHERE status = 'approved'",
        ).first<{ cnt: number; avg_rating: number | null }>(),
      ])

      const count = Number(aggRes?.cnt ?? 0)
      const averageRating =
        count > 0 && aggRes?.avg_rating !== null && aggRes?.avg_rating !== undefined
          ? Math.round(Number(aggRes.avg_rating) * 10) / 10
          : null

      return respond(
        {
          reviews: (listRes.results ?? []).map(toPublicReviewDto),
          count,
          averageRating,
        },
        200,
        'public, max-age=60, s-maxage=300',
      )
    } catch (err) {
      logWorkerEvent('error', 'reviews_read_failed', undefined, err)
      return respond({ error: 'Reviews temporarily unavailable' }, 503, 'no-store')
    }
  }

  if (request.method === 'POST') {
    if (!env.DB) {
      return jsonResponse({ error: 'Reviews temporarily unavailable.' }, 503)
    }

    const allowed = await checkRateLimit(
      request,
      env.DB,
      'reviews_write',
      3,
      60 * 60 * 1000,
    )
    if (!allowed) {
      return jsonResponse(
        { error: 'Too many review submissions. Please try again later.' },
        429,
        { 'Retry-After': '3600' },
      )
    }

    let body: Record<string, unknown>
    try {
      body = await readSafeJsonObject(request, 8 * 1024)
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        return jsonResponse({ error: 'Submission is too large.' }, 413)
      }
      return jsonResponse({ error: 'Invalid JSON body.' }, 400)
    }

    // Silent honeypot sink: bots filling hidden `website` get a benign 201 without DB write
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return jsonResponse(
        {
          ok: true,
          status: 'pending',
          message: 'Thanks! Your review has been submitted for approval.',
        },
        201,
      )
    }

    const reviewerName = clampText(body.reviewerName, 100)
    if (reviewerName.length < 2 || reviewerName.length > 60) {
      return jsonResponse(
        { error: 'Please enter a name between 2 and 60 characters.' },
        400,
      )
    }

    const rawRole = typeof body.reviewerRole === 'string' ? body.reviewerRole.trim().toLowerCase() : ''
    if (rawRole !== 'club' && rawRole !== 'brand') {
      return jsonResponse(
        { error: 'Please select either College Club or Brand.' },
        400,
      )
    }

    const organization =
      body.organization === undefined || body.organization === null
        ? ''
        : typeof body.organization === 'string'
          ? body.organization.trim()
          : ''
    if (organization.length > 80) {
      return jsonResponse(
        { error: 'Organization name must be 80 characters or fewer.' },
        400,
      )
    }

    const rating = body.rating
    if (
      typeof rating !== 'number' ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return jsonResponse(
        { error: 'Please select a star rating from 1 to 5.' },
        400,
      )
    }

    const reviewText =
      typeof body.reviewText === 'string' ? body.reviewText.trim() : ''
    if (reviewText.length < 15 || reviewText.length > 500) {
      return jsonResponse(
        { error: 'Please write between 15 and 500 characters for your review.' },
        400,
      )
    }

    try {
      await ensureUserReviewsTable(env.DB)
      const id = generateSecureId('REV')
      const createdAt = Date.now()
      // Force status='pending' server-side regardless of request body
      await env.DB.prepare(
        `INSERT INTO user_reviews (
          id, reviewer_name, reviewer_role, organization, rating, review_text, status, created_at, reviewed_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, NULL)`,
      )
        .bind(
          id,
          reviewerName,
          rawRole,
          organization,
          rating,
          reviewText,
          createdAt,
        )
        .run()

      return jsonResponse(
        {
          ok: true,
          status: 'pending',
          message: 'Thanks! Your review has been submitted for approval.',
        },
        201,
      )
    } catch (err) {
      logWorkerEvent('error', 'reviews_write_failed', undefined, err)
      return jsonResponse(
        { error: 'Could not submit your review right now. Please try again.' },
        503,
      )
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

async function handleAdminReviewsList(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
  if (!adminSession || !isAuthorizedAdminEmail(adminSession.email)) {
    return jsonResponse({ error: 'Admin access denied' }, 403)
  }
  const allowed = await checkRateLimit(
    request,
    env.DB,
    'admin_reviews_read',
    60,
    10 * 60 * 1000,
    adminSession.email,
  )
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests.' }, 429)
  }

  if (!env.DB) {
    return jsonResponse({ reviews: [] }, 200)
  }

  try {
    await ensureUserReviewsTable(env.DB)
    const { results } = await env.DB.prepare(
      `SELECT id, reviewer_name, reviewer_role, organization, rating, review_text, status, created_at, reviewed_at
       FROM user_reviews
       ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END ASC, created_at DESC`,
    ).all<UserReviewRow>()

    return jsonResponse({
      reviews: (results ?? []).map((row) => ({
        ...toPublicReviewDto(row),
        status: row.status === 'approved' || row.status === 'rejected' ? row.status : 'pending',
        reviewedAt: row.reviewed_at ?? null,
      })),
    })
  } catch (err) {
    logWorkerEvent('error', 'd1_error', { route: 'GET /api/admin/reviews' }, err)
    return jsonResponse({ error: 'Failed to load reviews.' }, 500)
  }
}

async function handleAdminReviewItem(
  request: Request,
  env: Env,
  rawId: string,
): Promise<Response> {
  const adminSession = await verifyAdminSessionFromRequest(request, env, 'verified')
  if (!adminSession || !isAuthorizedAdminEmail(adminSession.email)) {
    return jsonResponse({ error: 'Admin access denied' }, 403)
  }
  const allowed = await checkRateLimit(
    request,
    env.DB,
    'admin_reviews_write',
    60,
    10 * 60 * 1000,
    adminSession.email,
  )
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests.' }, 429)
  }

  const id = rawId.trim()
  if (!id || id.length > 100 || id.includes('/')) {
    return jsonResponse({ error: 'Invalid review ID.' }, 400)
  }
  if (!env.DB) {
    return jsonResponse({ error: 'Database unavailable.' }, 503)
  }

  if (request.method === 'PATCH') {
    let body: Record<string, unknown>
    try {
      body = await readSafeJsonObject(request, 4 * 1024)
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        return jsonResponse({ error: 'Request payload too large.' }, 413)
      }
      return jsonResponse({ error: 'Invalid JSON body.' }, 400)
    }

    const nextStatus = typeof body.status === 'string' ? body.status.trim().toLowerCase() : ''
    if (nextStatus !== 'approved' && nextStatus !== 'rejected') {
      return jsonResponse(
        { error: 'Status must be either "approved" or "rejected".' },
        400,
      )
    }

    try {
      await ensureUserReviewsTable(env.DB)
      const reviewedAt = Date.now()
      const res = await env.DB.prepare(
        'UPDATE user_reviews SET status = ?, reviewed_at = ? WHERE id = ?',
      )
        .bind(nextStatus, reviewedAt, id)
        .run()
      if (!Number(res.meta?.changes ?? 0)) {
        return jsonResponse({ error: 'Review not found.' }, 404)
      }
      return jsonResponse({ ok: true, id, status: nextStatus, reviewedAt })
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'PATCH /api/admin/reviews' }, err)
      return jsonResponse({ error: 'Failed to update review.' }, 500)
    }
  }

  if (request.method === 'DELETE') {
    try {
      await ensureUserReviewsTable(env.DB)
      const res = await env.DB.prepare('DELETE FROM user_reviews WHERE id = ?')
        .bind(id)
        .run()
      if (!Number(res.meta?.changes ?? 0)) {
        return jsonResponse({ error: 'Review not found.' }, 404)
      }
      return jsonResponse({ ok: true, deleted: true, id })
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'DELETE /api/admin/reviews' }, err)
      return jsonResponse({ error: 'Failed to delete review.' }, 500)
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx?: ExecutionContext,
  ): Promise<Response> {
    try {
      const resolvedDb = resolveDbBinding(env)
      const effectiveEnv: Env =
        resolvedDb && !env.DB ? { ...env, DB: resolvedDb } : env
      const url = new URL(request.url)

      const csrfBlocked = verifySameOriginApiMutation(request, url)
      if (csrfBlocked) {
        return csrfBlocked
      }

      if (url.pathname === '/api/health') {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return jsonResponse({ error: 'Method not allowed' }, 405)
        }
        try {
          if (!effectiveEnv.DB) {
            logWorkerEvent('error', 'health_check_failed', {
              reason: 'db_binding_missing',
            })
            const failRes = jsonResponse({ ok: false }, 503, {
              'Cache-Control': 'no-store',
            })
            return request.method === 'HEAD'
              ? new Response(null, { status: 503, headers: failRes.headers })
              : failRes
          }
          await effectiveEnv.DB.prepare('SELECT 1').first()
          const okRes = jsonResponse({ ok: true }, 200, {
            'Cache-Control': 'no-store',
          })
          return request.method === 'HEAD'
            ? new Response(null, { status: 200, headers: okRes.headers })
            : okRes
        } catch (err) {
          logWorkerEvent('error', 'health_check_failed', undefined, err)
          const failRes = jsonResponse({ ok: false }, 503, {
            'Cache-Control': 'no-store',
          })
          return request.method === 'HEAD'
            ? new Response(null, { status: 503, headers: failRes.headers })
            : failRes
        }
      }

      if (url.pathname === '/api/stats') {
        return handlePublicStats(request, effectiveEnv)
      }
      if (url.pathname === '/api/reviews') {
        return handlePublicReviewsApi(request, effectiveEnv)
      }
      if (url.pathname === '/api/admin/reviews') {
        return handleAdminReviewsList(request, effectiveEnv)
      }
      if (url.pathname.startsWith('/api/admin/reviews/')) {
        const reviewId = decodeURIComponent(
          url.pathname.slice('/api/admin/reviews/'.length),
        )
        return handleAdminReviewItem(request, effectiveEnv, reviewId)
      }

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
      if (url.pathname === '/api/auth/me') {
        return handleAuthMe(request, effectiveEnv)
      }
      if (url.pathname === '/api/auth/logout') {
        return handleAuthLogout(request, effectiveEnv)
      }
      if (url.pathname === '/api/account') {
        return handleDeleteAccount(request, effectiveEnv)
      }
      if (url.pathname === '/api/account/export') {
        return handleExportAccountData(request, effectiveEnv)
      }
      if (url.pathname === '/api/account/preferences') {
        return handleAccountPreferences(request, effectiveEnv)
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
      if (
        url.pathname === '/api/portfolios/mine' ||
        url.pathname === '/api/club-portfolios/mine'
      ) {
        return handleMyPortfolios(request, effectiveEnv)
      }
      if (
        url.pathname === '/api/portfolios/claim-edit' ||
        url.pathname === '/api/club-portfolios/claim-edit'
      ) {
        return handleClaimPortfolioEdit(request, effectiveEnv)
      }
      if (
        url.pathname === '/api/portfolios' ||
        url.pathname === '/api/club-portfolios'
      ) {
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
      if (url.pathname.startsWith('/api/club-portfolios/')) {
        const pathId = decodeURIComponent(
          url.pathname.slice('/api/club-portfolios/'.length),
        )
        if (pathId) {
          return handlePortfoliosApi(request, effectiveEnv, pathId, ctx)
        }
      }

      const assetRes = await env.ASSETS.fetch(request)
      const assetContentType = assetRes.headers.get('Content-Type') || ''
      if (assetRes.status === 404 && request.method === 'GET') {
        const hasFileExtension = /\.[a-zA-Z0-9]+$/.test(url.pathname)
        if (!hasFileExtension) {
          const indexRequest = new Request(
            new URL('/index.html', resolveAllowedOrigin(url)),
            {
              method: 'GET',
            },
          )
          const indexRes = await env.ASSETS.fetch(indexRequest)
          if (indexRes.ok) {
            return withSecurityHeaders(
              new Response(indexRes.body, {
                status: 200,
                headers: indexRes.headers,
              }),
              true,
            )
          }
        }
      }
      return withSecurityHeaders(assetRes, assetContentType.includes('text/html'))
    } catch (err) {
      if (err instanceof MissingServerSecretError) {
        logWorkerEvent('error', 'missing_server_secret', undefined, err)
        return jsonResponse({ error: 'Server configuration error.' }, 500)
      }
      if (err instanceof UpstreamTimeoutError) {
        return jsonResponse(
          { error: 'Upstream service timed out. Please try again.' },
          504,
        )
      }
      logWorkerEvent('error', 'unhandled_worker_error', undefined, err)
      return jsonResponse({ error: 'Internal server error.' }, 500)
    }
  },
}

interface AuthUserRecord {
  email: string
  google_sub?: string | null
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

class OAuthSubMismatchError extends Error {
  constructor() {
    super('This email is already linked to a different Google account.')
  }
}

type OAuthRole = 'brand' | 'club' | 'admin'
type OAuthProvider = 'google'

interface OAuthStatePayload {
  role: OAuthRole
  provider: OAuthProvider
  campus?: string
  nonce: string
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

  const sanitizeEmailHeaderValue = (val: string): string => {
    let out = ''
    for (let i = 0; i < val.length; i += 1) {
      const code = val.charCodeAt(i)
      out += code < 32 || code === 127 ? ' ' : val[i]
    }
    return out.replace(/\s+/g, ' ').trim()
  }
  const safeSubjectName = sanitizeEmailHeaderValue(alert.subjectName).slice(0, 140)
  const safeDetailLabel = sanitizeEmailHeaderValue(alert.detailLabel).slice(0, 160)

  const heading =
    alert.kind === 'club'
      ? `New Club Registered: ${safeSubjectName}`
      : `New Brand Signed Up: ${safeSubjectName}`
  const summaryLine =
    alert.kind === 'club'
      ? `College ID: ${safeDetailLabel}`
      : `Account Type: ${safeDetailLabel}`

  try {
    await fetchWithTimeout(
      'resend_email',
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'ClubFolio <onboarding@resend.dev>',
          to: ['clubfolio01@gmail.com'],
          subject: heading.slice(0, 200),
          html: `<p><strong>${escapeHtml(heading)}</strong></p><p>${escapeHtml(summaryLine)}</p><p><a href="https://clubfolio.in/admin">Open Admin Directory</a></p><hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" /><p style="color:#64748b;font-size:12px;">ClubFolio &middot; Navi Mumbai, Maharashtra, India &middot; Transactional partnership alert. Manage notification preferences in your portal settings or contact contact@clubfolio.in to unsubscribe from optional alerts.</p>`,
        }),
      },
      8_000,
      async (res) => {
        await res.text().catch(() => '')
      },
    )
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
  setCookies?: string | string[],
): Response {
  const headers = new Headers({
    Location: location,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  })
  applySecurityHeaders(headers, false)
  if (typeof setCookies === 'string' && setCookies) {
    headers.append('Set-Cookie', setCookies)
  } else if (Array.isArray(setCookies)) {
    for (const c of setCookies) {
      if (c) headers.append('Set-Cookie', c)
    }
  }
  return new Response(null, { status: 302, headers })
}

function buildLoginRedirect(
  origin: string,
  role: OAuthRole,
  params: Record<string, string | undefined | null>,
  setCookies?: string | string[],
): Response {
  const pathname = role === 'admin' ? '/admin' : `/${role}/login`
  const target = new URL(pathname, origin)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      target.searchParams.set(key, value)
    }
  }
  return buildRedirectResponse(target.toString(), setCookies)
}

async function getAdminCookieKey(env: Env): Promise<CryptoKey> {
  const secret = (env.SESSION_SECRET || '').trim()
  if (!secret) {
    throw new MissingServerSecretError()
  }
  return deriveDomainHmacKey(secret, 'admin-session')
}

async function getUserSessionKey(env: Env): Promise<CryptoKey> {
  const secret = (env.SESSION_SECRET || '').trim()
  if (!secret) {
    throw new MissingServerSecretError()
  }
  return deriveDomainHmacKey(secret, 'user-session')
}

interface VerifiedUserSession {
  email: string
  name: string
  role: 'brand' | 'club'
  jti?: string
  exp?: number
}

async function signUserSessionToken(
  env: Env,
  user: VerifiedUserSession,
): Promise<string> {
  const payload = {
    email: normalizeName(user.email),
    name: user.name.trim() || user.email,
    role: user.role,
    jti: crypto.randomUUID(),
    exp: Date.now() + USER_SESSION_MAX_AGE_SEC * 1000,
  }
  const encoded = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)))
  const key = await getUserSessionKey(env)
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded)),
  )
  return `${encoded}.${base64UrlEncode(sig)}`
}

async function verifyUserSessionFromRequest(
  request: Request,
  env: Env,
): Promise<VerifiedUserSession | null> {
  const cookies = parseCookies(request)
  const token = (cookies[USER_SESSION_COOKIE] || '').trim()
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  try {
    const key = await getUserSessionKey(env)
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
      role?: string
      jti?: string
      exp?: number
    }
    const email = parseEmailInput(parsed.email)
    const exp = Number(parsed.exp)
    if (!email || !exp || Date.now() > exp) {
      return null
    }
    if (parsed.role !== 'brand' && parsed.role !== 'club') {
      return null
    }
    const jti = clampText(parsed.jti, 128) || undefined
    if (jti && (await isTokenJtiRevoked(env, jti))) {
      return null
    }
    return {
      email,
      name: clampText(parsed.name, 120) || email,
      role: parsed.role,
      jti,
      exp,
    }
  } catch (err) {
    if (err instanceof MissingServerSecretError) {
      throw err
    }
    return null
  }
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
    jti: crypto.randomUUID(),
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
): Promise<{ email: string; name: string; stage: AdminTokenStage; jti?: string; exp?: number } | null> {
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
      jti?: string
      exp?: number
    }
    const email = (parsed.email ?? '').trim().toLowerCase()
    const exp = Number(parsed.exp)
    if (!email || !exp || Date.now() > exp) {
      return null
    }
    if (!isAuthorizedAdminEmail(email)) {
      return null
    }
    if (parsed.stage !== expectedStage) {
      return null
    }
    const jti = clampText(parsed.jti, 128) || undefined
    if (jti && (await isTokenJtiRevoked(env, jti))) {
      return null
    }
    return {
      email: OWNER_ADMIN_EMAIL,
      name: (parsed.name ?? '').trim() || OWNER_ADMIN_EMAIL,
      stage: parsed.stage,
      jti,
      exp,
    }
  } catch (err) {
    if (err instanceof MissingServerSecretError) {
      throw err
    }
    return null
  }
}

async function getOAuthStateKey(env: Env): Promise<CryptoKey> {
  const secret =
    (env.OAUTH_STATE_SECRET || '').trim() ||
    (env.SESSION_SECRET || '').trim()
  if (!secret) {
    throw new MissingServerSecretError()
  }
  return deriveDomainHmacKey(secret, 'oauth-state')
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
    if (
      !parsed.role ||
      !parsed.provider ||
      !parsed.nonce ||
      !parsed.exp ||
      Date.now() > parsed.exp
    ) {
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
      nonce: String(parsed.nonce),
      exp: parsed.exp,
    }
  } catch (err) {
    if (err instanceof MissingServerSecretError) {
      throw err
    }
    return null
  }
}

async function ensureAuthTables(db: D1Database): Promise<void> {
  if (authSchemaReady) return
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS auth_users (email TEXT PRIMARY KEY, name TEXT, role TEXT, company_name TEXT, role_title TEXT, brand_link TEXT, account_type TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'auth_users' }, err)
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
    ['google_sub', 'TEXT'],
    ['college_id', 'TEXT'],
    ['college_name', 'TEXT'],
    ['company_name', 'TEXT'],
    ['role_title', 'TEXT'],
    ['brand_link', 'TEXT'],
    ['account_type', 'TEXT'],
    ['marketing_opt_in', 'INTEGER NOT NULL DEFAULT 0'],
    ['terms_accepted_at', 'INTEGER'],
    ['policy_version', 'TEXT'],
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

  for (const legacySql of [
    'ALTER TABLE users ADD COLUMN terms_accepted_at INTEGER',
    'ALTER TABLE users ADD COLUMN policy_version TEXT',
  ]) {
    try {
      await db.prepare(legacySql).run()
    } catch {
      // Ignore if legacy users table does not exist or columns already exist
    }
  }
  authSchemaReady = true
}

async function upsertOAuthUser(
  env: Env,
  input: {
    email: string
    sub: string
    name: string
    role: OAuthRole
    provider: OAuthProvider
  },
): Promise<{ user: AuthUserRecord; isNewBrand: boolean }> {
  const email = input.email.trim().toLowerCase()
  const sub = input.sub.trim()
  const name = input.name.trim() || email.split('@')[0] || 'User'
  const createdAt = Date.now()
  const brandMeta =
    input.role === 'brand'
      ? inferBrandDetails(email, name)
      : { companyName: null, accountType: null }

  if (env.DB) {
    await ensureAuthTables(env.DB)
    const { results: existingRows } = await env.DB.prepare(
      'SELECT email, role, google_sub FROM auth_users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all<{ email: string; role: string; google_sub?: string | null }>()
    const existingSub = (existingRows[0]?.google_sub || '').trim()
    if (existingSub && sub && existingSub !== sub) {
      throw new OAuthSubMismatchError()
    }
    const isNewBrand = input.role === 'brand' && existingRows.length === 0

    await env.DB.prepare(
      "INSERT INTO auth_users (email, google_sub, name, role, provider, company_name, account_type, terms_accepted_at, policy_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET google_sub = COALESCE(NULLIF(auth_users.google_sub, ''), excluded.google_sub), name = excluded.name, role = COALESCE(NULLIF(auth_users.role, ''), excluded.role), provider = excluded.provider, company_name = COALESCE(NULLIF(auth_users.company_name, ''), excluded.company_name), account_type = COALESCE(NULLIF(auth_users.account_type, ''), excluded.account_type), terms_accepted_at = COALESCE(auth_users.terms_accepted_at, excluded.terms_accepted_at), policy_version = COALESCE(NULLIF(auth_users.policy_version, ''), excluded.policy_version), updated_at = excluded.updated_at",
    )
      .bind(
        email,
        sub || null,
        name,
        input.role,
        input.provider,
        brandMeta.companyName,
        brandMeta.accountType,
        createdAt,
        CURRENT_POLICY_VERSION,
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
    const existingSub = (existing?.google_sub || '').trim()
    if (existingSub && sub && existingSub !== sub) {
      throw new OAuthSubMismatchError()
    }
    const isNewBrand = input.role === 'brand' && !existing
    const record: AuthUserRecord = {
      email,
      google_sub: existingSub || sub || null,
      name,
      role: existing?.role || input.role,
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
      google_sub: sub || null,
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

async function handleAuthMe(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ authenticated: false, user: null })
  }

  let profile: AuthUserRecord | null = null
  if (env.DB) {
    try {
      await ensureAuthTables(env.DB)
      const { results } = await env.DB.prepare(
        'SELECT * FROM auth_users WHERE email = ? LIMIT 1',
      )
        .bind(session.email)
        .all<AuthUserRecord>()
      profile = results[0] ?? null
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'GET /api/auth/me' }, err)
    }
  } else if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    profile = users.find((u) => normalizeName(u.email) === session.email) ?? null
  }

  const displayName = profile?.name || session.name

  return jsonResponse({
    authenticated: true,
    email: session.email,
    name: displayName,
    role: session.role,
    user: {
      email: session.email,
      name: displayName,
      role: session.role,
      provider: 'google',
      collegeId: profile?.college_id ?? undefined,
      collegeName: profile?.college_name ?? undefined,
      companyName: profile?.company_name ?? undefined,
      roleTitle: profile?.role_title ?? undefined,
      brandLink: profile?.brand_link ?? undefined,
      accountType: profile?.account_type ?? undefined,
    },
  })
}

async function handleAuthLogout(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const url = new URL(request.url)
  const origin = resolveAllowedOrigin(url)
  try {
    const session = await verifyUserSessionFromRequest(request, env)
    if (session?.jti) {
      await revokeTokenJti(env, session.jti, session.exp)
    }
  } catch (err) {
    if (err instanceof MissingServerSecretError) {
      throw err
    }
  }
  const clearCookie = buildCookieString(USER_SESSION_COOKIE, '', 0, origin)
  const clearStateCookie = buildCookieString(OAUTH_STATE_COOKIE, '', 0, origin)
  return jsonResponse({ ok: true }, 200, undefined, [clearCookie, clearStateCookie])
}

async function handleDeleteAccount(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'DELETE') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ error: 'Authentication required.' }, 401)
  }

  const allowed = await checkRateLimit(
    request,
    env.DB,
    'account_delete',
    5,
    15 * 60 * 1000,
    session.email,
    true,
  )
  if (!allowed) {
    return jsonResponse(
      { error: 'Too many requests. Please wait a few minutes and try again.' },
      429,
      { 'Retry-After': '900' },
    )
  }

  const email = session.email
  const url = new URL(request.url)
  const clearCookie = buildCookieString(USER_SESSION_COOKIE, '', 0, resolveAllowedOrigin(url))
  await revokeTokenJti(env, session.jti, session.exp)

  if (env.DB) {
    try {
      await ensureAuthTables(env.DB)
      await ensureTable(env.DB)
      await ensureMarketplaceTables(env.DB)

      if (!isAuthorizedAdminEmail(email)) {
        await env.DB.prepare('DELETE FROM auth_users WHERE LOWER(email) = ?')
          .bind(email)
          .run()
      }
      await env.DB.prepare(
        "DELETE FROM club_portfolios WHERE LOWER(owner_email) = ? OR (COALESCE(TRIM(owner_email), '') = '' AND LOWER(contact_email) = ?)",
      )
        .bind(email, email)
        .run()
      await env.DB.prepare('DELETE FROM brand_offers WHERE LOWER(owner_email) = ?')
        .bind(email)
        .run()
      await env.DB.prepare('DELETE FROM club_pitches WHERE LOWER(club_email) = ?')
        .bind(email)
        .run()
      try {
        await ensureInquiriesTable(env.DB)
        await env.DB.prepare('DELETE FROM sponsorship_inquiries WHERE LOWER(brand_email) = ?')
          .bind(email)
          .run()
      } catch {
        // Ignore if table not present
      }
      return jsonResponse({ ok: true, deleted: true }, 200, undefined, [clearCookie])
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'DELETE /api/account' }, err)
      return jsonResponse({ error: 'Failed to delete account.' }, 500)
    }
  }

  if (env.PORTFOLIOS_KV) {
    const users =
      ((await env.PORTFOLIOS_KV.get(AUTH_USERS_KV_KEY, 'json')) as AuthUserRecord[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(
      AUTH_USERS_KV_KEY,
      JSON.stringify(users.filter((u) => normalizeName(u.email) !== email)),
    )
    const clubs =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ?? []
    await env.PORTFOLIOS_KV.put(
      KV_KEY,
      JSON.stringify(clubs.filter((c) => !canEmailEditClub(c, email))),
    )
    const offers =
      ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(
      BRAND_OFFERS_KV_KEY,
      JSON.stringify(offers.filter((o) => normalizeName(o.ownerEmail) !== email)),
    )
    const pitches =
      ((await env.PORTFOLIOS_KV.get(CLUB_PITCHES_KV_KEY, 'json')) as ClubPitchStored[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(
      CLUB_PITCHES_KV_KEY,
      JSON.stringify(pitches.filter((p) => normalizeName(p.clubEmail) !== email)),
    )
    const inquiries =
      ((await env.PORTFOLIOS_KV.get(INQUIRIES_KV_KEY, 'json')) as SponsorshipInquiryRecord[] | null) ??
      []
    await env.PORTFOLIOS_KV.put(
      INQUIRIES_KV_KEY,
      JSON.stringify(inquiries.filter((i) => normalizeName(i.brandEmail) !== email)),
    )
    return jsonResponse({ ok: true, deleted: true }, 200, undefined, [clearCookie])
  }

  return jsonResponse({ error: 'Database not configured.' }, 500)
}

async function handleExportAccountData(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ error: 'Authentication required.' }, 401)
  }
  const allowed = await checkRateLimit(
    request,
    env.DB,
    'account_export',
    10,
    10 * 60 * 1000,
    session.email,
  )
  if (!allowed) {
    return jsonResponse(
      { error: 'Too many requests. Please wait a few minutes and try again.' },
      429,
    )
  }
  const email = session.email

  let account: Record<string, unknown> = {
    email,
    name: session.name,
    role: session.role,
  }
  let clubPortfolios: Array<Record<string, unknown>> = []
  let brandOffers: Array<Record<string, unknown>> = []
  let clubPitches: Array<Record<string, unknown>> = []
  let sponsorshipInquiries: Array<Record<string, unknown>> = []

  if (env.DB) {
    try {
      await ensureAuthTables(env.DB)
      await ensureTable(env.DB)
      await ensureMarketplaceTables(env.DB)
      await ensureInquiriesTable(env.DB)

      const { results: userRows } = await env.DB.prepare(
        'SELECT email, name, role, provider, college_id, college_name, company_name, role_title, brand_link, account_type, marketing_opt_in, created_at FROM auth_users WHERE LOWER(email) = ? LIMIT 1',
      )
        .bind(email)
        .all<Record<string, unknown>>()
      if (userRows[0]) {
        account = { ...account, ...userRows[0] }
      }

      const allClubs = await readAllPortfoliosFromD1(env.DB)
      clubPortfolios = allClubs
        .filter((item) => canEmailEditClub(item, email))
        .map((item) => toUnlockedPortfolio(item) as unknown as Record<string, unknown>)

      const { results: offerRows } = await env.DB.prepare(
        'SELECT * FROM brand_offers WHERE LOWER(owner_email) = ?',
      )
        .bind(email)
        .all<BrandOfferRow>()
      brandOffers = offerRows.map(
        (row) => rowToBrandOffer(row) as unknown as Record<string, unknown>,
      )

      const { results: pitchRows } = await env.DB.prepare(
        'SELECT * FROM club_pitches WHERE LOWER(club_email) = ? ORDER BY created_at DESC',
      )
        .bind(email)
        .all<ClubPitchRow>()
      clubPitches = pitchRows.map((row) => ({
        id: row.id,
        brandOfferId: row.brand_offer_id,
        brandName: row.brand_name,
        clubId: row.club_id,
        clubName: row.club_name,
        collegeName: row.college_name,
        clubEmail: row.club_email,
        message: row.message,
        createdAt: row.created_at,
      }))

      const { results: inqRows } = await env.DB.prepare(
        'SELECT * FROM sponsorship_inquiries WHERE LOWER(brand_email) = ? ORDER BY created_at DESC',
      )
        .bind(email)
        .all<Record<string, unknown>>()
      sponsorshipInquiries = inqRows.map(
        (row) => normalizeInquiryRow(row) as unknown as Record<string, unknown>,
      )
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'GET /api/account/export' }, err)
      return jsonResponse({ error: 'Failed to export account data.' }, 500)
    }
  } else if (env.PORTFOLIOS_KV) {
    const clubs =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ?? []
    clubPortfolios = clubs
      .filter((c) => canEmailEditClub(c, email))
      .map((c) => toUnlockedPortfolio(c) as unknown as Record<string, unknown>)
    const offers =
      ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
      []
    brandOffers = offers
      .filter((o) => normalizeName(o.ownerEmail) === email)
      .map((o) => o as unknown as Record<string, unknown>)
    const pitches =
      ((await env.PORTFOLIOS_KV.get(CLUB_PITCHES_KV_KEY, 'json')) as ClubPitchStored[] | null) ??
      []
    clubPitches = pitches
      .filter((p) => normalizeName(p.clubEmail) === email)
      .map((p) => p as unknown as Record<string, unknown>)
    const inquiries =
      ((await env.PORTFOLIOS_KV.get(INQUIRIES_KV_KEY, 'json')) as SponsorshipInquiryRecord[] | null) ??
      []
    sponsorshipInquiries = inquiries
      .filter((i) => normalizeName(i.brandEmail) === email)
      .map((i) => i as unknown as Record<string, unknown>)
  }

  return jsonResponse(
    {
      exportedAt: new Date().toISOString(),
      service: 'ClubFolio (clubfolio.in)',
      account,
      clubPortfolios,
      brandOffers,
      clubPitches,
      sponsorshipInquiries,
    },
    200,
    {
      'Content-Disposition': 'attachment; filename="clubfolio-my-data.json"',
    },
  )
}

async function handleAccountPreferences(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'PUT') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ error: 'Authentication required.' }, 401)
  }
  const email = session.email

  if (request.method === 'GET') {
    if (env.DB) {
      try {
        await ensureAuthTables(env.DB)
        const { results } = await env.DB.prepare(
          'SELECT marketing_opt_in FROM auth_users WHERE LOWER(email) = ? LIMIT 1',
        )
          .bind(email)
          .all<{ marketing_opt_in?: number | null }>()
        const optIn = Boolean(results[0]?.marketing_opt_in)
        return jsonResponse({ marketingOptIn: optIn, transactionalAlerts: true })
      } catch (err) {
        logWorkerEvent('error', 'd1_error', { route: 'GET /api/account/preferences' }, err)
        return jsonResponse({ error: 'Failed to load preferences.' }, 500)
      }
    }
    return jsonResponse({ marketingOptIn: false, transactionalAlerts: true })
  }

  const prefAllowed = await checkRateLimit(
    request,
    env.DB,
    'account_preferences_write',
    20,
    10 * 60 * 1000,
    email,
  )
  if (!prefAllowed) {
    return jsonResponse(
      { error: 'Too many requests. Please wait a few minutes and try again.' },
      429,
    )
  }

  let body: { marketingOptIn?: unknown }
  try {
    body = (await readSafeJsonObject(request)) as { marketingOptIn?: unknown }
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return jsonResponse({ error: 'Request payload too large.' }, 413)
    }
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
  }
  const marketingOptIn = body.marketingOptIn === true
  const now = Date.now()

  if (env.DB) {
    try {
      await ensureAuthTables(env.DB)
      await env.DB.prepare(
        'INSERT INTO auth_users (email, name, role, provider, marketing_opt_in, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET marketing_opt_in = excluded.marketing_opt_in, updated_at = excluded.updated_at',
      )
        .bind(
          email,
          session.name,
          session.role,
          'google',
          marketingOptIn ? 1 : 0,
          now,
          now,
        )
        .run()
      return jsonResponse({ ok: true, marketingOptIn, transactionalAlerts: true })
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'PUT /api/account/preferences' }, err)
      return jsonResponse({ error: 'Failed to save preferences.' }, 500)
    }
  }

  return jsonResponse({ ok: true, marketingOptIn, transactionalAlerts: true })
}

function redirectAfterOAuth(
  origin: string,
  role: 'brand' | 'club',
  provider: OAuthProvider,
  campus: string | undefined,
  cookies: string[],
): Response {
  return buildLoginRedirect(
    origin,
    role,
    {
      oauth: '1',
      provider,
      campus,
    },
    cookies,
  )
}

async function handleGoogleOAuthStart(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const origin = resolveAllowedOrigin(url)
  const role = normalizeRoleParam(url.searchParams.get('role'))
  const campus = clampText(url.searchParams.get('campus'), 120) || undefined
  const allowed = await checkRateLimit(request, env.DB, 'oauth_start', 30, 10 * 60 * 1000)
  if (!allowed) {
    return buildLoginRedirect(origin, role, {
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
      campus,
    })
  }
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim()

  if (!clientId) {
    return buildLoginRedirect(origin, role, {
      error: 'Google sign-in is temporarily unavailable.',
      campus,
    })
  }

  const nonce = crypto.randomUUID()
  const state = await signOAuthState(env, {
    role,
    provider: 'google',
    campus,
    nonce,
    exp: Date.now() + OAUTH_STATE_MAX_AGE_SEC * 1000,
  })
  const stateCookie = buildCookieString(
    OAUTH_STATE_COOKIE,
    nonce,
    OAUTH_STATE_MAX_AGE_SEC,
    origin,
  )

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  authUrl.searchParams.set('client_id', clientId)
  authUrl.searchParams.set('redirect_uri', `${origin}/api/auth/oauth/google/callback`)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', 'openid email profile')
  authUrl.searchParams.set('prompt', 'select_account')
  if (role === 'admin') {
    authUrl.searchParams.set('max_age', '0')
  }
  authUrl.searchParams.set('state', state)

  return buildRedirectResponse(authUrl.toString(), [stateCookie])
}

async function handleGoogleOAuthCallback(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)
  const origin = resolveAllowedOrigin(url)
  const cookies = parseCookies(request)
  const cookieNonce = (cookies[OAUTH_STATE_COOKIE] || '').trim()
  const clearStateCookie = buildCookieString(OAUTH_STATE_COOKIE, '', 0, origin)

  const rawState = url.searchParams.get('state')
  const stateData = await verifyOAuthState(env, rawState)
  const role: OAuthRole = stateData?.role ?? 'club'
  const campus = stateData?.campus

  const callbackAllowed = await checkRateLimit(
    request,
    env.DB,
    'oauth_callback',
    30,
    10 * 60 * 1000,
  )
  if (!callbackAllowed) {
    return buildLoginRedirect(
      origin,
      role,
      {
        error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
        campus,
      },
      [clearStateCookie],
    )
  }

  const oauthError = url.searchParams.get('error')
  if (oauthError) {
    return buildLoginRedirect(
      origin,
      role,
      {
        error: 'Google sign-in was cancelled. Please try again.',
        campus,
      },
      [clearStateCookie],
    )
  }

  const code = url.searchParams.get('code')
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim()
  const clientSecret = (env.GOOGLE_CLIENT_SECRET || '').trim()
  const nonceMatched =
    Boolean(stateData?.nonce && cookieNonce) &&
    (await timingSafeEqualStrings(stateData?.nonce || '', cookieNonce))
  if (
    !stateData ||
    !nonceMatched ||
    !code ||
    !clientId ||
    !clientSecret
  ) {
    return buildLoginRedirect(
      origin,
      role,
      {
        error:
          !clientId || !clientSecret
            ? 'Google sign-in is temporarily unavailable.'
            : 'Google authentication could not be verified. Please try again.',
        campus,
      },
      [clearStateCookie],
    )
  }

  try {
    const { ok: tokenOk, json: tokenJson } = await fetchWithTimeout(
      'google_oauth_token',
      'https://oauth2.googleapis.com/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: `${origin}/api/auth/oauth/google/callback`,
          grant_type: 'authorization_code',
        }).toString(),
      },
      9_000,
      async (res) => ({
        ok: res.ok,
        json: (await res.json()) as {
          access_token?: string
          error_description?: string
        },
      }),
    )

    if (!tokenOk || !tokenJson.access_token) {
      return buildLoginRedirect(
        origin,
        role,
        {
          error: 'Google token exchange failed. Please try again.',
          campus,
        },
        [clearStateCookie],
      )
    }

    const { ok: userInfoOk, json: profile } = await fetchWithTimeout(
      'google_oauth_userinfo',
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      },
      9_000,
      async (res) => ({
        ok: res.ok,
        json: (await res.json()) as {
          sub?: string
          email?: string
          email_verified?: boolean
          name?: string
        },
      }),
    )

    const normalizedEmail = parseEmailInput(profile.email)
    const googleSub = clampText(profile.sub, 128)
    if (!userInfoOk || !normalizedEmail || profile.email_verified !== true || !googleSub) {
      return buildLoginRedirect(
        origin,
        role,
        {
          error: 'Unable to retrieve your verified email from Google.',
          campus,
        },
        [clearStateCookie],
      )
    }

    const displayName = clampText(profile.name, 120) || normalizedEmail.split('@')[0] || 'User'

    if (role === 'admin') {
      if (!isAuthorizedAdminEmail(normalizedEmail)) {
        const deniedUrl = new URL('/admin', origin)
        deniedUrl.searchParams.set('error', 'unauthorized')
        return buildRedirectResponse(deniedUrl.toString(), [clearStateCookie])
      }
      const pendingToken = await signAdminSessionToken(
        env,
        OWNER_ADMIN_EMAIL,
        displayName,
        'pending_challenge',
      )
      const adminUrl = new URL('/admin', origin)
      adminUrl.hash = `pending_token=${encodeURIComponent(pendingToken)}`
      return buildRedirectResponse(adminUrl.toString(), [clearStateCookie])
    }

    const { user, isNewBrand } = await upsertOAuthUser(env, {
      email: normalizedEmail,
      sub: googleSub,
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

    const sessionToken = await signUserSessionToken(env, {
      email: user.email,
      name: user.name,
      role,
    })
    const sessionCookie = buildCookieString(
      USER_SESSION_COOKIE,
      sessionToken,
      USER_SESSION_MAX_AGE_SEC,
      origin,
    )

    return redirectAfterOAuth(origin, role, 'google', campus, [
      clearStateCookie,
      sessionCookie,
    ])
  } catch (err) {
    if (err instanceof MissingServerSecretError) {
      throw err
    }
    if (err instanceof UpstreamTimeoutError) {
      return buildLoginRedirect(
        origin,
        role,
        {
          error: 'Google sign-in timed out. Please try again.',
          campus,
        },
        [clearStateCookie],
      )
    }
    if (err instanceof OAuthSubMismatchError) {
      return buildLoginRedirect(
        origin,
        role,
        {
          error: err.message,
          campus,
        },
        [clearStateCookie],
      )
    }
    logWorkerEvent('error', 'oauth_callback_error', { provider: 'google' }, err)
    return buildLoginRedirect(
      origin,
      role,
      {
        error: 'Unexpected error during Google authentication. Please try again.',
        campus,
      },
      [clearStateCookie],
    )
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

  const allowed = await checkRateLimit(
    request,
    env.DB,
    'admin_challenge',
    5,
    15 * 60 * 1000,
    pendingSession.email,
    true,
  )
  if (!allowed) {
    return jsonResponse(
      { error: 'Too many failed verification attempts. Please wait 15 minutes and try again.' },
      429,
      { 'Retry-After': '900' },
    )
  }

  let body: { answer?: unknown } | null = null
  try {
    body = (await readSafeJsonObject(request)) as { answer?: unknown }
  } catch {
    return jsonResponse({ error: 'Incorrect answer.' }, 401)
  }

  const normalizedAnswer = String(body?.answer || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

  const [matchesLong, matchesShort] = await Promise.all([
    timingSafeEqualStrings(normalizedAnswer, '9th december'),
    timingSafeEqualStrings(normalizedAnswer, '9 december'),
  ])
  if (!matchesLong && !matchesShort) {
    return jsonResponse({ error: 'Incorrect answer.' }, 401)
  }

  await revokeTokenJti(env, pendingSession.jti, pendingSession.exp)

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
  const allowed = await checkRateLimit(
    request,
    env.DB,
    'admin_directory_read',
    60,
    10 * 60 * 1000,
    adminSession.email,
  )
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests.' }, 429)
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
        const collegeMeta = resolveCollegeIdentity(
          item.collegeId,
          item.collegeName,
          item.city,
        )
        clubs.push({
          id: item.id,
          collegeId: collegeMeta.collegeId,
          collegeName: collegeMeta.collegeName,
          city: item.city || collegeMeta.city,
          stream: item.stream || '',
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
          description: item.description ?? '',
          expectedFootfall: item.expectedFootfall,
          targetAudience: item.targetAudience,
          deliverables: item.deliverables ?? '',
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
            budgetRange: row.budget_range ?? '',
            ownerEmail: row.owner_email,
            contactPhone: row.contact_phone ?? '',
            contactEmail: row.contact_email ?? '',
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
      logWorkerEvent('error', 'd1_error', { route: 'GET /api/admin/directory' }, err)
      return jsonResponse(
        {
          error: 'Failed to load admin directory.',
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
        description: item.description ?? '',
        expectedFootfall: item.expectedFootfall,
        targetAudience: item.targetAudience,
        deliverables: item.deliverables ?? '',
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

  const allowed = await checkRateLimit(
    request,
    env.DB,
    'admin_directory_delete',
    60,
    10 * 60 * 1000,
    adminSession.email,
    true,
  )
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests.' }, 429)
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
      { error: 'Service storage is unavailable.' },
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
      return jsonResponse({ error: 'Unsupported collection.' }, 400)
    }

    return jsonResponse({ ok: true, collection, id, changes })
  } catch (err) {
    logWorkerEvent('error', 'd1_error', { route: 'DELETE /api/admin/directory', collection }, err)
    return jsonResponse(
      {
        error: 'Failed to delete record.',
      },
      500,
    )
  }
}

interface BrandOfferRow {
  id: string
  owner_email: string
  brand_name: string
  founder?: string | null
  category: string
  contribution_type: string
  budget_range: string
  target_cities: string
  contribution_details: string
  deliverables: string
  logo_url?: string | null
  website_url?: string | null
  instagram_url?: string | null
  contact_phone?: string | null
  contact_email?: string | null
  created_at?: number | null
  updated_at: number
}

interface BrandOfferStored {
  id: string
  ownerEmail: string
  brandName: string
  founder?: string
  location?: string
  logoUrl?: string
  websiteUrl?: string
  instagramUrl?: string
  contactPhone?: string
  contactEmail?: string
  category: string
  contributionType: string
  budgetRange?: string
  targetCities: string[]
  contributionSummary?: string
  deliverablesExpected?: string
  contributionDetails: string
  deliverables: string
  createdAt?: number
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
  if (inquirySchemaReady) return
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS sponsorship_inquiries (id TEXT PRIMARY KEY, club_id TEXT, club_name TEXT, college_name TEXT, brand_contact_name TEXT, brand_name TEXT, brand_email TEXT, brand_website TEXT, brand_phone TEXT, industry TEXT, collaboration_format TEXT, budget_range TEXT, proposal_note TEXT, created_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'sponsorship_inquiries' }, err)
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
  inquirySchemaReady = true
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
    brandWebsite: sanitizeHttpUrl(
      pickStr(row, [
        'brand_website',
        'brandWebsite',
        'website',
        'brandLink',
      ]),
    ),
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

  const allowed = await checkRateLimit(request, env.DB, 'inquiries_write', 12, 10 * 60 * 1000)
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' },
      429,
    )
  }

  let body: Record<string, unknown>
  try {
    body = await readSafeJsonObject(request)
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413)
    }
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400)
  }

  if (hasHoneypotTriggered(body)) {
    return jsonResponse({ ok: false, error: 'Invalid inquiry submission.' }, 400)
  }
  if (body.eligibilityConfirmed !== true) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please confirm that you are 18+ and an authorized brand representative.',
      },
      400,
    )
  }

  const rawWebsite = clampText(
    body.brandWebsite ?? body.brand_website ?? body.website ?? body.brandLink,
    500,
  )
  const sanitizedWebsite = rawWebsite ? sanitizeHttpUrl(rawWebsite) : ''
  if (rawWebsite && !sanitizedWebsite) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid http(s) website URL.' },
      400,
    )
  }

  const record = normalizeInquiryRow(body)
  const validEmail = parseEmailInput(record.brandEmail)
  if (!validEmail) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid brand email address.' },
      400,
    )
  }
  const cleanPhone = clampText(record.brandPhone, 30)
  if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 6) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid phone or WhatsApp number.' },
      400,
    )
  }
  const cleanNote = clampText(record.proposalNote, 3000)
  if (!cleanNote || cleanNote.length < 12) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please enter a sponsorship proposal note (at least 12 characters).',
      },
      400,
    )
  }
  const cleanBrandName = clampText(record.brandName, 140)
  const cleanContactName = clampText(record.brandContactName, 120)
  if (!cleanBrandName || !cleanContactName) {
    return jsonResponse(
      { ok: false, error: 'Please enter your name and brand / company name.' },
      400,
    )
  }

  const nowMs = Date.now()
  const inquiry: SponsorshipInquiryRecord = {
    id: generateSecureId('INQ'),
    clubId: clampText(record.clubId, 120),
    clubName: clampText(record.clubName, 160),
    collegeName: clampText(record.collegeName, 200),
    brandContactName: cleanContactName,
    brandName: cleanBrandName,
    brandEmail: validEmail,
    brandWebsite: sanitizedWebsite,
    brandPhone: cleanPhone,
    industry: clampText(record.industry, 100),
    collaborationFormat: clampText(record.collaborationFormat, 300),
    budgetRange: clampText(record.budgetRange, 100),
    proposalNote: cleanNote,
    createdAt: nowMs,
  }

  if (env.DB) {
    try {
      await ensureInquiriesTable(env.DB)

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

      return jsonResponse({ ok: true, persisted: true, inquiry }, 201)
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'POST /api/inquiries' }, err)
      return jsonResponse(
        {
          ok: false,
          error: 'Failed to save sponsorship inquiry.',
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
      error: 'Service storage is unavailable.',
    },
    500,
  )
}

async function ensureMarketplaceTables(db: D1Database): Promise<void> {
  if (marketplaceSchemaReady) return
  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS brand_offers (id TEXT PRIMARY KEY, owner_email TEXT UNIQUE NOT NULL, brand_name TEXT NOT NULL, founder TEXT, category TEXT NOT NULL, contribution_type TEXT NOT NULL, budget_range TEXT NOT NULL, target_cities TEXT NOT NULL, contribution_details TEXT NOT NULL, deliverables TEXT NOT NULL, logo_url TEXT, website_url TEXT, instagram_url TEXT, contact_phone TEXT, contact_email TEXT, terms_accepted_at INTEGER, policy_version TEXT, created_at INTEGER, updated_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'brand_offers' }, err)
  }

  for (const alterSql of [
    'ALTER TABLE brand_offers ADD COLUMN founder TEXT',
    'ALTER TABLE brand_offers ADD COLUMN logo_url TEXT',
    'ALTER TABLE brand_offers ADD COLUMN website_url TEXT',
    'ALTER TABLE brand_offers ADD COLUMN instagram_url TEXT',
    'ALTER TABLE brand_offers ADD COLUMN contact_phone TEXT',
    'ALTER TABLE brand_offers ADD COLUMN contact_email TEXT',
    'ALTER TABLE brand_offers ADD COLUMN terms_accepted_at INTEGER',
    'ALTER TABLE brand_offers ADD COLUMN policy_version TEXT',
    'ALTER TABLE brand_offers ADD COLUMN created_at INTEGER',
  ]) {
    try {
      await db.prepare(alterSql).run()
    } catch {
      // Column already exists on brand_offers
    }
  }

  try {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS club_pitches (id TEXT PRIMARY KEY, brand_offer_id TEXT NOT NULL, brand_name TEXT NOT NULL, club_id TEXT NOT NULL, club_name TEXT NOT NULL, college_name TEXT NOT NULL, club_email TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL)',
      )
      .run()
  } catch (err) {
    logWorkerEvent('warn', 'schema_create_check', { table: 'club_pitches' }, err)
  }
  marketplaceSchemaReady = true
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

const BRAND_LOGO_DATA_URL_RE =
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const BRAND_LOGO_PATH_RE =
  /^\/(?:logos|brands)\/[A-Za-z0-9._-]+\.(?:svg|png|jpe?g|webp)$/
const MAX_BRAND_LOGO_DATA_URL_LENGTH = 160000

function isSafeBrandLogoValue(value: string): boolean {
  if (
    BRAND_LOGO_PATH_RE.test(value) &&
    !value.includes('..')
  ) {
    return true
  }
  return (
    value.length <= MAX_BRAND_LOGO_DATA_URL_LENGTH &&
    BRAND_LOGO_DATA_URL_RE.test(value)
  )
}

function hasExpectedImageMagicBytes(
  mimeSubtype: 'png' | 'jpeg' | 'webp',
  base64Body: string,
): boolean {
  try {
    const headerChars = base64Body.slice(0, 32)
    const padLen = (4 - (headerChars.length % 4)) % 4
    const binary = atob(headerChars + '='.repeat(padLen))
    if (mimeSubtype === 'png') {
      return (
        binary.length >= 8 &&
        binary.charCodeAt(0) === 0x89 &&
        binary.charCodeAt(1) === 0x50 &&
        binary.charCodeAt(2) === 0x4e &&
        binary.charCodeAt(3) === 0x47 &&
        binary.charCodeAt(4) === 0x0d &&
        binary.charCodeAt(5) === 0x0a &&
        binary.charCodeAt(6) === 0x1a &&
        binary.charCodeAt(7) === 0x0a
      )
    }
    if (mimeSubtype === 'jpeg') {
      return (
        binary.length >= 3 &&
        binary.charCodeAt(0) === 0xff &&
        binary.charCodeAt(1) === 0xd8 &&
        binary.charCodeAt(2) === 0xff
      )
    }
    return (
      binary.length >= 12 &&
      binary.slice(0, 4) === 'RIFF' &&
      binary.slice(8, 12) === 'WEBP'
    )
  } catch {
    return false
  }
}
const MAX_BRAND_LINK_URL_LENGTH = 300

function validateBrandHttpsUrl(
  raw: unknown,
  opts: { label: string; instagramOnly?: boolean },
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, value: null }
  }
  if (typeof raw !== 'string') {
    return {
      ok: false,
      error: `${opts.label} must be a valid https:// URL.`,
    }
  }
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: true, value: null }
  }
  if (trimmed.length > MAX_BRAND_LINK_URL_LENGTH) {
    return {
      ok: false,
      error: `${opts.label} must be ${MAX_BRAND_LINK_URL_LENGTH} characters or fewer.`,
    }
  }
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return {
      ok: false,
      error: `Enter a valid https:// URL for ${opts.label}.`,
    }
  }
  if (parsed.protocol !== 'https:') {
    return {
      ok: false,
      error: `${opts.label} must use the https:// scheme.`,
    }
  }
  if (opts.instagramOnly) {
    const host = parsed.hostname.toLowerCase()
    if (host !== 'instagram.com' && host !== 'www.instagram.com') {
      return {
        ok: false,
        error: 'Instagram Page Link must use instagram.com or www.instagram.com.',
      }
    }
  }
  return { ok: true, value: trimmed }
}

function validateBrandLogoUrl(
  raw: unknown,
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === '') {
    return { ok: true, value: null }
  }
  if (typeof raw !== 'string') {
    return {
      ok: false,
      error: 'Brand logo must be a PNG, JPEG, or WebP image.',
    }
  }
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: true, value: null }
  }
  if (!isSafeBrandLogoValue(trimmed)) {
    return {
      ok: false,
      error:
        'Brand logo must be a base64 PNG, JPEG, or WebP image under 160,000 characters.',
    }
  }
  const dataMatch = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(trimmed)
  if (
    dataMatch &&
    !hasExpectedImageMagicBytes(
      dataMatch[1] as 'png' | 'jpeg' | 'webp',
      dataMatch[2],
    )
  ) {
    return {
      ok: false,
      error: 'Brand logo image data does not match a valid PNG, JPEG, or WebP file.',
    }
  }
  return { ok: true, value: trimmed }
}

const BRAND_CONTACT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateBrandContactPhone(
  raw: unknown,
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return {
      ok: false,
      error: 'Please enter a valid contact phone number (10 to 15 digits).',
    }
  }
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > 20) {
    return {
      ok: false,
      error: 'Contact phone number must be 20 characters or fewer.',
    }
  }
  const stripped = trimmed.replace(/[\s()-]/g, '')
  if (!/^\+?[0-9]{10,15}$/.test(stripped)) {
    return {
      ok: false,
      error: 'Contact phone number must contain 10 to 15 digits.',
    }
  }
  return { ok: true, value: trimmed }
}

function validateBrandContactEmail(
  raw: unknown,
): { ok: true; value: string } | { ok: false; error: string } {
  const normalized = parseEmailInput(raw)
  if (!normalized || !BRAND_CONTACT_EMAIL_RE.test(normalized)) {
    return { ok: false, error: 'Please enter a valid contact email address.' }
  }
  return { ok: true, value: normalized }
}

function rowToBrandOffer(
  row: BrandOfferRow,
): Omit<
  BrandOfferStored,
  'ownerEmail' | 'contactPhone' | 'contactEmail' | 'budgetRange'
> {
  const safeLogo =
    typeof row.logo_url === 'string' && isSafeBrandLogoValue(row.logo_url.trim())
      ? row.logo_url.trim()
      : undefined
  const websiteCheck = validateBrandHttpsUrl(row.website_url, {
    label: 'Website Link',
  })
  const safeWebsite = websiteCheck.ok && websiteCheck.value ? websiteCheck.value : undefined
  const instagramCheck = validateBrandHttpsUrl(row.instagram_url, {
    label: 'Instagram Page Link',
    instagramOnly: true,
  })
  const safeInstagram =
    instagramCheck.ok && instagramCheck.value ? instagramCheck.value : undefined
  const safeFounder =
    typeof row.founder === 'string' && row.founder.trim()
      ? row.founder.trim().slice(0, 140)
      : undefined
  return {
    id: row.id,
    brandName: row.brand_name,
    ...(safeFounder ? { founder: safeFounder } : {}),
    ...(safeLogo ? { logoUrl: safeLogo } : {}),
    ...(safeWebsite ? { websiteUrl: safeWebsite } : {}),
    ...(safeInstagram ? { instagramUrl: safeInstagram } : {}),
    category: row.category,
    contributionType: normalizeContributionType(row.contribution_type),
    targetCities: parseCitiesString(row.target_cities),
    contributionSummary: row.contribution_details,
    deliverablesExpected: row.deliverables,
    contributionDetails: row.contribution_details,
    deliverables: row.deliverables,
    createdAt: Number(row.created_at ?? row.updated_at ?? 0),
    updatedAt: Number(row.updated_at ?? 0),
  }
}

function toPublicBrandOfferFromStored(
  item: BrandOfferStored,
): Omit<
  BrandOfferStored,
  'ownerEmail' | 'contactPhone' | 'contactEmail' | 'budgetRange' | 'websiteUrl' | 'instagramUrl'
> {
  const safeLogo =
    typeof item.logoUrl === 'string' && isSafeBrandLogoValue(item.logoUrl.trim())
      ? item.logoUrl.trim()
      : undefined
  const safeFounder =
    typeof item.founder === 'string' && item.founder.trim()
      ? item.founder.trim().slice(0, 140)
      : undefined
  const safeLocation =
    typeof item.location === 'string' && item.location.trim()
      ? item.location.trim().slice(0, 80)
      : undefined
  const summary = item.contributionSummary ?? item.contributionDetails
  const expected = item.deliverablesExpected ?? item.deliverables
  return {
    id: item.id,
    brandName: item.brandName,
    ...(safeFounder ? { founder: safeFounder } : {}),
    ...(safeLocation ? { location: safeLocation } : {}),
    ...(safeLogo ? { logoUrl: safeLogo } : {}),
    category: item.category,
    contributionType: normalizeContributionType(item.contributionType),
    targetCities: Array.isArray(item.targetCities) ? item.targetCities : [],
    contributionSummary: summary,
    deliverablesExpected: expected,
    contributionDetails: item.contributionDetails,
    deliverables: item.deliverables,
    createdAt: Number(item.createdAt ?? item.updatedAt ?? 0),
    updatedAt: Number(item.updatedAt ?? 0),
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
        'SELECT id, brand_name, founder, category, contribution_type, target_cities, contribution_details, deliverables, logo_url, created_at, updated_at FROM brand_offers ORDER BY COALESCE(created_at, updated_at) ASC',
      ).all<BrandOfferRow>()
      return jsonResponse({
        persisted: true,
        offers: results.map((row) => {
          const {
            websiteUrl: _omitWebsite,
            instagramUrl: _omitInstagram,
            ...publicOffer
          } = rowToBrandOffer(row)
          return publicOffer
        }),
      })
    }

    if (env.PORTFOLIOS_KV) {
      const stored =
        ((await env.PORTFOLIOS_KV.get(BRAND_OFFERS_KV_KEY, 'json')) as BrandOfferStored[] | null) ??
        []
      const publicOffers = stored
        .slice()
        .sort(
          (a, b) =>
            (a.createdAt ?? a.updatedAt ?? 0) - (b.createdAt ?? b.updatedAt ?? 0),
        )
        .map(toPublicBrandOfferFromStored)
      return jsonResponse({ persisted: true, offers: publicOffers })
    }

    return jsonResponse({ persisted: false, offers: [] })
  }

  if (request.method === 'POST') {
    const userSession = await verifyUserSessionFromRequest(request, env)
    if (!userSession) {
      return jsonResponse({ ok: false, error: 'Please sign in with Google first.' }, 401)
    }

    const allowed = await checkRateLimit(
      request,
      env.DB,
      'brand_offers_write',
      12,
      10 * 60 * 1000,
      userSession.email,
    )
    if (!allowed) {
      return jsonResponse(
        { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' },
        429,
      )
    }

    let body: Record<string, unknown>
    try {
      body = await readSafeJsonObject(request, BRAND_OFFER_JSON_BODY_MAX_BYTES)
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413)
      }
      return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400)
    }

    if (hasHoneypotTriggered(body)) {
      return jsonResponse({ ok: false, error: 'Invalid Brand Offer submission.' }, 400)
    }
    if (body.eligibilityConfirmed !== true) {
      return jsonResponse(
        {
          ok: false,
          error: 'Please confirm that you are 18+ and an authorized brand representative.',
        },
        400,
      )
    }

    const ownerEmail = userSession.email
    const brandName = clampText(body.brandName, 140)
    const founder = clampText(body.founder, 140) || null
    const category = clampText(body.category, 100)
    const rawContributionInput = Array.isArray(body.contributionType)
      ? body.contributionType.map((item) => clampText(item, 100)).filter(Boolean)
      : clampText(body.contributionType, 240)
    const parsedContributionTypes = parseContributionTypes(rawContributionInput)
    const contributionType = formatContributionTypes(parsedContributionTypes.canonical)
    const budgetRange = clampText(body.budgetRange, 100)
    const targetCities = Array.isArray(body.targetCities)
      ? body.targetCities.map((c) => clampText(c, 60)).filter(Boolean).slice(0, 12)
      : []
    const contributionDetails = clampText(body.contributionDetails, 2000)
    const deliverables = clampText(body.deliverables, 2000)

    if (
      !ownerEmail ||
      !brandName ||
      !category ||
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

    if (parsedContributionTypes.unknown.length > 0) {
      return jsonResponse(
        {
          ok: false,
          error: 'Please select only from the 6 supported contribution types.',
        },
        400,
      )
    }

    if (parsedContributionTypes.canonical.length === 0) {
      return jsonResponse(
        { ok: false, error: 'Please select at least 1 contribution type.' },
        400,
      )
    }

    const logoCheck = validateBrandLogoUrl(body.logoUrl)
    if (!logoCheck.ok) {
      return jsonResponse({ ok: false, error: logoCheck.error }, 400)
    }
    const logoUrl = logoCheck.value

    const websiteCheck = validateBrandHttpsUrl(body.websiteUrl, {
      label: 'Website Link',
    })
    if (!websiteCheck.ok) {
      return jsonResponse({ ok: false, error: websiteCheck.error }, 400)
    }
    const websiteUrl = websiteCheck.value

    const instagramCheck = validateBrandHttpsUrl(body.instagramUrl, {
      label: 'Instagram Page Link',
      instagramOnly: true,
    })
    if (!instagramCheck.ok) {
      return jsonResponse({ ok: false, error: instagramCheck.error }, 400)
    }
    const instagramUrl = instagramCheck.value

    const phoneCheck = validateBrandContactPhone(body.contactPhone)
    if (!phoneCheck.ok) {
      return jsonResponse({ ok: false, error: phoneCheck.error }, 400)
    }
    const contactPhone = phoneCheck.value

    const emailCheck = validateBrandContactEmail(body.contactEmail)
    if (!emailCheck.ok) {
      return jsonResponse({ ok: false, error: emailCheck.error }, 400)
    }
    const contactEmail = emailCheck.value

    const updatedAt = Date.now()
    const policyVersion = resolvePolicyVersion(body.policyVersion)
    const newId = generateSecureId('BO')

    if (env.DB) {
      await ensureMarketplaceTables(env.DB)
      const { results: existingRows } = await env.DB.prepare(
        'SELECT id, created_at FROM brand_offers WHERE owner_email = ? LIMIT 1',
      )
        .bind(ownerEmail)
        .all<{ id: string; created_at?: number | null }>()
      const finalId = existingRows[0]?.id ?? newId
      const createdAt = existingRows[0]?.created_at ?? updatedAt

      await env.DB.prepare(
        `INSERT INTO brand_offers (
           id, owner_email, brand_name, founder, category, contribution_type,
           budget_range, target_cities, contribution_details, deliverables,
           logo_url, website_url, instagram_url, contact_phone, contact_email,
           terms_accepted_at, policy_version, created_at, updated_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(owner_email) DO UPDATE SET
           brand_name = excluded.brand_name,
           founder = excluded.founder,
           category = excluded.category,
           contribution_type = excluded.contribution_type,
           budget_range = excluded.budget_range,
           target_cities = excluded.target_cities,
           contribution_details = excluded.contribution_details,
           deliverables = excluded.deliverables,
           logo_url = excluded.logo_url,
           website_url = excluded.website_url,
           instagram_url = excluded.instagram_url,
           contact_phone = excluded.contact_phone,
           contact_email = excluded.contact_email,
           terms_accepted_at = COALESCE(brand_offers.terms_accepted_at, excluded.terms_accepted_at),
           policy_version = excluded.policy_version,
           created_at = COALESCE(brand_offers.created_at, excluded.created_at),
           updated_at = excluded.updated_at`,
      )
        .bind(
          finalId,
          ownerEmail,
          brandName,
          founder,
          category,
          contributionType,
          budgetRange,
          JSON.stringify(targetCities),
          contributionDetails,
          deliverables,
          logoUrl,
          websiteUrl,
          instagramUrl,
          contactPhone,
          contactEmail,
          updatedAt,
          policyVersion,
          createdAt,
          updatedAt,
        )
        .run()

      await stampUserPolicyConsent(env.DB, ownerEmail, updatedAt, policyVersion)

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
          ...(founder ? { founder } : {}),
          ...(logoUrl ? { logoUrl } : {}),
          ...(websiteUrl ? { websiteUrl } : {}),
          ...(instagramUrl ? { instagramUrl } : {}),
          category,
          contributionType,
          targetCities,
          contributionSummary: contributionDetails,
          deliverablesExpected: deliverables,
          contributionDetails,
          deliverables,
          createdAt,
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
      const createdAt = existing?.createdAt ?? existing?.updatedAt ?? updatedAt
      const saved: BrandOfferStored = {
        id: finalId,
        ownerEmail,
        brandName,
        ...(founder ? { founder } : {}),
        ...(logoUrl ? { logoUrl } : {}),
        ...(websiteUrl ? { websiteUrl } : {}),
        ...(instagramUrl ? { instagramUrl } : {}),
        contactPhone,
        contactEmail,
        category,
        contributionType,
        budgetRange,
        targetCities,
        contributionSummary: contributionDetails,
        deliverablesExpected: deliverables,
        contributionDetails,
        deliverables,
        createdAt,
        updatedAt,
      }
      await env.PORTFOLIOS_KV.put(
        BRAND_OFFERS_KV_KEY,
        JSON.stringify([
          saved,
          ...stored.filter((o) => normalizeName(o.ownerEmail) !== ownerEmail),
        ]),
      )
      return jsonResponse({
        persisted: true,
        ok: true,
        offer: toPublicBrandOfferFromStored(saved),
      })
    }

    return jsonResponse({ persisted: false, ok: true })
  }

  return jsonResponse({ error: 'Method not allowed' }, 405)
}

async function handleMyBrandOffer(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ error: 'Please sign in with Google first.' }, 401)
  }
  const email = session.email

  if (env.DB) {
    await ensureMarketplaceTables(env.DB)
    const { results } = await env.DB.prepare(
      'SELECT * FROM brand_offers WHERE owner_email = ? LIMIT 1',
    )
      .bind(email)
      .all<BrandOfferRow>()
    return jsonResponse({
      persisted: true,
      offer: results[0]
        ? {
            ...rowToBrandOffer(results[0]),
            budgetRange: results[0].budget_range ?? '',
            ...(results[0].contact_phone
              ? { contactPhone: results[0].contact_phone }
              : {}),
            ...(results[0].contact_email
              ? { contactEmail: results[0].contact_email }
              : {}),
          }
        : null,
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
    const { ownerEmail: _omit, ...ownerOffer } = found
    return jsonResponse({ persisted: true, offer: ownerOffer })
  }

  return jsonResponse({ persisted: false, offer: null })
}

async function handleMyPortfolios(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }
  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ error: 'Please sign in with Google first.' }, 401)
  }
  const email = session.email

  if (env.DB) {
    try {
      const allClubs = await readAllPortfoliosFromD1(env.DB)
      const mine = allClubs.filter((item) => canEmailEditClub(item, email))
      return jsonResponse({
        persisted: true,
        clubs: mine.map(toUnlockedPortfolio),
      })
    } catch (err) {
      logWorkerEvent('error', 'd1_error', { route: 'GET /api/portfolios/mine' }, err)
      return jsonResponse(
        {
          persisted: false,
          clubs: [],
          error: 'Failed to load your submitted portfolios.',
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

  const session = await verifyUserSessionFromRequest(request, env)
  if (!session) {
    return jsonResponse({ ok: false, error: 'Please sign in with Google first.' }, 401)
  }

  const allowed = await checkRateLimit(
    request,
    env.DB,
    'brand_pitches_write',
    12,
    10 * 60 * 1000,
    session.email,
  )
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' },
      429,
    )
  }

  let body: Record<string, unknown>
  try {
    body = await readSafeJsonObject(request)
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413)
    }
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400)
  }

  if (hasHoneypotTriggered(body)) {
    return jsonResponse({ ok: false, error: 'Invalid pitch payload.' }, 400)
  }
  if (body.eligibilityConfirmed !== true) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please confirm that you are 18+ and an authorized club representative.',
      },
      400,
    )
  }

  const CURATED_BRAND_PARTNERS: Record<string, { brandName: string }> = {
    'brand-sip-eat-up': { brandName: 'SIP EAT UP' },
  }

  const brandOfferId = clampText(body.brandOfferId, 120)
  const curatedMatch = CURATED_BRAND_PARTNERS[brandOfferId]
  if (brandOfferId.startsWith('brand-') && !curatedMatch) {
    return jsonResponse(
      { ok: false, error: 'Selected curated brand partner was not found.' },
      400,
    )
  }
  const brandName = curatedMatch ? curatedMatch.brandName : clampText(body.brandName, 140)
  const clubId = clampText(body.clubId, 120)
  let clubName = clampText(body.clubName, 160)
  let collegeName = clampText(body.collegeName, 200)
  const clubEmail = session.email
  const message = clampText(body.message, 2500)

  if (!brandOfferId || !brandName || !clubId || !clubName || !clubEmail || !message) {
    return jsonResponse(
      { ok: false, error: 'Please select your club and enter a pitch message.' },
      400,
    )
  }

  if (env.DB) {
    const allClubs = await readAllPortfoliosFromD1(env.DB)
    const ownedClub = allClubs.find((item) => item.id === clubId)
    if (!ownedClub || !canEmailEditClub(ownedClub, clubEmail)) {
      return jsonResponse(
        { ok: false, error: 'You can only pitch using a club registered under your account.' },
        403,
      )
    }
    clubName = ownedClub.clubName
    collegeName = ownedClub.collegeName
  } else if (env.PORTFOLIOS_KV) {
    const stored =
      ((await env.PORTFOLIOS_KV.get(KV_KEY, 'json')) as PortfolioStored[] | null) ?? []
    const ownedClub = stored.find((item) => item.id === clubId)
    if (!ownedClub || !canEmailEditClub(ownedClub, clubEmail)) {
      return jsonResponse(
        { ok: false, error: 'You can only pitch using a club registered under your account.' },
        403,
      )
    }
    clubName = ownedClub.clubName
    collegeName = ownedClub.collegeName
  }

  const createdAt = Date.now()
  const id = generateSecureId('PITCH')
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
