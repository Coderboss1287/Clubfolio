import assert from 'node:assert/strict'
import { test } from 'node:test'

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:8787'
const parsedBase = new URL(BASE_URL)
if (
  parsedBase.hostname !== '127.0.0.1' &&
  parsedBase.hostname !== 'localhost'
) {
  throw new Error(
    `Refusing to run smoke tests against non-local host "${parsedBase.hostname}". TEST_BASE_URL must target 127.0.0.1 or localhost only.`,
  )
}

const REQUEST_TIMEOUT_MS = 10_000
const FORGED_COOKIE = 'cf_user_session=forged.garbage'
const FORGED_BEARER = 'Bearer forged.garbage'

const FORBIDDEN_PUBLIC_BRAND_KEYS = [
  'ownerEmail',
  'owner_email',
  'contactEmail',
  'contact_email',
  'contactPhone',
  'contact_phone',
  'budgetRange',
  'budget_range',
  'websiteUrl',
  'website_url',
  'instagramUrl',
  'instagram_url',
  'email',
  'phone',
  'password',
  'token',
  'secret',
  'session_id',
]

const FORBIDDEN_PUBLIC_PORTFOLIO_KEYS = [
  'ownerEmail',
  'owner_email',
  'contactEmail',
  'contact_email',
  'contactPhone',
  'contact_phone',
  'headEmail',
  'head_email',
  'headPhone',
  'head_phone',
  'leadName',
  'lead_name',
  'sponsorshipTiers',
  'sponsorship_tiers',
  'footfall',
  'expectedFootfall',
  'expected_footfall',
  'deliverables',
  'brochureUrl',
  'brochure_url',
  'deckUrl',
  'deck_url',
  'passcode',
  'password',
  'token',
  'secret',
  'session_id',
]

const SQL_LEAK_RE = /SQLITE_|syntax error|no such column|\bat\s+\w+\s*\(/i

async function requestLocal(path, init = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const res = await fetch(new URL(path, parsedBase), {
      ...init,
      signal: controller.signal,
    })
    const text = await res.text()
    return { res, text }
  } finally {
    clearTimeout(timer)
  }
}

function assertNoUnsafeCors(res, label) {
  const acao = (res.headers.get('access-control-allow-origin') || '').trim()
  const acac = (res.headers.get('access-control-allow-credentials') || '')
    .trim()
    .toLowerCase()
  assert.ok(
    !(acao === '*' && acac === 'true'),
    `${label}: must not combine Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true`,
  )
}

function assertNoSqlInternals(text, label) {
  assert.equal(
    SQL_LEAK_RE.test(text),
    false,
    `${label}: response body must not leak SQLite/D1 internals or stack traces`,
  )
}

test('GET /api/brand-offers returns safe public DTO when logged out', async () => {
  const { res, text } = await requestLocal('/api/brand-offers', {
    headers: { Accept: 'application/json' },
  })
  assert.equal(res.status, 200)
  assertNoUnsafeCors(res, 'GET /api/brand-offers')
  assertNoSqlInternals(text, 'GET /api/brand-offers')

  const data = JSON.parse(text)
  assert.equal(typeof data.persisted, 'boolean')
  assert.ok(Array.isArray(data.offers))

  for (const offer of data.offers) {
    assert.equal(typeof offer, 'object')
    for (const forbidden of FORBIDDEN_PUBLIC_BRAND_KEYS) {
      assert.equal(
        forbidden in offer,
        false,
        `Public brand offer leaked forbidden key "${forbidden}"`,
      )
    }
  }
})

test('GET /api/portfolios strips private fields when logged out', async () => {
  const { res, text } = await requestLocal('/api/portfolios', {
    headers: { Accept: 'application/json' },
  })
  assert.equal(res.status, 200)
  assertNoUnsafeCors(res, 'GET /api/portfolios')
  assertNoSqlInternals(text, 'GET /api/portfolios')

  const data = JSON.parse(text)
  assert.equal(typeof data.persisted, 'boolean')
  assert.ok(Array.isArray(data.portfolios))

  for (const club of data.portfolios) {
    assert.equal(typeof club, 'object')
    for (const forbidden of FORBIDDEN_PUBLIC_PORTFOLIO_KEYS) {
      assert.equal(
        forbidden in club,
        false,
        `Public club portfolio leaked forbidden key "${forbidden}"`,
      )
    }
  }
})

test('GET /api/auth/me reports unauthenticated safely', async () => {
  const { res, text } = await requestLocal('/api/auth/me')
  assert.equal(res.status, 200)
  assertNoUnsafeCors(res, 'GET /api/auth/me')
  const data = JSON.parse(text)
  assert.equal(data.authenticated, false)
  assert.equal(data.user, null)
})

const USER_AUTH_ROUTES = [
  ['POST', '/api/portfolios', {}],
  ['POST', '/api/club-portfolios', {}],
  ['PUT', '/api/portfolios/nonexistent-id', {}],
  ['DELETE', '/api/portfolios/nonexistent-id', undefined],
  ['POST', '/api/portfolios/claim-edit', { id: 'nonexistent-id' }],
  ['GET', '/api/portfolios/mine', undefined],
  ['POST', '/api/brand-offers', {}],
  ['GET', '/api/brand-offers/mine', undefined],
  ['POST', '/api/brand-pitches', {}],
  ['GET', '/api/account/export', undefined],
  ['GET', '/api/account/preferences', undefined],
  ['PUT', '/api/account/preferences', { marketingOptIn: false }],
  ['DELETE', '/api/account', undefined],
  ['POST', '/api/admin/verify-challenge', { answer: 'wrong' }],
]

for (const [method, path, body] of USER_AUTH_ROUTES) {
  test(`${method} ${path} returns 401 logged out and with forged cookie`, async () => {
    for (const [variant, headers] of [
      ['logged-out', { Accept: 'application/json' }],
      [
        'forged-cookie',
        { Accept: 'application/json', Cookie: FORGED_COOKIE },
      ],
    ]) {
      const init = {
        method,
        headers:
          body !== undefined
            ? { ...headers, 'Content-Type': 'application/json' }
            : headers,
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      }
      const { res, text } = await requestLocal(path, init)
      assert.equal(
        res.status,
        401,
        `${method} ${path} (${variant}) expected 401, got ${res.status}`,
      )
      assertNoUnsafeCors(res, `${method} ${path} (${variant})`)
      assertNoSqlInternals(text, `${method} ${path} (${variant})`)
    }
  })
}

for (const [method, path] of [
  ['GET', '/api/admin/directory'],
  ['DELETE', '/api/admin/directory/clubs/nonexistent-id'],
]) {
  test(`${method} ${path} returns 403 logged out and with forged bearer token`, async () => {
    for (const [variant, headers] of [
      ['logged-out', { Accept: 'application/json' }],
      [
        'forged-bearer',
        { Accept: 'application/json', Authorization: FORGED_BEARER },
      ],
    ]) {
      const { res, text } = await requestLocal(path, { method, headers })
      assert.equal(
        res.status,
        403,
        `${method} ${path} (${variant}) expected 403, got ${res.status}`,
      )
      assertNoUnsafeCors(res, `${method} ${path} (${variant})`)
      assertNoSqlInternals(text, `${method} ${path} (${variant})`)
    }
  })
}

test('GET /api/inquiries is blocked with 405 Method Not Allowed', async () => {
  const { res, text } = await requestLocal('/api/inquiries')
  assert.equal(res.status, 405)
  assertNoSqlInternals(text, 'GET /api/inquiries')
})

test('SQLi probes and malformed IDs never return 500 or leak SQLite internals', async () => {
  const probes = [
    "/api/portfolios?college=' OR '1'='1&club=' OR '1'='1",
    "/api/portfolios/nonexistent-'%20OR%20'1'='1",
  ]
  for (const probe of probes) {
    const { res, text } = await requestLocal(probe)
    assert.notEqual(res.status, 500, `Probe ${probe} triggered 500`)
    assertNoSqlInternals(text, probe)
  }
})

test('Cross-origin mutation preflight and spoofed Origin are rejected with 403', async () => {
  const preflight = await requestLocal('/api/brand-offers', {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil.example' },
  })
  assert.equal(preflight.res.status, 403)
  assertNoUnsafeCors(preflight.res, 'OPTIONS /api/brand-offers')

  const crossOriginPost = await requestLocal('/api/inquiries', {
    method: 'POST',
    headers: {
      Origin: 'https://evil.example',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })
  assert.equal(crossOriginPost.res.status, 403)
})

test('GET /api/auth/oauth/google/start redirects safely with HttpOnly SameSite=Lax state cookie when configured', async () => {
  const { res, text } = await requestLocal(
    '/api/auth/oauth/google/start?role=club',
    { redirect: 'manual' },
  )
  assert.ok(
    res.status === 302 || res.status === 303,
    `Expected 302/303 redirect, got ${res.status}`,
  )
  assertNoSqlInternals(text, 'GET /api/auth/oauth/google/start')

  const location = res.headers.get('location') || ''
  assert.ok(location.length > 0, 'Expected non-empty Location header')

  const setCookie = res.headers.get('set-cookie') || ''
  if (location.startsWith('https://accounts.google.com/')) {
    assert.match(setCookie, /cf_oauth_state=/)
    assert.match(setCookie, /HttpOnly/i)
    assert.match(setCookie, /SameSite=Lax/i)
  } else {
    // Expected when GOOGLE_CLIENT_ID is intentionally absent in local dev
    assert.match(location, /error=/)
  }
})

test('Manual coverage note: authenticated RBAC / IDOR tests require seeded local sessions', (t) => {
  t.skip(
    'Requires real Google OAuth session + two test accounts (non-admin 403 on /api/admin/directory, cross-account 403 on PUT/DELETE /api/portfolios/:id and POST /api/brand-pitches).',
  )
})
