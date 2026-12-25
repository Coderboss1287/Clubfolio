import { Briefcase, Megaphone, TrendingUp, Users } from 'lucide-react'
import { cn } from '../lib/cn'

const DOT_INDICES = Array.from({ length: 36 }, (_, idx) => idx)

function Sparkle({
  className,
  size = 16,
}: {
  className?: string
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
    >
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z" />
    </svg>
  )
}

export function HeroAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden bg-gradient-to-b from-[#EEF4FF] via-[#FFFFFF] to-[#E6EEFF]"
    >
      {/* Layer 1: Single clean text-free hero artwork (skyline + campus + suited handshake + arc + corner blobs) */}
      <div className="absolute inset-x-0 bottom-0 z-0 h-[44%] min-[360px]:h-[46%] md:h-[58%] lg:inset-0 lg:h-full">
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
        {/* Seamless upward blend into pure white upper hero zone on phones & tablets */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/65 to-transparent lg:hidden"
        />
      </div>

      {/* Soft white radial readability scrim behind center logo + heading + buttons */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[4%] z-[1] mx-auto h-[58%] w-[92%] max-w-[820px] sm:top-[6%] sm:h-[56%]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0) 70%)',
        }}
      />

      {/* Layer 2: Subtle top-left 6x6 cobalt dot grid (hidden < 768px) */}
      <div className="absolute left-6 top-6 z-[2] hidden grid-cols-6 gap-2.5 md:grid lg:left-9 lg:top-8 lg:gap-3">
        {DOT_INDICES.map((idx) => {
          const row = Math.floor(idx / 6)
          const col = idx % 6
          const fade = Math.max(0.08, 0.42 - (row + col) * 0.036)
          return (
            <span
              key={idx}
              style={{ opacity: fade }}
              className="h-1.5 w-1.5 rounded-full bg-[#5B89FF]"
            />
          )
        })}
      </div>

      {/* Scattered small 4-point cobalt sparkles */}
      <Sparkle
        size={14}
        className="absolute left-[14%] top-[18%] z-[2] hidden text-[#5B89FF]/60 sm:block"
      />
      <Sparkle
        size={11}
        className="absolute left-[9%] top-[34%] z-[2] text-[#6D98FF]/55 sm:left-[7%] sm:top-[46%]"
      />
      <Sparkle
        size={16}
        className="absolute right-[10%] top-[12%] z-[2] text-[#4F7EFF]/55 sm:right-[13%] sm:top-[16%]"
      />
      <Sparkle
        size={11}
        className="absolute right-[7%] top-[42%] z-[2] hidden text-[#8DB0FF]/70 sm:block"
      />
      <Sparkle
        size={13}
        className="absolute bottom-[13%] right-[12%] z-[2] text-[#4F7EFF]/50 sm:bottom-[15%] sm:right-[18%]"
      />

      {/* Layer 3: Four tilted frosted-glass floating cards (strictly non-clickable) */}
      <div className="cf-hero-float-layer">
        {/* Top-Left: Brands (tablet + desktop >= 768px) */}
        <div className="absolute left-[2.5%] top-[8%] z-[2] hidden -rotate-6 md:block lg:left-[3.5%] lg:top-[11%] xl:left-[7%] 2xl:left-[10.5%]">
          <div className="cf-float-card-a flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/60 px-3 py-2.5 shadow-[0_12px_36px_rgba(0,68,255,0.08)] backdrop-blur-md lg:gap-3 lg:px-4 lg:py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] lg:h-9 lg:w-9">
              <Briefcase className="h-4 w-4 lg:h-[18px] lg:w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-sf-display text-xs font-bold leading-tight text-[#0A0E17] lg:text-sm">
                Brands
              </p>
              <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-slate-500 lg:text-[11px]">
                Partner • Sponsor • Grow
              </p>
            </div>
          </div>
        </div>

        {/* Top-Right: College Clubs (tablet + desktop >= 768px) */}
        <div className="absolute right-[2.5%] top-[9%] z-[2] hidden rotate-6 md:block lg:right-[3.5%] lg:top-[12%] xl:right-[7%] 2xl:right-[10.5%]">
          <div className="cf-float-card-b flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/60 px-3 py-2.5 shadow-[0_12px_36px_rgba(0,68,255,0.08)] backdrop-blur-md lg:gap-3 lg:px-4 lg:py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF] lg:h-9 lg:w-9">
              <Users className="h-4 w-4 lg:h-[18px] lg:w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-sf-display text-xs font-bold leading-tight text-[#0A0E17] lg:text-sm">
                College Clubs
              </p>
              <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-slate-500 lg:text-[11px]">
                Collaborate • Showcase • Grow
              </p>
            </div>
          </div>
        </div>

        {/* Bottom-Left: Icon-only tile (desktop >= 1024px) */}
        <div className="absolute bottom-[9%] left-[3.5%] z-[2] hidden -rotate-6 lg:block xl:left-[7%] 2xl:left-[10.5%]">
          <div className="cf-float-card-b flex items-center gap-2 rounded-2xl border border-white/80 bg-white/60 px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,68,255,0.08)] backdrop-blur-md">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Bottom-Right: Icon-only tile (desktop >= 1024px) */}
        <div className="absolute bottom-[10%] right-[4%] z-[2] hidden rotate-6 lg:block xl:right-[7.5%] 2xl:right-[11%]">
          <div className="cf-float-card-a flex items-center justify-center rounded-2xl border border-white/80 bg-white/60 p-3 shadow-[0_12px_36px_rgba(0,68,255,0.08)] backdrop-blur-md">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0044FF]/10 text-[#0044FF]">
              <Users className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
