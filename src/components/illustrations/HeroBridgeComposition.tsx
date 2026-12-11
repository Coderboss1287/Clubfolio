/**
 * Purely abstract editorial illustration for the Club Portal hero.
 * Clearly labeled "Illustration" so it never implies live data or confirmed brands.
 */
export function HeroBridgeComposition() {
  return (
    <figure
      className="relative rounded-[12px] border border-[rgba(16,20,38,0.12)] bg-[#ECE8DF] p-5 sm:p-6"
      style={{ boxShadow: 'var(--cf-shadow)' }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(16,20,38,0.1)] pb-3">
        <span className="cf-mono-label text-[#4A4E62]">Illustration</span>
        <span className="cf-mono-label text-[#4A4E62]">
          Campus / Brand Seam
        </span>
      </div>

      <div className="mt-5 flex flex-col">
        {/* Abstract event ticket card */}
        <div className="rounded-[10px] border border-[rgba(16,20,38,0.14)] bg-[#F6F4EF] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="cf-mono-label text-[#4A4E62]">Event Brief</span>
            <span
              className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#E8553D]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-sf-display text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#101426]">
            Annual Campus Summit
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4A4E62]">
            Student organisers prepare an event calendar, audience profile, and
            collaboration formats.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-dashed border-[rgba(16,20,38,0.15)] pt-3">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#4A4E62]">
                Format
              </span>
              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-[#101426]">
                Workshops &amp; Booths
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#4A4E62]">
                Match Focus
              </span>
              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-[#101426]">
                Category Alignment
              </span>
            </div>
          </div>
        </div>

        {/* Connecting bridge lines SVG */}
        <div
          className="flex items-center justify-center py-0.5"
          aria-hidden="true"
        >
          <svg
            width="220"
            height="36"
            viewBox="0 0 220 36"
            fill="none"
            className="text-[#101426]"
          >
            <path
              d="M110 2V18M36 18H184M36 18V34M110 18V34M184 18V34"
              stroke="currentColor"
              strokeOpacity="0.32"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <rect x="106" y="14" width="8" height="8" rx="1.5" fill="#E8553D" />
          </svg>
        </div>

        {/* Abstract brand tiles (no real brand claims) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { code: 'A', label: 'Consumer Audio', format: 'Demo counter' },
            { code: 'B', label: 'Food & Beverage', format: 'Campus tasting' },
            { code: 'C', label: 'Developer Tools', format: 'Hackathon track' },
          ].map((tile) => (
            <div
              key={tile.code}
              className="flex items-center gap-2.5 rounded-[10px] border border-[rgba(16,20,38,0.12)] bg-[#F6F4EF] px-3 py-2.5 sm:flex-col sm:items-start sm:gap-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[rgba(16,20,38,0.12)] bg-[#ECE8DF] font-sf-rounded text-base font-bold text-[#101426]">
                {tile.code}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[#101426]">
                  {tile.label}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4A4E62]">
                  {tile.format}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="mt-5 border-t border-[rgba(16,20,38,0.1)] pt-3 text-xs leading-relaxed text-[#4A4E62]">
        Conceptual diagram showing how one campus event brief maps to distinct
        brand categories.
      </figcaption>
    </figure>
  )
}
