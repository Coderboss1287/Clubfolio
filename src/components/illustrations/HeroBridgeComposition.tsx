/**
 * Flat structural diagram for the Club Portal hero showing how one event brief
 * maps to sponsor categories. Zero drop shadows and zero nested card-in-card chrome.
 */
export function HeroBridgeComposition() {
  return (
    <figure className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
        <span className="cf-mono-label text-[#475569]">Matching Flow</span>
        <span className="cf-mono-label text-[#2563EB]">
          Club Brief → Sponsor Categories
        </span>
      </div>

      <div className="mt-4 border-b border-[#E2E8F0] pb-4">
        <p className="cf-mono-label text-[#475569]">01 / Club Event Brief</p>
        <p className="mt-1.5 font-sans text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
          Annual Campus Summit
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
          Organisers submit event dates, verified student turnout, and
          sponsorship deliverables.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-4 pt-2 text-xs">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#475569]">
              Format
            </span>
            <span className="mt-0.5 block font-mono text-[11px] font-medium text-[#0F172A]">
              Workshops &amp; Booths
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#475569]">
              Est. Turnout
            </span>
            <span className="mt-0.5 block font-mono text-[11px] font-medium tabular-nums text-[#0F172A]">
              2,500+ Attendees
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <p className="cf-mono-label text-[#475569]">02 / Matched Sponsor Tracks</p>
        <ul className="mt-2 divide-y divide-[#E2E8F0]">
          {[
            { code: '01', label: 'Consumer Audio', format: 'Demo counter · ₹50,000+' },
            { code: '02', label: 'Food & Beverage', format: 'Campus sampling · ₹35,000+' },
            { code: '03', label: 'Developer Tools', format: 'Hackathon track · ₹40,000+' },
          ].map((row) => (
            <li
              key={row.code}
              className="flex items-center justify-between gap-3 py-2.5 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[11px] tabular-nums text-[#475569]">
                  {row.code}
                </span>
                <span className="truncate font-medium text-[#0F172A]">
                  {row.label}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#475569]">
                {row.format}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <figcaption className="mt-4 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
        Example mapping between a student event brief and sponsor deliverables.
      </figcaption>
    </figure>
  )
}
