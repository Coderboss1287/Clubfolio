export type ShowcaseLogoId =
  | 'red-bull'
  | 'notion'
  | 'spotify'
  | 'monster-energy'
  | 'github'
  | 'boat'
  | 'sies-gst'
  | 'dy-patil'
  | 'pillai-college'
  | 'bharati-vidyapeeth'
  | 'vjti-mumbai'
  | 'nmims-mumbai'

function RedBullLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 44 26" className="h-5 w-auto shrink-0" aria-hidden="true">
        {/* Golden sun disc */}
        <circle cx="22" cy="13" r="8" fill="#FFCC00" />
        {/* Left charging bull silhouette */}
        <path
          d="M5 17c3-4 6.5-5.5 11-5.5 1.8 0 3.4.5 4.6 1.5l-1.3 2.4c-1.5-.7-3-.8-4.5-.2l-2.3 3.3H9.8l1.2-2.2c-1.8.2-3.4.9-4.7 1.8L5 17zm1.2-5.3c1.6-.9 3.2-1 4.6-.4-.8-1.4-2.1-2-3.9-1.7.7.6 1 1.2-.7 2.1z"
          fill="#DB0A40"
        />
        {/* Right charging bull silhouette */}
        <path
          d="M39 17c-3-4-6.5-5.5-11-5.5-1.8 0-3.4.5-4.6 1.5l1.3 2.4c1.5-.7 3-.8 4.5-.2l2.3 3.3h2.7l-1.2-2.2c1.8.2 3.4.9 4.7 1.8L39 17zm-1.2-5.3c-1.6-.9-3.2-1-4.6-.4.8-1.4 2.1-2 3.9-1.7-.7.6-1 1.2.7 2.1z"
          fill="#DB0A40"
        />
      </svg>
      <span className="font-sans text-xs font-extrabold tracking-tight text-[#DB0A40]">
        Red Bull
      </span>
    </span>
  )
}

function NotionLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
        <path
          d="M5.2 4.3L18.4 3.3c1.1-.1 1.4 0 2.1.5l3.3 2.4c.5.4.7.5.7 1.1v16.1c0 1-.4 1.6-1.6 1.7l-15 .9c-1 .1-1.5-.1-2-.8L3.4 21.8c-.6-.8-.8-1.4-.8-2.2V6c0-1 .4-1.6 1.6-1.7h1z"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9.6 10.6v9.8m0-9.8l7.3 9.4V10.1"
          stroke="#111111"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span className="font-sans text-xs font-bold tracking-tight text-[#111111]">
        Notion
      </span>
    </span>
  )
}

function SpotifyLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="13" fill="#1DB954" />
        <path
          d="M8.2 11.2c4.2-1.2 8.7-.9 12.1.9M9 14.7c3.5-1 7.2-.7 10 .8M9.8 18c2.8-.7 5.8-.5 8.1.7"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-sans text-xs font-extrabold tracking-tight text-[#111111]">
        Spotify
      </span>
    </span>
  )
}

function MonsterLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="6" fill="#111111" />
        {/* Triple claw slash M */}
        <path
          d="M7.5 7.5c.9 2.8.8 8.3.4 13M14 6.5c.8 3.3.9 9.5.3 15M20.5 7.8c.7 2.8.6 8 .2 12.5"
          stroke="#82C91E"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M6.2 7.5L9 8.2M12.7 6.5L15.4 7.1M19.2 7.8L21.8 8.4"
          stroke="#82C91E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-sans text-[11px] font-black uppercase tracking-wider text-[#111111]">
        Monster
      </span>
    </span>
  )
}

function GitHubLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
        <path
          fill="#181717"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.6 3 8.6 7.2 10 .5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.6 1.1 1.6 1.1 1 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.4.1 2.7.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5 4.2-1.4 7.2-5.4 7.2-10C22.5 6.2 17.8 1.5 12 1.5z"
        />
      </svg>
      <span className="font-sans text-xs font-bold tracking-tight text-[#181717]">
        GitHub
      </span>
    </span>
  )
}

function BoatLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
        <path
          d="M14 3L25 22.5H3L14 3z"
          fill="#E31837"
        />
        <path d="M14 11.5L18.5 19.5H9.5L14 11.5z" fill="#FFFFFF" />
      </svg>
      <span className="font-sans text-xs font-black tracking-tight text-[#111111]">
        bo<span className="text-[#E31837]">A</span>t
      </span>
    </span>
  )
}

function CollegeCrest({
  monogram,
  primary,
  accent,
  label,
  motif,
}: {
  monogram: string
  primary: string
  accent: string
  label: string
  motif: 'gear' | 'torch' | 'pillars' | 'lotus' | 'cog' | 'crown'
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 34" className="h-6 w-6 shrink-0" aria-hidden="true">
        {/* Classic Academic Shield */}
        <path
          d="M4 3.5h24v13.5c0 7.2-5.2 12-12 14.5C9.2 29 4 24.2 4 17V3.5z"
          fill={primary}
          stroke={accent}
          strokeWidth="1.6"
        />
        {/* Inner top chevron / bar */}
        <path d="M4 10.5h24" stroke={accent} strokeWidth="1.1" strokeOpacity="0.65" />
        {/* Motif icon at top center */}
        {motif === 'gear' && (
          <circle cx="16" cy="7" r="2.2" fill={accent} />
        )}
        {motif === 'torch' && (
          <path d="M16 4.6l1.7 2.6-1.7 1.7-1.7-1.7L16 4.6z" fill={accent} />
        )}
        {motif === 'pillars' && (
          <path d="M11.5 5.2v3.6M16 5.2v3.6M20.5 5.2v3.6" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
        )}
        {motif === 'lotus' && (
          <path d="M12.5 8.5c1-2.5 2.5-3.2 3.5-3.2s2.5.7 3.5 3.2c-1.2-.5-2.3-.5-3.5 0-1.2-.5-2.3-.5-3.5 0z" fill={accent} />
        )}
        {motif === 'cog' && (
          <circle cx="16" cy="7" r="2.1" stroke={accent} strokeWidth="1.5" fill="none" />
        )}
        {motif === 'crown' && (
          <path d="M12 8.5l1.3-2.6 2.7 1.6 2.7-1.6 1.3 2.6H12z" fill={accent} />
        )}
        <text
          x="16"
          y="21.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize={monogram.length > 3 ? '6.6' : '7.5'}
          fontWeight="800"
          letterSpacing="0.03em"
        >
          {monogram}
        </text>
      </svg>
      <span className="font-sans text-[11px] font-bold tracking-tight text-[#111111]">
        {label}
      </span>
    </span>
  )
}

export function ShowcaseLogoBadge({ logoId }: { logoId: ShowcaseLogoId }) {
  return (
    <span className="inline-flex h-9 items-center rounded-xl bg-white px-3 shadow-[0_2px_10px_rgba(0,0,0,0.14)] ring-1 ring-black/10">
      {logoId === 'red-bull' && <RedBullLogo />}
      {logoId === 'notion' && <NotionLogo />}
      {logoId === 'spotify' && <SpotifyLogo />}
      {logoId === 'monster-energy' && <MonsterLogo />}
      {logoId === 'github' && <GitHubLogo />}
      {logoId === 'boat' && <BoatLogo />}
      {logoId === 'sies-gst' && (
        <CollegeCrest
          monogram="SIES"
          primary="#B81414"
          accent="#FFD166"
          label="SIES GST"
          motif="gear"
        />
      )}
      {logoId === 'dy-patil' && (
        <CollegeCrest
          monogram="DYP"
          primary="#2B2D42"
          accent="#FFD166"
          label="DY Patil Univ."
          motif="torch"
        />
      )}
      {logoId === 'pillai-college' && (
        <CollegeCrest
          monogram="MES"
          primary="#2D8A3E"
          accent="#FFE066"
          label="Pillai College"
          motif="pillars"
        />
      )}
      {logoId === 'bharati-vidyapeeth' && (
        <CollegeCrest
          monogram="BVP"
          primary="#E05304"
          accent="#FFF3BF"
          label="Bharati Vidyapeeth"
          motif="lotus"
        />
      )}
      {logoId === 'vjti-mumbai' && (
        <CollegeCrest
          monogram="VJTI"
          primary="#023E8A"
          accent="#90E0EF"
          label="VJTI Mumbai"
          motif="cog"
        />
      )}
      {logoId === 'nmims-mumbai' && (
        <CollegeCrest
          monogram="NMIMS"
          primary="#7B2CBF"
          accent="#FFD6E0"
          label="NMIMS Mumbai"
          motif="crown"
        />
      )}
    </span>
  )
}
