import { Megaphone, TrendingUp, Users } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { cn } from '../lib/cn'

export interface HeroAtmosphereProps {
  activeRole?: AudienceSide | null
}

const DOT_INDICES = Array.from({ length: 30 }, (_, idx) => idx)

// Subtle window-light glint coordinates positioned over the left skyline & right campus facades
const SKYLINE_WINDOWS = [
  { left: '6.8%', top: '39%', delay: '0.4s', dur: '3.8s' },
  { left: '8.2%', top: '44%', delay: '1.9s', dur: '4.6s' },
  { left: '12.2%', top: '43%', delay: '0.9s', dur: '3.4s' },
  { left: '14.1%', top: '48%', delay: '2.7s', dur: '4.3s' },
  { left: '18.2%', top: '50%', delay: '1.3s', dur: '4.9s' },
  { left: '20.4%', top: '46%', delay: '3.1s', dur: '3.7s' },
] as const

const CAMPUS_WINDOWS = [
  { right: '7.5%', top: '47%', delay: '0.7s', dur: '4.2s' },
  { right: '11.4%', top: '49%', delay: '2.2s', dur: '3.6s' },
  { right: '15.8%', top: '51%', delay: '1.4s', dur: '4.8s' },
  { right: '20.5%', top: '50%', delay: '3.0s', dur: '4.0s' },
] as const

// Subtle floating ambient particles with varied depths, sizes, timings & delays
const PARTICLES = [
  { left: '11%', top: '26%', size: 4, depth: 1.2, dur: '6.8s', delay: '0s', alpha: 0.34 },
  { left: '19%', top: '62%', size: 3, depth: -0.9, dur: '7.6s', delay: '1.2s', alpha: 0.28 },
  { left: '27%', top: '22%', size: 3.5, depth: 0.8, dur: '5.9s', delay: '0.7s', alpha: 0.3 },
  { left: '34%', top: '58%', size: 3, depth: -1.1, dur: '7.2s', delay: '2.1s', alpha: 0.24 },
  { left: '43%', top: '16%', size: 3, depth: 0.7, dur: '6.4s', delay: '1.6s', alpha: 0.22 },
  { left: '58%', top: '14%', size: 3.5, depth: -0.8, dur: '7.9s', delay: '0.4s', alpha: 0.26 },
  { left: '66%', top: '54%', size: 3, depth: 1.1, dur: '6.1s', delay: '2.5s', alpha: 0.28 },
  { left: '74%', top: '24%', size: 4, depth: -1.2, dur: '7.4s', delay: '0.9s', alpha: 0.32 },
  { left: '83%', top: '34%', size: 3, depth: 0.9, dur: '6.3s', delay: '1.8s', alpha: 0.26 },
  { left: '89%', top: '60%', size: 3.5, depth: -0.7, dur: '7.7s', delay: '2.9s', alpha: 0.3 },
  { left: '24%', top: '76%', size: 3, depth: 1.0, dur: '6.6s', delay: '1.5s', alpha: 0.25 },
  { left: '78%', top: '74%', size: 3, depth: -1.0, dur: '7.1s', delay: '0.3s', alpha: 0.26 },
] as const

// Normalized orbital node coordinates (0..1 of viewBox 1440x760) for subtle cursor proximity glow
const ORBITAL_NODES = [
  { cx: 1205, cy: 196, nx: 1205 / 1440, ny: 196 / 760, r: 4, halo: 11, delay: '0.2s', dur: '3.6s' },
  { cx: 1030, cy: 356, nx: 1030 / 1440, ny: 356 / 760, r: 3.4, halo: 9.5, delay: '1.5s', dur: '4.4s' },
  { cx: 392, cy: 184, nx: 392 / 1440, ny: 184 / 760, r: 2.8, halo: 8, delay: '2.3s', dur: '4.1s' },
] as const

const UPPER_ORBIT_PATH =
  'M 122 332 C 330 140, 1080 35, 1210 198 C 1272 276, 1140 368, 955 412'
const LOWER_HANDSHAKE_ARC =
  'M 220 520 C 440 698, 1000 698, 1220 520'

function Sparkle({
  className,
  size = 16,
  delay = '0s',
  dur = '4.2s',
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

export function HeroAtmosphere({ activeRole = null }: HeroAtmosphereProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isGlowActive = activeRole !== null

  // Spring-smoothed pointer parallax & orbital-node proximity via CSS vars (zero React re-renders).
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
    let cursorNx = 0.5
    let cursorNy = 0.5
    let hasCursor = false
    let rafId: number | null = null

    const tick = () => {
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08
      el.style.setProperty('--px', currentX.toFixed(4))
      el.style.setProperty('--py', currentY.toFixed(4))

      ORBITAL_NODES.forEach((node, idx) => {
        let prox = 0
        if (hasCursor) {
          const dx = cursorNx - node.nx
          const dy = cursorNy - node.ny
          const dist = Math.hypot(dx, dy)
          prox = Math.max(0, 1 - dist / 0.28)
        }
        el.style.setProperty(`--node-${idx}-prox`, prox.toFixed(3))
      })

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
      cursorNx = (e.clientX - rect.left) / rect.width
      cursorNy = (e.clientY - rect.top) / rect.height
      hasCursor = true
      targetX = Math.max(-1, Math.min(1, cursorNx * 2 - 1))
      targetY = Math.max(-1, Math.min(1, cursorNy * 2 - 1))
      scheduleTick()
    }

    const handlePointerLeave = () => {
      hasCursor = false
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

  const heroArtSrc = `${import.meta.env.BASE_URL}hero/hero-bg.jpg`

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="cf-hero-canvas pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      {/* Layer 1: Subtle animated blue-and-white gradient base (8-10s breathing) */}
      <div className="cf-hero-gradient-anim absolute inset-0 z-0" />

      {/* Large breathing corner shapes (top-left quarter circle + bottom-left & bottom-right cobalt waves) */}
      <div
        className="cf-corner-tl absolute -left-24 -top-24 z-0 h-64 w-64 rounded-full sm:h-80 sm:w-80 lg:h-[380px] lg:w-[380px]"
        style={{
          background:
            'radial-gradient(circle at 60% 60%, rgba(169,197,255,0.48) 0%, rgba(201,219,255,0.22) 55%, rgba(255,255,255,0) 76%)',
        }}
      />
      <div
        className="cf-blob-breathe-a absolute -bottom-20 -left-20 z-0 h-64 w-64 rounded-full lg:h-80 lg:w-80"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.30) 0%, rgba(96,165,250,0.16) 50%, rgba(96,165,250,0) 74%)',
        }}
      />
      <div
        className="cf-blob-breathe-b absolute -bottom-20 -right-20 z-0 h-64 w-64 rounded-full lg:h-80 lg:w-80"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.30) 0%, rgba(96,165,250,0.16) 50%, rgba(96,165,250,0) 74%)',
        }}
      />

      {/* Ambient light breathing wash */}
      <div
        className="cf-hero-mist absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 46% at 18% 82%, rgba(147,197,253,0.24) 0%, rgba(147,197,253,0) 70%), radial-gradient(ellipse 68% 46% at 82% 82%, rgba(147,197,253,0.24) 0%, rgba(147,197,253,0) 70%)',
        }}
      />

      {/* Layer 2: Split photographic depth layers masked cleanly from hero-bg.jpg for true opposite parallax */}
      <div className="absolute inset-x-0 bottom-0 z-[1] h-[44%] min-[360px]:h-[46%] md:h-[58%] lg:inset-0 lg:h-full">
        {/* Left City Skyline — independent slower parallax + window light pulses */}
        <div className="cf-skyline-parallax cf-mask-skyline absolute inset-0 hidden sm:block">
          <img
            src={heroArtSrc}
            alt=""
            aria-hidden="true"
            width={1373}
            height={704}
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-[50%_78%] md:object-[center_80%] lg:object-[center_82%]"
          />
          {SKYLINE_WINDOWS.map((win, idx) => (
            <span
              key={`sky-${idx}`}
              style={{
                left: win.left,
                top: win.top,
                animationDelay: win.delay,
                animationDuration: win.dur,
              }}
              className="cf-window-glint absolute h-1.5 w-2.5 rounded-[1px] bg-white"
            />
          ))}
        </div>

        {/* Right College Campus — independent opposite parallax + subtle glass window pulses */}
        <div className="cf-campus-parallax cf-mask-campus absolute inset-0 hidden sm:block">
          <img
            src={heroArtSrc}
            alt=""
            aria-hidden="true"
            width={1373}
            height={704}
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-[50%_78%] md:object-[center_80%] lg:object-[center_82%]"
          />
          {CAMPUS_WINDOWS.map((win, idx) => (
            <span
              key={`cam-${idx}`}
              style={{
                right: win.right,
                top: win.top,
                animationDelay: win.delay,
                animationDuration: win.dur,
              }}
              className="cf-window-glint absolute h-1.5 w-3 rounded-[1px] bg-white"
            />
          ))}
        </div>

        {/* Soft horizon mist sitting softly across the seam between buildings & foreground arms */}
        <div
          className="absolute inset-x-0 bottom-[26%] hidden h-[22%] sm:block"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(235,243,255,0.42) 52%, rgba(255,255,255,0) 100%)',
          }}
        />

        {/* Lower Suited Handshake Anchor — stable realistic layer with gentle light sweep */}
        <div className="cf-handshake-anchor cf-mask-handshake absolute inset-0 overflow-hidden">
          <img
            src={heroArtSrc}
            alt=""
            aria-hidden="true"
            width={1373}
            height={704}
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-[50%_78%] md:object-[center_80%] lg:object-[center_82%]"
          />
          {/* Gentle diagonal ambient light sweep across the handshake (transform only) */}
          <div
            className="cf-handshake-sweep absolute inset-y-0 left-0 w-[34%]"
            style={{
              background:
                'linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(219,234,254,0.34) 46%, rgba(255,255,255,0.45) 50%, rgba(219,234,254,0.22) 54%, rgba(255,255,255,0) 100%)',
            }}
          />
        </div>

        {/* Seamless upward blend into bright white upper center on phones & tablets */}
        <div className="absolute inset-x-0 top-0 h-[36%] bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/65 to-transparent lg:hidden" />
      </div>

      {/* Soft cobalt radial halo around the handshake clasp (gentle breathing + hover pulse) */}
      <div
        className={cn(
          'cf-handshake-aura absolute bottom-[6%] left-1/2 z-[2] h-40 w-80 -translate-x-1/2 rounded-full transition-[opacity,transform] duration-300 ease-out sm:h-52 sm:w-[440px] lg:bottom-[9%] lg:h-60 lg:w-[540px]',
          isGlowActive ? 'scale-110 opacity-100' : 'scale-95 opacity-55',
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,68,255,0.28) 0%, rgba(59,130,246,0.14) 44%, rgba(0,68,255,0) 72%)',
        }}
      />

      {/* Layer 3: Live Animated SVG Orbital Connection Lines, Traveling Light & Pulsing Nodes */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 z-[2] hidden h-full w-full md:block"
      >
        <defs>
          <radialGradient id="cf-node-halo">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Upper delicate orbital track sweeping behind branding & linking skyline to campus */}
        <path
          id="cf-upper-orbit"
          d={UPPER_ORBIT_PATH}
          fill="none"
          stroke="#6D98FF"
          strokeOpacity={isGlowActive ? '0.58' : '0.38'}
          strokeWidth="1.4"
          style={{ transition: 'stroke-opacity 320ms ease' }}
        />
        {/* Slow traveling highlight pulse along upper orbit */}
        <path
          d={UPPER_ORBIT_PATH}
          fill="none"
          stroke="#2563EB"
          strokeOpacity={isGlowActive ? '0.78' : '0.52'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="110 920"
          className="cf-orbit-travel-upper"
        />

        {/* Luminous live animated orbital ring echoing across the lower handshake */}
        <path
          id="cf-lower-orbit"
          d={LOWER_HANDSHAKE_ARC}
          fill="none"
          stroke="#93C5FD"
          strokeOpacity={isGlowActive ? '0.68' : '0.40'}
          strokeWidth="1.6"
          style={{ transition: 'stroke-opacity 320ms ease' }}
        />
        <path
          d={LOWER_HANDSHAKE_ARC}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={isGlowActive ? '0.92' : '0.68'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="140 960"
          className="cf-orbit-travel-lower"
        />

        {/* Static pulsing orbital nodes with cursor proximity glow boost */}
        {ORBITAL_NODES.map((node, idx) => (
          <g
            key={idx}
            style={{
              opacity: `calc(0.68 + var(--node-${idx}-prox, 0) * 0.32)`,
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transform: `scale(calc(1 + var(--node-${idx}-prox, 0) * 0.45))`,
            }}
          >
            <circle
              cx={node.cx}
              cy={node.cy}
              r={node.halo}
              fill="url(#cf-node-halo)"
              className="cf-node-pulse"
              style={{ animationDelay: node.delay, animationDuration: node.dur }}
            />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#1D4ED8" />
            <circle cx={node.cx} cy={node.cy} r={node.r * 0.45} fill="#FFFFFF" opacity="0.85" />
          </g>
        ))}

        {/* Moving glowing particles traveling continuously along the orbital paths (14-19s) */}
        <g className="cf-svg-motion-only">
          <circle r="7.5" fill="url(#cf-node-halo)">
            <animateMotion dur="16s" repeatCount="indefinite" path={UPPER_ORBIT_PATH} />
          </circle>
          <circle r="2.8" fill="#1D4ED8">
            <animateMotion dur="16s" repeatCount="indefinite" path={UPPER_ORBIT_PATH} />
          </circle>
          <circle r="7" fill="url(#cf-node-halo)">
            <animateMotion
              dur="14s"
              begin="-5s"
              repeatCount="indefinite"
              path={LOWER_HANDSHAKE_ARC}
            />
          </circle>
          <circle r="2.6" fill="#FFFFFF">
            <animateMotion
              dur="14s"
              begin="-5s"
              repeatCount="indefinite"
              path={LOWER_HANDSHAKE_ARC}
            />
          </circle>
        </g>
      </svg>

      {/* Layer 4: Subtle floating ambient particles with gentle cursor interaction */}
      <div className="absolute inset-0 z-[2]">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.alpha,
              transform: `translate3d(calc(var(--px, 0) * ${p.depth * 9}px), calc(var(--py, 0) * ${p.depth * 7}px), 0)`,
            }}
            className="absolute block will-change-transform"
          >
            <span
              style={{ animationDuration: p.dur, animationDelay: p.delay }}
              className="cf-particle-float block h-full w-full rounded-full bg-[#3B82F6]"
            />
          </span>
        ))}
      </div>

      {/* Soft white radial readability scrim behind Clubfolio logo + prompt + center role cards */}
      <div
        className="absolute inset-x-0 top-[2%] z-[3] mx-auto h-[62%] w-[94%] max-w-[920px] sm:top-[3%] sm:h-[58%]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 72%)',
        }}
      />

      {/* Top-left 5x6 cobalt dot matrix with occasional soft staggered pulsing (hidden < 768px) */}
      <div className="absolute left-6 top-6 z-[4] hidden grid-cols-6 gap-2.5 md:grid lg:left-9 lg:top-8 lg:gap-3">
        {DOT_INDICES.map((idx) => {
          const row = Math.floor(idx / 6)
          const col = idx % 6
          const baseOpacity = Math.max(0.16, 0.56 - (row + col) * 0.04)
          return (
            <span
              key={idx}
              style={{
                opacity: baseOpacity,
                animationDelay: `${((row * 0.55 + col * 0.37) % 4.5).toFixed(2)}s`,
              }}
              className="cf-dot-wave h-1.5 w-1.5 rounded-full bg-[#4B83FF]"
            />
          )
        })}
      </div>

      {/* Scattered 4-point cobalt sparkles with staggered twinkle */}
      <Sparkle
        size={15}
        delay="0s"
        dur="4.1s"
        className="absolute left-[26%] top-[16%] z-[4] hidden text-[#4F7EFF]/70 sm:block"
      />
      <Sparkle
        size={11}
        delay="1.3s"
        dur="3.6s"
        className="absolute left-[9%] top-[34%] z-[4] text-[#6D98FF]/65 sm:left-[7%] sm:top-[48%]"
      />
      <Sparkle
        size={17}
        delay="0.6s"
        dur="4.8s"
        className="absolute right-[9%] top-[11%] z-[4] text-[#3B82F6]/70 sm:right-[11%] sm:top-[13%]"
      />
      <Sparkle
        size={11}
        delay="2.1s"
        dur="3.9s"
        className="absolute right-[7%] top-[44%] z-[4] hidden text-[#8DB0FF]/80 sm:block"
      />
      <Sparkle
        size={14}
        delay="2.7s"
        dur="4.5s"
        className="absolute bottom-[10%] right-[14%] z-[4] text-[#FFFFFF]/80 sm:bottom-[12%] sm:right-[17%]"
      />

      {/* Layer 5: Two secondary tilted frosted-glass icon tiles (>= 1024px only; strictly non-clickable) */}
      <div className="cf-hero-float-layer">
        {/* Bottom-Left: Megaphone + TrendingUp with glass light reflection & breathing icons */}
        <div className="cf-parallax-left absolute bottom-[12%] left-[6%] z-[5] hidden lg:block xl:left-[9%] 2xl:left-[12%]">
          <div className="cf-float-card-left cf-glass-sheen relative flex items-center gap-2.5 overflow-hidden rounded-2xl border border-white/90 bg-white/62 px-4 py-3 shadow-[0_14px_36px_rgba(0,68,255,0.12)] backdrop-blur-md">
            <span className="cf-icon-breathe-a flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Megaphone className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="cf-icon-breathe-b flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <TrendingUp className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Bottom-Right: Users icon tile with glass light reflection & breathing icon */}
        <div className="cf-parallax-right absolute bottom-[13%] right-[6.5%] z-[5] hidden lg:block xl:right-[9.5%] 2xl:right-[12.5%]">
          <div className="cf-float-card-right cf-glass-sheen relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/90 bg-white/62 p-3.5 shadow-[0_14px_36px_rgba(0,68,255,0.12)] backdrop-blur-md">
            <span className="cf-icon-breathe-a flex h-10 w-10 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
