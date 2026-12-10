import type { ReactNode } from 'react'

/**
 * High-contrast white pill/badge wrapper with crisp inline SVG logos
 * for Partner Brands and Partner Colleges inside expanded showcase panels.
 */
function WhiteLogoBadge({
  children,
  label,
}: {
  children: ReactNode
  label: string
}) {
  return (
    <div
      className="inline-flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 text-[#14213D] shadow-[0_6px_20px_rgba(16,20,38,0.18)] ring-1 ring-black/5"
      aria-label={label}
    >
      {children}
    </div>
  )
}

export function BrandOfficialLogo({ id }: { id: string }): ReactNode {
  switch (id) {
    case 'red-bull':
      return (
        <WhiteLogoBadge label="Red Bull official logo">
          <svg
            viewBox="0 0 64 36"
            className="h-7 w-auto shrink-0"
            aria-hidden="true"
          >
            {/* Golden Sun Disc */}
            <circle cx="32" cy="18" r="10.5" fill="#FFCC00" />
            {/* Left Charging Bull */}
            <path
              d="M9 21.5c2.8-2.4 6.2-3.4 9.5-3.2 2.4.2 4.5 1.3 6.2 2.9 1 .9 2.2 1.2 3.3.7-.9-1.8-.3-3.6 1.4-4.7-2.6-.9-4.7-2.5-6.6-4.1-2-1.7-4.8-2-7.5-.7-2.4 1.1-4.8 3.2-6.3 5.5-.9 1.3-.8 2.9 0 3.7z"
              fill="#DB0A40"
            />
            <path
              d="M27.8 18.2c1.2-.8 2.7-.9 3.7-.3-.5 1.1-1.7 1.9-3.1 2l-.6-1.7z"
              fill="#DB0A40"
            />
            {/* Right Charging Bull */}
            <path
              d="M55 21.5c-2.8-2.4-6.2-3.4-9.5-3.2-2.4.2-4.5 1.3-6.2 2.9-1 .9-2.2 1.2-3.3.7.9-1.8.3-3.6-1.4-4.7 2.6-.9 4.7-2.5 6.6-4.1 2-1.7 4.8-2 7.5-.7 2.4 1.1 4.8 3.2 6.3 5.5.9 1.3.8 2.9 0 3.7z"
              fill="#DB0A40"
            />
            <path
              d="M36.2 18.2c-1.2-.8-2.7-.9-3.7-.3.5 1.1 1.7 1.9 3.1 2l.6-1.7z"
              fill="#DB0A40"
            />
          </svg>
          <span className="font-sans text-sm font-extrabold tracking-tight text-[#DB0A40]">
            Red Bull
          </span>
        </WhiteLogoBadge>
      )

    case 'notion':
      return (
        <WhiteLogoBadge label="Notion official logo">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M7.5 6.8L22.6 5.6c1.2-.1 1.9.1 2.7.7l4.6 3.2c.6.4.8.9.8 1.6v17.8c0 1.2-.5 1.8-1.7 1.9L10.3 32c-1.1.1-1.7-.2-2.3-.9L4.7 26.8c-.6-.7-.8-1.3-.8-2.2V8.8c0-1.1.6-1.8 1.6-2h2z"
              fill="#FFFFFF"
              stroke="#191919"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M9.6 11.2v15.4M14 11.1l8.2 12.6V10.7"
              stroke="#191919"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M7.6 11.2h4.2M20.2 10.6h4M7.8 26.6h3.9"
              stroke="#191919"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-sans text-sm font-bold tracking-tight text-[#191919]">
            Notion
          </span>
        </WhiteLogoBadge>
      )

    case 'spotify':
      return (
        <WhiteLogoBadge label="Spotify official logo">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="16" fill="#1DB954" />
            <path
              d="M10.4 14.2c5.3-1.6 11.9-1.3 16.5.9"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M11.6 18.8c4.4-1.3 9.9-1 13.7.8"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M12.8 23.1c3.5-1 7.8-.7 10.9.7"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="font-sans text-sm font-bold tracking-tight text-[#14213D]">
            Spotify
          </span>
        </WhiteLogoBadge>
      )

    case 'monster-energy':
      return (
        <WhiteLogoBadge label="Monster Energy official logo">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="8" fill="#111111" />
            {/* Iconic Triple Claw Mark */}
            <path
              d="M9.5 8.5l2.5 2.5-1.4 16.5 1.8 1.5-2.6-20.5zM16.8 7.5l2.2 2.4-1 18.2 1.6 1.4-2.8-22zM23.5 9l2.4 2.2-1.4 15.8 1.7 1.3-2.7-19.3z"
              fill="#7AC74F"
            />
            <path
              d="M10.8 10.5l1.2 17M17.9 9.5l.6 19M24.6 11l-.2 16"
              stroke="#95E848"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-sans text-sm font-extrabold tracking-tight text-[#111111]">
            Monster Energy
          </span>
        </WhiteLogoBadge>
      )

    case 'github':
      return (
        <WhiteLogoBadge label="GitHub official logo">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M18 3C9.71 3 3 9.72 3 18c0 6.63 4.29 12.24 10.25 14.23.75.14 1.03-.32 1.03-.72 0-.36-.02-1.55-.02-2.81-3.77.69-4.74-.92-5.04-1.76-.17-.43-.9-1.76-1.54-2.12-.52-.28-1.27-.98-.02-1 1.18-.02 2.02 1.09 2.3 1.54 1.35 2.27 3.51 1.63 4.37 1.24.13-.97.52-1.63.95-2.01-3.34-.38-6.84-1.67-6.84-7.42 0-1.64.59-2.99 1.54-4.04-.15-.38-.67-1.92.15-3.99 0 0 1.26-.4 4.13 1.54 1.2-.33 2.48-.5 3.75-.5 1.27 0 2.55.17 3.75.5 2.87-1.95 4.13-1.54 4.13-1.54.82 2.07.3 3.61.15 3.99.96 1.05 1.54 2.39 1.54 4.04 0 5.77-3.51 7.04-6.86 7.41.54.46 1.01 1.36 1.01 2.75 0 1.99-.02 3.59-.02 4.09 0 .4.28.87 1.03.72C28.71 30.24 33 24.62 33 18c0-8.28-6.72-15-15-15z"
              fill="#181717"
            />
          </svg>
          <span className="font-sans text-sm font-bold tracking-tight text-[#181717]">
            GitHub
          </span>
        </WhiteLogoBadge>
      )

    case 'boat':
      return (
        <WhiteLogoBadge label="boAt official logo">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            {/* boAt Sail / A Emblem */}
            <path d="M18 4L6.5 29h6.8L18 17.5 22.7 29h6.8L18 4z" fill="#E21A22" />
            <path d="M18 14.5l-3.8 8.2h7.6L18 14.5z" fill="#14213D" />
          </svg>
          <span className="font-sans text-sm font-extrabold tracking-tight text-[#14213D]">
            bo<span className="text-[#E21A22]">A</span>t
          </span>
        </WhiteLogoBadge>
      )

    default:
      return null
  }
}

export function CollegeCrestLogo({ id }: { id: string }): ReactNode {
  switch (id) {
    case 'sies-gst':
      return (
        <WhiteLogoBadge label="SIES GST crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#B91C1C"
            />
            <path
              d="M9 8h18v10.8c0 5.4-3.7 8.7-9 10.4-5.3-1.7-9-5-9-10.4V8z"
              fill="#FFFFFF"
              fillOpacity="0.16"
            />
            {/* Engineering Gear + Spark */}
            <circle cx="18" cy="17" r="4.5" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
            <path
              d="M18 10v2.5M18 21.5V24M11 17h2.5M22.5 17H25"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#991B1B]">
              SIES GST
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Nerul Crest
            </span>
          </div>
        </WhiteLogoBadge>
      )

    case 'dy-patil':
      return (
        <WhiteLogoBadge label="DY Patil University crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#2B2D42"
            />
            {/* Pillars & Flame of Learning */}
            <path
              d="M18 8.5c1.8 2 2.4 3.5 1.4 5-.4.6-1 .9-1.4.9s-1-.3-1.4-.9c-1-1.5-.4-3 1.4-5z"
              fill="#FFA600"
            />
            <path
              d="M12 16.5h12M13.5 16.5v8M18 16.5v8M22.5 16.5v8M11 25h14"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#2B2D42]">
              DY PATIL
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Navi Mumbai
            </span>
          </div>
        </WhiteLogoBadge>
      )

    case 'pillai-college':
      return (
        <WhiteLogoBadge label="Pillai College crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#2D8A3E"
            />
            {/* Open Book & Rising Star */}
            <path
              d="M11 19.5c2.4-1.2 4.8-1.2 7 0 2.2-1.2 4.6-1.2 7 0v5.5c-2.4-1.1-4.8-1.1-7 0-2.2-1.1-4.6-1.1-7 0v-5.5z"
              fill="#FFFFFF"
            />
            <path
              d="M18 9l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4L18 9z"
              fill="#FDE047"
            />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#1E6B2E]">
              PILLAI
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Panvel Campus
            </span>
          </div>
        </WhiteLogoBadge>
      )

    case 'bharati-vidyapeeth':
      return (
        <WhiteLogoBadge label="Bharati Vidyapeeth crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#EA580C"
            />
            {/* Sunburst & Lotus Crest */}
            <circle cx="18" cy="14" r="3.2" fill="#FFFFFF" />
            <path
              d="M18 8.5v1.6M13.5 10.5l1.1 1.1M22.5 10.5l-1.1 1.1M11.5 19.5c2.2 0 4.5 1.4 6.5 4.2 2-2.8 4.3-4.2 6.5-4.2-1.4 3.4-3.7 5.6-6.5 6.3-2.8-.7-5.1-2.9-6.5-6.3z"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="#FFFFFF"
              fillOpacity="0.25"
            />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#C2410C]">
              BVCOENM
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Kharghar Crest
            </span>
          </div>
        </WhiteLogoBadge>
      )

    case 'vjti-mumbai':
      return (
        <WhiteLogoBadge label="VJTI Mumbai crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#023E8A"
            />
            {/* Heritage Clocktower Arch & Cog */}
            <path
              d="M12.5 25V15.5a5.5 5.5 0 0111 0V25"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              fill="none"
            />
            <circle cx="18" cy="15.5" r="2.6" fill="#00B4D8" />
            <path d="M10.5 25h15" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#023E8A]">
              VJTI
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Matunga · Est. 1887
            </span>
          </div>
        </WhiteLogoBadge>
      )

    case 'nmims-mumbai':
      return (
        <WhiteLogoBadge label="NMIMS Mumbai crest">
          <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
            <path
              d="M6 5h24v14c0 7.2-5.1 11.4-12 13.5C11.1 30.4 6 26.2 6 19V5z"
              fill="#7B2CBF"
            />
            {/* Crown & Diamond Innovation Emblem */}
            <path
              d="M11 22l1.8-7.5 5.2 3.8 5.2-3.8L25 22H11z"
              fill="#FFFFFF"
            />
            <circle cx="18" cy="11.5" r="1.7" fill="#FDE047" />
            <path d="M11 24.5h14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="leading-tight">
            <span className="block font-sans text-xs font-extrabold tracking-tight text-[#6D28D9]">
              NMIMS
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#4A4E62]">
              Vile Parle Crest
            </span>
          </div>
        </WhiteLogoBadge>
      )

    default:
      return null
  }
}
