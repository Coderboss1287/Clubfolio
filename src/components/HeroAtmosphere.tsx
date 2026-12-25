import { Megaphone, TrendingUp, Users } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { cn } from '../lib/cn'

export interface HeroAtmosphereProps {
  activeRole?: AudienceSide | null
}

const DOT_INDICES = Array.from({ length: 36 }, (_, idx) => idx)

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

export function HeroAtmosphere({ activeRole = null }: HeroAtmosphereProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isGlowActive = activeRole !== null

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

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden bg-[#FFFFFF]"
    >
      {/* Full-color hero artwork rendered straight (mix-blend-normal opacity-100) — zero tint/wash */}
      <div className="cf-hero-bg-drift absolute inset-x-0 bottom-0 z-0 h-[46%] min-[360px]:h-[48%] md:h-[60%] lg:inset-0 lg:h-full">
        <img
          src={`${import.meta.env.BASE_URL}hero/hero-bg.jpg`}
          alt=""
          aria-hidden="true"
          width={1672}
          height={941}
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover object-[50%_78%] opacity-100 mix-blend-normal md:object-[center_80%] lg:object-[center_78%]"
        />
        {/* Seamless upward fade strictly on phones & tablets so upper white area stays crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[32%] bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/65 to-transparent lg:hidden"
        />
      </div>

      {/* Tight soft white readability scrim behind ONLY logo + question + centered role cards */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 46% 34% at 50% 31%, rgba(255,255,255,0.86) 0%, rgba(255,255,255,0) 100%)',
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
      <div className="absolute left-6 top-6 z-[5] hidden grid-cols-6 gap-2.5 md:grid lg:left-9 lg:top-8 lg:gap-3">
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

      {/* Two secondary tilted frosted-glass icon tiles (>= 1024px only; strictly non-clickable) */}
      <div className="cf-hero-float-layer">
        {/* Bottom-Left: Megaphone + TrendingUp */}
        <div className="cf-parallax-left absolute bottom-[12%] left-[6%] z-[5] hidden lg:block xl:left-[9%] 2xl:left-[12%]">
          <div className="cf-float-card-left cf-glass-sheen relative flex items-center gap-2.5 overflow-hidden rounded-2xl border border-white/95 bg-white/74 px-4 py-3 shadow-[0_14px_36px_rgba(0,68,255,0.12)] backdrop-blur-md">
            <span className="cf-icon-breathe-a flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Megaphone className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="cf-icon-breathe-b flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <TrendingUp className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Bottom-Right: Users */}
        <div className="cf-parallax-right absolute bottom-[13%] right-[6.5%] z-[5] hidden lg:block xl:right-[9.5%] 2xl:right-[12.5%]">
          <div className="cf-float-card-right cf-glass-sheen relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/95 bg-white/74 p-3.5 shadow-[0_14px_36px_rgba(0,68,255,0.12)] backdrop-blur-md">
            <span className="cf-icon-breathe-a flex h-10 w-10 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
