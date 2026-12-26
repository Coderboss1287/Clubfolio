import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Handshake,
  MapPin,
  RefreshCw,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap'
import { cn } from '../lib/cn'
import {
  fetchWithTimeout,
  isAbortError,
  READ_TIMEOUT_MS,
} from '../lib/fetchWithTimeout'

interface StatsTimelineBucket {
  label: string
  clubs: number
  brands: number
  connections: number
  total: number
}

interface PublicStatsPayload {
  registeredClubs: number
  activeBrandOffers: number
  totalConnections: number
  citiesCovered: number
  timeline: StatsTimelineBucket[]
  granularity: 'week' | 'month'
  updatedAt: string
}

const STATS_CACHE_TTL_MS = 60_000
let cachedStats: { data: PublicStatsPayload; fetchedAt: number } | null = null

export interface GrowthModalProps {
  open: boolean
  onClose: () => void
}

function formatShortTime(iso: string): string {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return ''
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(dt)
  } catch {
    return ''
  }
}

function isValidStatsPayload(value: unknown): value is PublicStatsPayload {
  if (!value || typeof value !== 'object') return false
  const rec = value as Record<string, unknown>
  return (
    typeof rec.registeredClubs === 'number' &&
    typeof rec.activeBrandOffers === 'number' &&
    typeof rec.totalConnections === 'number' &&
    typeof rec.citiesCovered === 'number' &&
    Array.isArray(rec.timeline) &&
    typeof rec.updatedAt === 'string'
  )
}

function GrowthChart({
  timeline,
  granularity,
}: {
  timeline: StatsTimelineBucket[]
  granularity: 'week' | 'month'
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  if (timeline.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center">
        <p className="font-sf-text text-xs leading-relaxed text-[#525252]">
          Activity timeline will populate automatically as clubs, brands, and
          connections are recorded.
        </p>
      </div>
    )
  }

  // Single sparse period: show real category breakdown honestly (no fake historical line or % change)
  if (timeline.length === 1) {
    const only = timeline[0]
    const items = [
      { label: 'Clubs', value: only.clubs, color: '#1D4ED8' },
      { label: 'Brand Offers', value: only.brands, color: '#3B82F6' },
      { label: 'Connections', value: only.connections, color: '#0A0E17' },
    ]
    const maxVal = Math.max(1, ...items.map((item) => item.value))

    return (
      <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-sf-display text-sm font-bold text-[#0A0A0A]">
            Live snapshot · {only.label}
          </p>
          <span className="font-sf-rounded text-[11px] font-semibold text-[#525252]">
            {only.total} total recorded
          </span>
        </div>

        <div className="space-y-3">
          {items.map((item) => {
            const pct = Math.max(item.value > 0 ? 6 : 0, (item.value / maxVal) * 100)
            return (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-sf-text font-medium text-[#525252]">
                    {item.label}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#0A0A0A]">
                    {item.value.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]/70">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Multi-period bar chart built strictly from real D1 timeline buckets
  const width = 520
  const height = 190
  const padTop = 18
  const padRight = 14
  const padBottom = 34
  const padLeft = 36
  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom

  const maxTotal = Math.max(1, ...timeline.map((b) => b.total))
  const gridSteps = [0, Math.ceil(maxTotal / 2), maxTotal]
  const uniqueGridSteps = Array.from(new Set(gridSteps))

  const slotW = chartW / timeline.length
  const barW = Math.min(44, Math.max(18, slotW * 0.56))

  const last = timeline[timeline.length - 1]
  const prev = timeline[timeline.length - 2]
  const pctDelta =
    prev && prev.total > 0
      ? Math.round(((last.total - prev.total) / prev.total) * 100)
      : null

  const activeBucket =
    activeIdx !== null && timeline[activeIdx] ? timeline[activeIdx] : last

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="font-sf-display text-sm font-bold text-[#0A0A0A]">
            {granularity === 'week' ? 'Weekly activity' : 'Monthly activity'}
          </p>
          {pctDelta !== null ? (
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums',
                pctDelta >= 0
                  ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'bg-slate-200/70 text-[#525252]',
              )}
            >
              {pctDelta >= 0 ? `+${pctDelta}%` : `${pctDelta}%`} vs prior
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2 py-0.5 font-sf-rounded text-[10px] font-semibold text-[#1D4ED8]">
              Live snapshot
            </span>
          )}
        </div>
        <p className="font-mono text-[11px] tabular-nums text-[#525252]">
          {activeBucket.label}:{' '}
          <span className="font-semibold text-[#0A0A0A]">
            {activeBucket.total}
          </span>{' '}
          ({activeBucket.clubs}c · {activeBucket.brands}b ·{' '}
          {activeBucket.connections}x)
        </p>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Clubfolio activity bar chart built from live database counts"
      >
        {uniqueGridSteps.map((step) => {
          const y = padTop + chartH - (step / maxTotal) * chartH
          return (
            <g key={step}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E5E5E5"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 3.5}
                textAnchor="end"
                fill="#737373"
                fontSize="10"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {step}
              </text>
            </g>
          )
        })}

        {timeline.map((bucket, idx) => {
          const cx = padLeft + slotW * idx + slotW / 2
          const barH = (bucket.total / maxTotal) * chartH
          const x = cx - barW / 2
          const y = padTop + chartH - barH
          const isActive = activeIdx === idx || (activeIdx === null && idx === timeline.length - 1)

          return (
            <g
              key={bucket.label}
              tabIndex={0}
              role="button"
              aria-label={`${bucket.label}: ${bucket.total} total (${bucket.clubs} clubs, ${bucket.brands} brands, ${bucket.connections} connections)`}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx(null)}
              className="cursor-pointer outline-none"
            >
              <rect
                x={padLeft + slotW * idx}
                y={padTop}
                width={slotW}
                height={chartH + padBottom}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(bucket.total > 0 ? 4 : 0, barH)}
                rx="6"
                fill={isActive ? '#1D4ED8' : '#3B82F6'}
                fillOpacity={isActive ? 1 : 0.72}
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fill={isActive ? '#0A0A0A' : '#525252'}
                fontSize="10.5"
                fontWeight={isActive ? '700' : '500'}
              >
                {bucket.label}
              </text>
            </g>
          )
        })}
      </svg>

      <p className="mt-1 font-sf-text text-[10px] text-[#737373]">
        c = clubs · b = brand offers · x = pitches &amp; inquiries
      </p>
    </div>
  )
}

export function GrowthModal({ open, onClose }: GrowthModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocusTrap(open, onClose, dialogRef)

  const [data, setData] = useState<PublicStatsPayload | null>(() =>
    cachedStats && Date.now() - cachedStats.fetchedAt < STATS_CACHE_TTL_MS
      ? cachedStats.data
      : null,
  )
  const [loading, setLoading] = useState(
    () =>
      !(
        cachedStats && Date.now() - cachedStats.fetchedAt < STATS_CACHE_TTL_MS
      ),
  )
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [reloadSeq, setReloadSeq] = useState(0)

  const handleRefresh = () => {
    setLoading(true)
    setErrorMsg(null)
    setReloadSeq((n) => n + 1)
  }

  useEffect(() => {
    if (!open) return
    if (
      reloadSeq === 0 &&
      cachedStats &&
      Date.now() - cachedStats.fetchedAt < STATS_CACHE_TTL_MS
    ) {
      return
    }

    let active = true
    const controller = new AbortController()

    fetchWithTimeout(
      '/api/stats',
      {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      },
      READ_TIMEOUT_MS,
    )
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Stats request failed')
        }
        const payload: unknown = await res.json()
        if (!isValidStatsPayload(payload)) {
          throw new Error('Invalid stats payload')
        }
        return payload
      })
      .then((payload) => {
        if (!active) return
        cachedStats = { data: payload, fetchedAt: Date.now() }
        setData(payload)
        setErrorMsg(null)
      })
      .catch((err) => {
        if (!active || isAbortError(err)) return
        const isTimeout =
          err instanceof Error && err.name === 'RequestTimeoutError'
        setErrorMsg(
          isTimeout
            ? 'Live stats timed out. Please try again.'
            : 'Could not load live growth stats right now. Please try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [open, reloadSeq])

  if (!open) return null

  const showCities = Boolean(data && data.citiesCovered > 0)
  const updatedLabel = data ? formatShortTime(data.updatedAt) : ''

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="growth-modal-title"
        tabIndex={-1}
        className="isolate flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#0A0A0A] shadow-xl outline-none"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Live Growth</span>
            </div>
            <h2
              id="growth-modal-title"
              className="mt-1 font-sf-display text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-2xl"
            >
              Clubfolio Network Activity
            </h2>
            <p className="mt-0.5 font-sf-text text-xs text-[#525252]">
              Real-time aggregate counts across Mumbai &amp; Navi Mumbai
              {updatedLabel ? ` · Updated ${updatedLabel}` : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleRefresh}
              aria-label="Refresh live stats"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-50"
            >
              <RefreshCw
                className={cn(
                  'h-4 w-4',
                  loading && 'animate-spin motion-reduce:animate-none',
                )}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live growth modal"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E5E5] text-[#525252] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {loading && !data ? (
            <div role="status" aria-busy="true" className="space-y-4">
              <span className="sr-only">Loading live growth statistics...</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 4 }, (_, idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5"
                  >
                    <div className="h-3 w-16 animate-pulse rounded bg-slate-200/70 motion-reduce:animate-none" />
                    <div className="mt-2 h-7 w-12 animate-pulse rounded bg-slate-200/80 motion-reduce:animate-none" />
                  </div>
                ))}
              </div>
              <div
                aria-hidden="true"
                className="h-44 w-full animate-pulse rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] motion-reduce:animate-none"
              />
            </div>
          ) : errorMsg && !data ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] px-5 py-8 text-center"
            >
              <AlertCircle
                className="h-6 w-6 text-[#991B1B]"
                aria-hidden="true"
              />
              <p className="mt-2.5 font-sf-text text-sm font-medium text-[#991B1B]">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : data ? (
            <>
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] px-3.5 py-2 text-xs text-[#991B1B]"
                >
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="shrink-0 cursor-pointer font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* KPI Grid */}
              <div
                className={cn(
                  'grid grid-cols-2 gap-3',
                  showCities ? 'sm:grid-cols-4' : 'sm:grid-cols-3',
                )}
              >
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                  <div className="flex items-center gap-1.5 text-[#525252]">
                    <Users className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span className="font-sf-rounded text-[11px] font-semibold">
                      Registered Clubs
                    </span>
                  </div>
                  <p className="mt-1.5 font-sf-display text-2xl font-bold tabular-nums text-[#0A0A0A]">
                    {data.registeredClubs.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                  <div className="flex items-center gap-1.5 text-[#525252]">
                    <Briefcase className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span className="font-sf-rounded text-[11px] font-semibold">
                      Brand Offers
                    </span>
                  </div>
                  <p className="mt-1.5 font-sf-display text-2xl font-bold tabular-nums text-[#0A0A0A]">
                    {data.activeBrandOffers.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                  <div className="flex items-center gap-1.5 text-[#525252]">
                    <Handshake className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    <span className="font-sf-rounded text-[11px] font-semibold">
                      Connections Sent
                    </span>
                  </div>
                  <p className="mt-1.5 font-sf-display text-2xl font-bold tabular-nums text-[#0A0A0A]">
                    {data.totalConnections.toLocaleString('en-IN')}
                  </p>
                </div>

                {showCities && (
                  <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                    <div className="flex items-center gap-1.5 text-[#525252]">
                      <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                      <span className="font-sf-rounded text-[11px] font-semibold">
                        Cities
                      </span>
                    </div>
                    <p className="mt-1.5 font-sf-display text-2xl font-bold tabular-nums text-[#0A0A0A]">
                      {data.citiesCovered.toLocaleString('en-IN')}
                    </p>
                  </div>
                )}
              </div>

              <GrowthChart
                timeline={data.timeline}
                granularity={data.granularity}
              />
            </>
          ) : null}
        </div>

        {/* Compact Footer CTA */}
        <div className="flex shrink-0 flex-col gap-2 border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3.5 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between sm:px-6">
          <Link
            to="/club"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 font-sf-rounded text-xs font-bold text-white transition-colors hover:bg-[#1E40AF]"
          >
            <span>Browse Brand Offers</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/?role=brand"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-[#D4D4D4] bg-white px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
          >
            <span>Brand Access</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
