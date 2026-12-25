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
  size = 16,
  delay = '0s',
}: {
  className?: string
  size?: number
  delay?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ animationDelay: delay }}
      className={cn('cf-sparkle-twinkle pointer-events-none select-none', className)}
    >
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z" />
    </svg>
  )
}

export function HeroAtmosphere({ activeRole = null }: HeroAtmosphereProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isGlowActive = activeRole !== null

  // Spring-smoothed pointer parallax updating CSS vars (--px, --py) with zero React re-renders.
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
      className="pointer-events-none absolute inset-0 select-none overflow-hidden bg-gradient-to-b from-[#EEF4FF] via-[#FFFFFF] to-[#E6EEFF]"
    >
      {/* Mode B: Single clean text-free artwork with subtle unified pointer drift (no shearing) */}
      <div className="cf-hero-bg-drift absolute inset-x-0 bottom-0 z-0 h-[42%] min-[360px]:h-[46%] md:h-[58%] lg:inset-0 lg:h-full">
        <img
          src={`${import.meta.env.BASE_URL}hero/hero-bg.jpg`}
          alt=""
          aria-hidden="true"
          width={1373}
          height={704}
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover object-[50%_78%] md:object-[center_80%] lg:object-[center_82%]"
        />
        {/* Seamless upward blend into crisp white upper hero zone on phones & tablets */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/65 to-transparent lg:hidden"
        />
      </div>

      {/* Soft atmospheric breathing mist wash (opacity only) */}
      <div
        aria-hidden="true"
        className="cf-hero-mist absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 15% 88%, rgba(169,197,255,0.28) 0%, rgba(169,197,255,0) 70%), radial-gradient(ellipse 68% 48% at 85% 88%, rgba(169,197,255,0.28) 0%, rgba(169,197,255,0) 70%)',
        }}
      />

      {/* Ambient corner cobalt breathing glow overlays */}
      <div
        aria-hidden="true"
        className="cf-blob-breathe-a absolute -bottom-16 -left-16 z-[1] h-56 w-56 rounded-full lg:h-72 lg:w-72"
        style={{
          background:
            'radial-gradient(circle, rgba(0,68,255,0.20) 0%, rgba(75,131,255,0.08) 48%, rgba(75,131,255,0) 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="cf-blob-breathe-b absolute -bottom-16 -right-16 z-[1] h-56 w-56 rounded-full lg:h-72 lg:w-72"
        style={{
          background:
            'radial-gradient(circle, rgba(0,68,255,0.20) 0%, rgba(75,131,255,0.08) 48%, rgba(75,131,255,0) 72%)',
        }}
      />

      {/* Soft cobalt radial halo right over the handshake clasp seam (pulses gently on role-card hover) */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute bottom-[7%] left-1/2 z-[2] h-40 w-72 -translate-x-1/2 rounded-full transition-[opacity,transform] duration-300 ease-out sm:h-48 sm:w-96 lg:bottom-[10%] lg:h-56 lg:w-[460px]',
          isGlowActive ? 'scale-110 opacity-95' : 'scale-95 opacity-35',
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,68,255,0.26) 0%, rgba(59,130,246,0.12) 45%, rgba(0,68,255,0) 72%)',
        }}
      />

      {/* Soft white radial readability scrim strictly behind center logo + prompt + role cards */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[2%] z-[2] mx-auto h-[62%] w-[94%] max-w-[900px] sm:top-[4%] sm:h-[58%]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 72%)',
        }}
      />

      {/* Top-left 6x6 cobalt dot matrix with gentle wave shimmer (hidden < 768px) */}
      <div className="absolute left-6 top-6 z-[3] hidden grid-cols-6 gap-2.5 md:grid lg:left-9 lg:top-8 lg:gap-3">
        {DOT_INDICES.map((idx) => {
          const row = Math.floor(idx / 6)
          const col = idx % 6
          const baseOpacity = Math.max(0.12, 0.48 - (row + col) * 0.036)
          return (
            <span
              key={idx}
              style={{
                opacity: baseOpacity,
                animationDelay: `${((row + col) * 0.22).toFixed(2)}s`,
              }}
              className="cf-dot-wave h-1.5 w-1.5 rounded-full bg-[#5B89FF]"
            />
          )
        })}
      </div>

      {/* Scattered 4-point cobalt sparkles with staggered twinkle */}
      <Sparkle
        size={14}
        delay="0s"
        className="absolute left-[14%] top-[18%] z-[3] hidden text-[#5B89FF]/65 sm:block"
      />
      <Sparkle
        size={11}
        delay="1.1s"
        className="absolute left-[8%] top-[34%] z-[3] text-[#6D98FF]/60 sm:left-[7%] sm:top-[48%]"
      />
      <Sparkle
        size={16}
        delay="0.6s"
        className="absolute right-[10%] top-[11%] z-[3] text-[#4F7EFF]/60 sm:right-[13%] sm:top-[15%]"
      />
      <Sparkle
        size={11}
        delay="1.8s"
        className="absolute right-[7%] top-[42%] z-[3] hidden text-[#8DB0FF]/75 sm:block"
      />
      <Sparkle
        size={13}
        delay="2.4s"
        className="absolute bottom-[13%] right-[12%] z-[3] text-[#4F7EFF]/55 sm:bottom-[15%] sm:right-[18%]"
      />

      {/* Two secondary ambient tilted icon cards (>= 1024px only; strictly non-clickable) */}
      <div className="cf-hero-float-layer">
        {/* Bottom-Left: Megaphone + TrendingUp icon tile */}
        <div className="cf-parallax-left absolute bottom-[10%] left-[4%] z-[5] hidden lg:block xl:left-[7.5%] 2xl:left-[11%]">
          <div className="cf-float-card-left flex items-center gap-2 rounded-2xl border border-white/85 bg-white/65 px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,68,255,0.09)] backdrop-blur-md">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Bottom-Right: Users icon tile */}
        <div className="cf-parallax-right absolute bottom-[11%] right-[4.5%] z-[5] hidden lg:block xl:right-[8%] 2xl:right-[11.5%]">
          <div className="cf-float-card-right flex items-center justify-center rounded-2xl border border-white/85 bg-white/65 p-3 shadow-[0_12px_36px_rgba(0,68,255,0.09)] backdrop-blur-md">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Users className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
