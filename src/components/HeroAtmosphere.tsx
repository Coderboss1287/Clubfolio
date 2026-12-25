import { Briefcase, Megaphone, TrendingUp, Users } from 'lucide-react'
import { cn } from '../lib/cn'

/**
 * Optional drop-in photorealistic hero layers under public/hero/.
 * Currently none exist in public/hero/, so these remain null to avoid 404
 * requests and fake SVG illustrations; the live two-PNG split halftone
 * handshake stays active in HalftoneHandsHero.
 *
 * When real artwork is placed in public/hero/, set the matching path:
 * - skylineLeft: '/hero/skyline-left.webp' (or .png)
 * - campusRight: '/hero/campus-right.webp' (or .png)
 */
const OPTIONAL_HERO_LAYERS: {
  skylineLeft: string | null
  campusRight: string | null
} = {
  skylineLeft: null,
  campusRight: null,
}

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
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      {/* Layer 1: Atmospheric radial/mesh white-to-periwinkle backdrop */}
      <div className="cf-hero-backdrop absolute inset-0 z-0" />

      {/* Layer 2: Smooth rounded cobalt corner waves meeting the top edge of CapabilityTicker */}
      <svg
        viewBox="0 0 360 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 z-0 h-[34%] w-[46%] max-w-[460px] sm:h-[38%] sm:w-[34%]"
      >
        <defs>
          <linearGradient id="cf-corner-left" x1="0%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="#0044FF" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#4B83FF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#A9C5FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 220 L0 36 C78 38 148 76 196 132 C226 168 258 202 316 220 Z"
          fill="url(#cf-corner-left)"
        />
      </svg>

      <svg
        viewBox="0 0 360 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 right-0 z-0 h-[34%] w-[46%] max-w-[460px] sm:h-[38%] sm:w-[34%]"
      >
        <defs>
          <linearGradient id="cf-corner-right" x1="100%" y1="100%" x2="20%" y2="0%">
            <stop offset="0%" stopColor="#0044FF" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#4B83FF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#A9C5FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M360 220 L360 36 C282 38 212 76 164 132 C134 168 102 202 44 220 Z"
          fill="url(#cf-corner-right)"
        />
      </svg>

      {/* Layer 3: Subtle top-left 6x6 blue dot grid (hidden on phones < 640px) */}
      <div className="absolute left-6 top-6 z-0 hidden grid-cols-6 gap-2.5 sm:grid lg:left-9 lg:top-8 lg:gap-3">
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

      {/* Scattered 4-point sparkles */}
      <Sparkle
        size={14}
        className="absolute left-[14%] top-[18%] z-0 hidden text-[#5B89FF]/60 sm:block"
      />
      <Sparkle
        size={11}
        className="absolute left-[9%] top-[36%] z-0 text-[#6D98FF]/55 sm:left-[7%] sm:top-[48%]"
      />
      <Sparkle
        size={16}
        className="absolute right-[10%] top-[12%] z-0 text-[#4F7EFF]/55 sm:right-[13%] sm:top-[17%]"
      />
      <Sparkle
        size={11}
        className="absolute right-[7%] top-[44%] z-0 hidden text-[#8DB0FF]/70 sm:block"
      />
      <Sparkle
        size={13}
        className="absolute bottom-[13%] right-[12%] z-0 text-[#4F7EFF]/50 sm:bottom-[15%] sm:right-[18%]"
      />

      {/* Layer 4: Sweeping translucent orbital arc with glowing nodes (hidden < 768px) */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 z-[1] hidden h-full w-full md:block"
      >
        <path
          d="M 118 -40 C 310 190, 990 120, 1345 470 C 1455 580, 1320 790, 890 830"
          fill="none"
          stroke="#6D98FF"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M 1350 85 C 1020 330, 390 480, 45 775"
          fill="none"
          stroke="#8DB0FF"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />

        {/* Glowing nodes along the orbital curves */}
        <g>
          <circle cx="428" cy="112" r="8" fill="#4B83FF" opacity="0.16" />
          <circle cx="428" cy="112" r="3.2" fill="#2563EB" opacity="0.72" />
        </g>
        <g>
          <circle cx="1116" cy="285" r="9" fill="#4B83FF" opacity="0.16" />
          <circle cx="1116" cy="285" r="3.5" fill="#2563EB" opacity="0.78" />
        </g>
        <g>
          <circle cx="1032" cy="596" r="8" fill="#4B83FF" opacity="0.16" />
          <circle cx="1032" cy="596" r="3" fill="#3B82F6" opacity="0.7" />
        </g>
        <g>
          <circle cx="318" cy="592" r="7.5" fill="#4B83FF" opacity="0.15" />
          <circle cx="318" cy="592" r="2.8" fill="#3B82F6" opacity="0.65" />
        </g>
      </svg>

      {/* Layer 5: Optional monochromatic blue skyline & campus building slots (ready for public/hero/*) */}
      {OPTIONAL_HERO_LAYERS.skylineLeft && (
        <img
          src={OPTIONAL_HERO_LAYERS.skylineLeft}
          alt=""
          decoding="async"
          draggable={false}
          className="absolute bottom-0 left-0 z-[1] h-[44%] w-auto max-w-[42%] object-contain object-left-bottom opacity-30 mix-blend-multiply"
        />
      )}
      {OPTIONAL_HERO_LAYERS.campusRight && (
        <img
          src={OPTIONAL_HERO_LAYERS.campusRight}
          alt=""
          decoding="async"
          draggable={false}
          className="absolute bottom-0 right-0 z-[1] h-[44%] w-auto max-w-[42%] object-contain object-right-bottom opacity-30 mix-blend-multiply"
        />
      )}

      {/* Layer 6: Four tilted frosted-glass floating cards (strictly non-clickable) */}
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
