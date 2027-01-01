import { Megaphone, TrendingUp, Users } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { cn } from '../lib/cn'

export interface HeroAtmosphereProps {
  activeRole?: AudienceSide | null
  onOpenGrowth?: () => void
  onOpenReviews?: () => void
}

const DOT_INDICES = Array.from({ length: 36 }, (_, idx) => idx)

// Native hero-bg.webp dimensions (1672x941) and cubic Beziers measured directly from painted arcs.
const HERO_IMG_W = 1672
const HERO_IMG_H = 941
const UPPER_LEFT_ARC_D = 'M 195 322 C 283 255, 391.5 218, 495 188'
const UPPER_RIGHT_ARC_D =
  'M 1010 94 C 1244 53.5, 1471.5 78, 1471 190 C 1462 297, 1280 401, 1040 472'
const LOWER_RIBBON_D = 'M 210 628 C 572 821, 1060 860, 1455 647'
const UR_DOT_BIG = { x: 1467, y: 217.7, r: 9 }
const UR_DOT_SMALL = { x: 1219.6, y: 408.3, r: 5.5 }

function findClosestFraction(path: SVGPathElement, len: number, tx: number, ty: number) {
  let bestT = 0
  let bestDistSq = Number.POSITIVE_INFINITY
  const samples = 120
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const p = path.getPointAtLength(t * len)
    const dx = p.x - tx
    const dy = p.y - ty
    const dSq = dx * dx + dy * dy
    if (dSq < bestDistSq) {
      bestDistSq = dSq
      bestT = t
    }
  }
  return bestT
}

function edgeFade(progress: number, margin = 0.14): number {
  if (progress <= 0 || progress >= 1) return 0
  if (progress < margin) return progress / margin
  if (progress > 1 - margin) return (1 - progress) / margin
  return 1
}

function sleeveVisibility(x: number): number {
  if (x <= 645 || x >= 1055) return 1
  if (x < 705) return 1 - ((x - 645) / 60) * 0.86
  if (x > 995) return 0.14 + ((x - 995) / 60) * 0.86
  return 0.14
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function Sparkle({
  className,
  size = 15,
  delay = '0s',
  dur = '4.4s',
}: {
  className?: string
  size?: number
  delay?: string
  dur?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ animationDelay: delay, animationDuration: dur }}
      className={cn('cf-sparkle-twinkle pointer-events-none select-none', className)}
    >
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z" />
    </svg>
  )
}

export function HeroAtmosphere({
  activeRole = null,
  onOpenGrowth,
  onOpenReviews,
}: HeroAtmosphereProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const driftRef = useRef<HTMLDivElement>(null)
  const orbitSvgRef = useRef<SVGSVGElement>(null)
  const ulMeasureRef = useRef<SVGPathElement>(null)
  const urMeasureRef = useRef<SVGPathElement>(null)
  const lrMeasureRef = useRef<SVGPathElement>(null)
  const ulGlowRef = useRef<SVGPathElement>(null)
  const ulCoreRef = useRef<SVGPathElement>(null)
  const ulNodeRef = useRef<SVGGElement>(null)
  const urGlowRef = useRef<SVGPathElement>(null)
  const urCoreRef = useRef<SVGPathElement>(null)
  const urNodeRef = useRef<SVGGElement>(null)
  const lrGlowRef = useRef<SVGPathElement>(null)
  const lrCoreRef = useRef<SVGPathElement>(null)
  const lrNodeRef = useRef<SVGGElement>(null)
  const dotBigHaloRef = useRef<SVGGElement>(null)
  const dotSmallHaloRef = useRef<SVGGElement>(null)
  const isBoostedRef = useRef(false)
  const isGlowActive = activeRole !== null

  useEffect(() => {
    isBoostedRef.current = isGlowActive
  }, [isGlowActive])

  // Spring-smoothed pointer drift updating CSS vars (--px, --py) with zero React re-renders.
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof window === 'undefined') return
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reducedMotion) return

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId: number | null = null

    const tick = () => {
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08
      el.style.setProperty('--px', currentX.toFixed(4))
      el.style.setProperty('--py', currentY.toFixed(4))

      if (
        Math.abs(targetX - currentX) > 0.001 ||
        Math.abs(targetY - currentY) > 0.001
      ) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = null
      }
    }

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      targetX = Math.max(-1, Math.min(1, nx))
      targetY = Math.max(-1, Math.min(1, ny))
      scheduleTick()
    }

    const handlePointerLeave = () => {
      targetX = 0
      targetY = 0
      scheduleTick()
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerleave', handlePointerLeave)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  // Lock SVG overlay to hero-bg.webp's exact object-cover frame & animate glowing orbital comets.
  useEffect(() => {
    const rootEl = rootRef.current
    const driftEl = driftRef.current
    const svgEl = orbitSvgRef.current
    const ulPath = ulMeasureRef.current
    const urPath = urMeasureRef.current
    const lrPath = lrMeasureRef.current
    if (!rootEl || !driftEl || !svgEl || !ulPath || !urPath || !lrPath) return
    if (typeof window === 'undefined') return

    const syncOverlayFrame = () => {
      const cw = driftEl.clientWidth
      const ch = driftEl.clientHeight
      if (cw <= 0 || ch <= 0) return
      const scale = Math.max(cw / HERO_IMG_W, ch / HERO_IMG_H)
      const rw = HERO_IMG_W * scale
      const rh = HERO_IMG_H * scale
      const vw = window.innerWidth
      // Match img classes: object-[50%_78%] (<768), md:object-[center_80%], lg:object-[center_78%]
      const posY = vw >= 1024 ? 0.78 : vw >= 768 ? 0.8 : 0.78
      svgEl.style.left = `${((cw - rw) * 0.5).toFixed(2)}px`
      svgEl.style.top = `${((ch - rh) * posY).toFixed(2)}px`
      svgEl.style.width = `${rw.toFixed(2)}px`
      svgEl.style.height = `${rh.toFixed(2)}px`
      svgEl.style.opacity = '1'
    }

    syncOverlayFrame()
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncOverlayFrame) : null
    resizeObserver?.observe(driftEl)
    window.addEventListener('resize', syncOverlayFrame, { passive: true })

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      return () => {
        resizeObserver?.disconnect()
        window.removeEventListener('resize', syncOverlayFrame)
      }
    }

    const ulLen = ulPath.getTotalLength()
    const urLen = urPath.getTotalLength()
    const lrLen = lrPath.getTotalLength()
    const urDotBigT = findClosestFraction(urPath, urLen, UR_DOT_BIG.x, UR_DOT_BIG.y)
    const urDotSmallT = findClosestFraction(urPath, urLen, UR_DOT_SMALL.x, UR_DOT_SMALL.y)

    const ulTrail = 115
    const ulCore = 48
    const urTrail = 205
    const urCore = 84
    const lrTrail = 250
    const lrCore = 104

    const configureDash = (el: SVGPathElement | null, dash: number, total: number) => {
      if (!el) return
      el.setAttribute('stroke-dasharray', `${dash.toFixed(1)} ${(total + dash).toFixed(1)}`)
    }
    configureDash(ulGlowRef.current, ulTrail, ulLen)
    configureDash(ulCoreRef.current, ulCore, ulLen)
    configureDash(urGlowRef.current, urTrail, urLen)
    configureDash(urCoreRef.current, urCore, urLen)
    configureDash(lrGlowRef.current, lrTrail, lrLen)
    configureDash(lrCoreRef.current, lrCore, lrLen)

    const updateForwardSegment = (
      path: SVGPathElement,
      len: number,
      glowEl: SVGPathElement | null,
      coreEl: SVGPathElement | null,
      nodeEl: SVGGElement | null,
      trail: number,
      core: number,
      progress: number | null,
      baseGlowOpacity: number,
      baseCoreOpacity: number,
    ) => {
      if (progress === null) {
        if (glowEl) glowEl.style.opacity = '0'
        if (coreEl) coreEl.style.opacity = '0'
        if (nodeEl) nodeEl.style.opacity = '0'
        return
      }
      const dist = progress * (len + trail)
      const fade = edgeFade(progress, 0.14)
      if (glowEl) {
        glowEl.setAttribute('stroke-dashoffset', (trail - dist).toFixed(2))
        glowEl.style.opacity = (fade * baseGlowOpacity).toFixed(3)
      }
      if (coreEl) {
        coreEl.setAttribute('stroke-dashoffset', (core - dist).toFixed(2))
        coreEl.style.opacity = (fade * baseCoreOpacity).toFixed(3)
      }
      if (nodeEl) {
        const clamped = Math.max(0, Math.min(len, dist))
        const pt = path.getPointAtLength(clamped)
        const headVis = dist <= len ? edgeFade(clamp01(dist / len), 0.1) : 0
        nodeEl.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`)
        nodeEl.style.opacity = headVis.toFixed(3)
      }
    }

    const updateReverseSegment = (
      path: SVGPathElement,
      len: number,
      glowEl: SVGPathElement | null,
      coreEl: SVGPathElement | null,
      nodeEl: SVGGElement | null,
      trail: number,
      progress: number | null,
    ) => {
      if (progress === null) {
        if (glowEl) glowEl.style.opacity = '0'
        if (coreEl) coreEl.style.opacity = '0'
        if (nodeEl) nodeEl.style.opacity = '0'
        return
      }
      // Sweep right sleeve (len) -> left sleeve (0) to match clockwise orbit
      const dist = len - progress * (len + trail)
      const fade = edgeFade(progress, 0.1)
      if (glowEl) {
        glowEl.setAttribute('stroke-dashoffset', (-dist).toFixed(2))
        glowEl.style.opacity = (fade * 0.9).toFixed(3)
      }
      if (coreEl) {
        coreEl.setAttribute('stroke-dashoffset', (-dist).toFixed(2))
        coreEl.style.opacity = (fade * 0.96).toFixed(3)
      }
      if (nodeEl) {
        const clamped = Math.max(0, Math.min(len, dist))
        const pt = path.getPointAtLength(clamped)
        const headVis = dist >= 0 ? edgeFade(clamp01(dist / len), 0.08) : 0
        const sleeveVis = sleeveVisibility(pt.x)
        nodeEl.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`)
        nodeEl.style.opacity = (headVis * sleeveVis).toFixed(3)
      }
    }

    const dotPulse = (urProgress: number | null, dotT: number, len: number, trail: number) => {
      if (urProgress === null) return 0
      const headT = (urProgress * (len + trail)) / len
      const d = Math.abs(headT - dotT)
      return d < 0.12 ? Math.pow(1 - d / 0.12, 2) : 0
    }

    // Two staggered energy pulses offset by 0.5 ensure continuous upper + lower motion.
    // Clockwise phases: UL [0.00..0.20], UR [0.22..0.54], LR [0.56..0.98]
    const segProgress = (phase: number, start: number, end: number): number | null => {
      if (phase < start || phase > end) return null
      return (phase - start) / (end - start)
    }

    let phase = 0.06
    let speed = 1
    let lastTime = 0
    let rafId: number | null = null
    let isIntersecting = true

    const renderFrame = (p: number) => {
      const p2 = (p + 0.5) % 1
      const ulP = segProgress(p, 0.0, 0.22) ?? segProgress(p2, 0.0, 0.22)
      const urP = segProgress(p, 0.2, 0.56) ?? segProgress(p2, 0.2, 0.56)
      const lrP = segProgress(p, 0.52, 0.98) ?? segProgress(p2, 0.52, 0.98)

      updateForwardSegment(ulPath, ulLen, ulGlowRef.current, ulCoreRef.current, ulNodeRef.current, ulTrail, ulCore, ulP, 0.8, 0.95)
      updateForwardSegment(urPath, urLen, urGlowRef.current, urCoreRef.current, urNodeRef.current, urTrail, urCore, urP, 0.86, 0.96)
      updateReverseSegment(lrPath, lrLen, lrGlowRef.current, lrCoreRef.current, lrNodeRef.current, lrTrail, lrP)

      const idleBreath = 0.5 + 0.5 * Math.sin(p * Math.PI * 6)
      const boostScale = isBoostedRef.current ? 1.15 : 1

      if (dotBigHaloRef.current) {
        const hit = dotPulse(urP, urDotBigT, urLen, urTrail)
        const s = (0.9 + idleBreath * 0.22 + hit * 0.95) * boostScale
        const o = Math.min(1, 0.34 + idleBreath * 0.2 + hit * 0.58)
        dotBigHaloRef.current.setAttribute(
          'transform',
          `translate(${UR_DOT_BIG.x} ${UR_DOT_BIG.y}) scale(${s.toFixed(3)})`,
        )
        dotBigHaloRef.current.style.opacity = o.toFixed(3)
      }

      if (dotSmallHaloRef.current) {
        const hit = dotPulse(urP, urDotSmallT, urLen, urTrail)
        const s = (0.9 + idleBreath * 0.18 + hit * 0.95) * boostScale
        const o = Math.min(1, 0.3 + idleBreath * 0.18 + hit * 0.6)
        dotSmallHaloRef.current.setAttribute(
          'transform',
          `translate(${UR_DOT_SMALL.x} ${UR_DOT_SMALL.y}) scale(${s.toFixed(3)})`,
        )
        dotSmallHaloRef.current.style.opacity = o.toFixed(3)
      }
    }

    const canRun = () => !document.hidden && isIntersecting

    const tick = (now: number) => {
      if (!canRun()) {
        rafId = null
        lastTime = 0
        return
      }
      if (lastTime === 0) lastTime = now
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
      lastTime = now
      const targetSpeed = isBoostedRef.current ? 1.55 : 1
      speed += (targetSpeed - speed) * 0.08
      // ~14s base orbit revolution at rest, ~9s on role-card hover
      phase = (phase + (dt * speed) / 14) % 1
      renderFrame(phase)
      rafId = window.requestAnimationFrame(tick)
    }

    const syncPlayback = () => {
      if (canRun()) {
        rootEl.classList.remove('cf-hero-paused')
        if (rafId === null) {
          lastTime = 0
          rafId = window.requestAnimationFrame(tick)
        }
      } else {
        rootEl.classList.add('cf-hero-paused')
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId)
          rafId = null
        }
        lastTime = 0
      }
    }

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isIntersecting = entries.some((entry) => entry.isIntersecting)
              syncPlayback()
            },
            { threshold: 0.01 },
          )
        : null
    intersectionObserver?.observe(rootEl)
    document.addEventListener('visibilitychange', syncPlayback)

    renderFrame(phase)
    syncPlayback()

    return () => {
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      window.removeEventListener('resize', syncOverlayFrame)
      document.removeEventListener('visibilitychange', syncPlayback)
      rootEl.classList.remove('cf-hero-paused')
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 select-none overflow-hidden bg-[#FFFFFF] transition-colors duration-200 dark:bg-[#0B0F17]"
    >
      {/* Full-color hero artwork rendered straight (mix-blend-normal opacity-100) — zero tint/wash in light mode */}
      <div
        ref={driftRef}
        aria-hidden="true"
        className="cf-hero-bg-drift absolute inset-x-0 bottom-0 z-0 h-[46%] min-[360px]:h-[48%] overflow-hidden md:h-[60%] lg:inset-0 lg:h-full"
      >
        <img
          src={`${import.meta.env.BASE_URL}hero/hero-bg.webp`}
          alt=""
          aria-hidden="true"
          width={HERO_IMG_W}
          height={HERO_IMG_H}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable={false}
          className="h-full w-full select-none object-cover object-[50%_78%] opacity-100 mix-blend-normal transition-[opacity,filter] duration-200 dark:brightness-[0.84] dark:contrast-[1.06] md:object-[center_80%] lg:object-[center_78%]"
        />
        {/* Pixel-locked orbital energy overlay (zero duplicate base rings, zero SVG blur filters) */}
        <svg
          ref={orbitSvgRef}
          viewBox={`0 0 ${HERO_IMG_W} ${HERO_IMG_H}`}
          fill="none"
          aria-hidden="true"
          className="cf-orbit-overlay pointer-events-none absolute select-none"
          style={{ left: 0, top: 0, width: '100%', height: '100%', opacity: 0 }}
        >
          <defs>
            <radialGradient id="cf-orbit-halo-blue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="22%" stopColor="#93C5FD" stopOpacity="0.9" />
              <stop offset="54%" stopColor="#2563EB" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#0044FF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cf-orbit-halo-cyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="26%" stopColor="#BAE6FD" stopOpacity="0.95" />
              <stop offset="58%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0044FF" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id="cf-sleeve-halo-grad"
              gradientUnits="userSpaceOnUse"
              x1="210"
              y1="0"
              x2="1455"
              y2="0"
            >
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="8%" stopColor="#38BDF8" stopOpacity="0.72" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="0.88" />
              <stop offset="40%" stopColor="#60A5FA" stopOpacity="0.14" />
              <stop offset="63%" stopColor="#60A5FA" stopOpacity="0.14" />
              <stop offset="68%" stopColor="#60A5FA" stopOpacity="0.88" />
              <stop offset="93%" stopColor="#38BDF8" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="cf-sleeve-core-grad"
              gradientUnits="userSpaceOnUse"
              x1="210"
              y1="0"
              x2="1455"
              y2="0"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="8%" stopColor="#E0F2FE" stopOpacity="0.85" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.16" />
              <stop offset="63%" stopColor="#FFFFFF" stopOpacity="0.16" />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="93%" stopColor="#E0F2FE" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Invisible path geometry references for getTotalLength() / getPointAtLength() */}
          <path ref={ulMeasureRef} d={UPPER_LEFT_ARC_D} stroke="none" fill="none" />
          <path ref={urMeasureRef} d={UPPER_RIGHT_ARC_D} stroke="none" fill="none" />
          <path ref={lrMeasureRef} d={LOWER_RIBBON_D} stroke="none" fill="none" />

          <g className="cf-orbit-energy" data-boosted={isGlowActive ? 'true' : 'false'}>
            {/* Upper-left thin arc comet above skyscrapers */}
            <path
              ref={ulGlowRef}
              d={UPPER_LEFT_ARC_D}
              stroke="#3B82F6"
              strokeWidth={6}
              strokeLinecap="round"
              strokeOpacity={0.42}
              style={{ opacity: 0 }}
            />
            <path
              ref={ulCoreRef}
              d={UPPER_LEFT_ARC_D}
              stroke="#60A5FA"
              strokeWidth={2.2}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <g ref={ulNodeRef} style={{ opacity: 0 }}>
              <circle r={17} fill="url(#cf-orbit-halo-blue)" />
              <circle r={3.4} fill="#FFFFFF" />
              <circle r={4.6} fill="none" stroke="#2563EB" strokeOpacity={0.45} strokeWidth={1.2} />
            </g>

            {/* Upper-right thin arc comet above campus building + dot pulse halos */}
            <path
              ref={urGlowRef}
              d={UPPER_RIGHT_ARC_D}
              stroke="#2563EB"
              strokeWidth={6.5}
              strokeLinecap="round"
              strokeOpacity={0.45}
              style={{ opacity: 0 }}
            />
            <path
              ref={urCoreRef}
              d={UPPER_RIGHT_ARC_D}
              stroke="#93C5FD"
              strokeWidth={2.3}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <g ref={dotBigHaloRef} transform={`translate(${UR_DOT_BIG.x} ${UR_DOT_BIG.y})`}>
              <circle r={24} fill="url(#cf-orbit-halo-blue)" />
              <circle r={12.5} fill="none" stroke="#2563EB" strokeOpacity={0.45} strokeWidth={1.4} />
            </g>
            <g ref={dotSmallHaloRef} transform={`translate(${UR_DOT_SMALL.x} ${UR_DOT_SMALL.y})`}>
              <circle r={16} fill="url(#cf-orbit-halo-blue)" />
              <circle r={8.2} fill="none" stroke="#2563EB" strokeOpacity={0.42} strokeWidth={1.2} />
            </g>
            <g ref={urNodeRef} style={{ opacity: 0 }}>
              <circle r={19} fill="url(#cf-orbit-halo-blue)" />
              <circle r={3.6} fill="#FFFFFF" />
              <circle r={5} fill="none" stroke="#0044FF" strokeOpacity={0.5} strokeWidth={1.2} />
            </g>

            {/* Foreground electric-blue/white ribbon comet sweeping across suit sleeves */}
            <path
              ref={lrGlowRef}
              d={LOWER_RIBBON_D}
              stroke="url(#cf-sleeve-halo-grad)"
              strokeWidth={11}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <path
              ref={lrCoreRef}
              d={LOWER_RIBBON_D}
              stroke="url(#cf-sleeve-core-grad)"
              strokeWidth={3.2}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <g ref={lrNodeRef} style={{ opacity: 0 }}>
              <circle r={24} fill="url(#cf-orbit-halo-cyan)" />
              <circle r={4.2} fill="#FFFFFF" />
            </g>
          </g>
        </svg>
        {/* Seamless upward fade strictly on phones & tablets so upper white area stays crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[32%] bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/65 to-transparent lg:hidden"
        />
      </div>

      {/* Tight soft white readability scrim behind ONLY logo + question + centered role cards (light mode) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] dark:hidden"
        style={{
          background:
            'radial-gradient(ellipse 46% 34% at 50% 31%, rgba(255,255,255,0.86) 0%, rgba(255,255,255,0) 100%)',
        }}
      />
      {/* Seamless dark obsidian atmospheric blend over upper white sky (dark mode only) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] hidden dark:block"
        style={{
          background:
            'linear-gradient(180deg, #0B0F17 0%, rgba(11,15,23,0.94) 36%, rgba(11,15,23,0.52) 64%, rgba(11,15,23,0.34) 100%)',
        }}
      />

      {/* Subtle breathing ambient highlight along the handshake clasp seam (intensifies on card hover) */}
      <div
        aria-hidden="true"
        className={cn(
          'cf-handshake-aura absolute bottom-[12%] left-1/2 z-[2] h-32 w-64 -translate-x-1/2 rounded-full transition-[opacity,transform] duration-300 ease-out sm:h-40 sm:w-80 lg:bottom-[14%] lg:h-48 lg:w-[420px]',
          isGlowActive ? 'scale-110 opacity-90' : 'scale-95 opacity-30',
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.28) 0%, rgba(0,68,255,0.18) 46%, rgba(0,68,255,0) 74%)',
        }}
      />

      {/* Top-left 6x6 cobalt dot grid with soft staggered wave shimmer (hidden < 768px) */}
      <div
        aria-hidden="true"
        className="absolute left-6 top-6 z-[5] hidden grid-cols-6 gap-2.5 md:grid lg:left-9 lg:top-8 lg:gap-3"
      >
        {DOT_INDICES.map((idx) => {
          const row = Math.floor(idx / 6)
          const col = idx % 6
          const baseOpacity = Math.max(0.16, 0.56 - (row + col) * 0.04)
          return (
            <span
              key={idx}
              style={{
                opacity: baseOpacity,
                animationDelay: `${((row * 0.5 + col * 0.35) % 4.5).toFixed(2)}s`,
              }}
              className="cf-dot-wave h-1.5 w-1.5 rounded-full bg-[#4B83FF]"
            />
          )
        })}
      </div>

      {/* 4 subtle twinkling 4-point cobalt sparkles in outer corners */}
      <div aria-hidden="true">
        <Sparkle
          size={14}
          delay="0s"
          dur="4.1s"
          className="absolute left-[22%] top-[16%] z-[5] hidden text-[#4F7EFF]/70 sm:block"
        />
        <Sparkle
          size={11}
          delay="1.2s"
          dur="3.7s"
          className="absolute left-[8%] top-[34%] z-[5] text-[#6D98FF]/60 sm:left-[7%] sm:top-[46%]"
        />
        <Sparkle
          size={16}
          delay="0.6s"
          dur="4.8s"
          className="absolute right-[9%] top-[11%] z-[5] text-[#3B82F6]/65 sm:right-[11%] sm:top-[14%]"
        />
        <Sparkle
          size={12}
          delay="2.1s"
          dur="4.3s"
          className="absolute bottom-[13%] right-[12%] z-[5] text-[#60A5FA]/70 sm:bottom-[15%] sm:right-[16%]"
        />
      </div>

      {/* Hero floating icon tiles: bottom-left is clickable (Live Growth); bottom-right stays decorative */}
      <div className="cf-hero-float-layer">
        {/* Bottom-Left: Megaphone + TrendingUp (Case A interactive trigger) */}
        <div className="cf-parallax-left pointer-events-auto absolute bottom-3 left-3 z-[15] sm:bottom-4 sm:left-4 lg:bottom-[12%] lg:left-[6%] xl:left-[9%] 2xl:left-[12%]">
          <button
            type="button"
            onClick={onOpenGrowth}
            aria-label="View Clubfolio live growth"
            className="group relative flex min-h-[44px] min-w-[44px] cursor-pointer items-center rounded-2xl border-0 bg-transparent p-0 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2"
          >
            {/* Hover/focus tooltip */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0A0E17] px-2.5 py-1 font-sf-rounded text-[11px] font-semibold text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-[#F8FAFC] dark:text-[#0B0F17]"
            >
              Live Growth
            </span>

            <span className="cf-float-card-left cf-glass-sheen relative flex items-center gap-1.5 overflow-hidden rounded-2xl border border-white/95 bg-white/80 px-2.5 py-2 shadow-[0_14px_36px_rgba(0,68,255,0.12)] ring-1 ring-slate-200/70 backdrop-blur-md transition-[box-shadow,border-color,background-color] duration-200 group-hover:border-[#0044FF]/35 group-hover:ring-[#0044FF]/35 group-hover:shadow-[0_18px_40px_rgba(0,68,255,0.20)] dark:border-white/10 dark:bg-[#141B26]/85 dark:ring-white/10 dark:group-hover:border-[#3B82F6]/50 dark:group-hover:ring-[#3B82F6]/40 sm:gap-2 sm:px-3 sm:py-2.5 lg:gap-2.5 lg:px-4 lg:py-3">
              <span className="cf-icon-breathe-a flex h-7 w-7 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] sm:h-8 sm:w-8 lg:h-9 lg:w-9">
                <Megaphone className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-[18px] lg:w-[18px]" aria-hidden="true" />
              </span>
              <span className="cf-icon-breathe-b flex h-7 w-7 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] sm:h-8 sm:w-8 lg:h-9 lg:w-9">
                <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-[18px] lg:w-[18px]" aria-hidden="true" />
              </span>
            </span>
          </button>
        </div>

        {/* Bottom-Right: Users (Case A interactive trigger for User Reviews) */}
        <div className="cf-parallax-right pointer-events-auto absolute bottom-3 right-3 z-[15] sm:bottom-4 sm:right-4 lg:bottom-[13%] lg:right-[6.5%] xl:right-[9.5%] 2xl:right-[12.5%]">
          <button
            type="button"
            onClick={onOpenReviews}
            aria-label="Read or submit Clubfolio user reviews"
            className="group relative flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-2xl border-0 bg-transparent p-0 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0044FF] focus-visible:ring-offset-2 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17]"
          >
            {/* Hover/focus tooltip */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0A0E17] px-2.5 py-1 font-sf-rounded text-[11px] font-semibold text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-[#F8FAFC] dark:text-[#0B0F17]"
            >
              Reviews
            </span>

            <span className="cf-float-card-right cf-glass-sheen relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/95 bg-white/80 p-2.5 shadow-[0_14px_36px_rgba(0,68,255,0.12)] ring-1 ring-slate-200/70 backdrop-blur-md transition-[box-shadow,border-color,background-color] duration-200 group-hover:border-[#0044FF]/35 group-hover:ring-[#0044FF]/35 group-hover:shadow-[0_18px_40px_rgba(0,68,255,0.20)] dark:border-white/10 dark:bg-[#141B26]/85 dark:ring-white/10 dark:group-hover:border-[#3B82F6]/50 dark:group-hover:ring-[#3B82F6]/40 sm:p-3 lg:p-3.5">
              <span className="cf-icon-breathe-a flex h-7 w-7 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] sm:h-8 sm:w-8 lg:h-10 lg:w-10">
                <Users className="h-4 w-4 sm:h-[18px] sm:w-[18px] lg:h-5 lg:w-5" aria-hidden="true" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
