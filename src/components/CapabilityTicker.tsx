const CAPABILITIES: readonly string[] = [
  'Fest Sponsorships',
  'Campus Activations',
  'Brand Partnerships',
  'College Collaborations',
  'Campus Stalls',
  'Product Sampling',
  'Event Sponsorships',
  'Brand Promotions',
  'Student Engagement',
  'Title Sponsorships',
  'Hackathon Sponsorships',
  'On-Ground Marketing',
]

function StarSeparator() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-3 w-3 shrink-0 text-[#4B83FF] sm:h-3.5 sm:w-3.5"
      fill="currentColor"
    >
      <path d="M12 1.5L14.7 9.3L22.5 12L14.7 14.7L12 22.5L9.3 14.7L1.5 12L9.3 9.3Z" />
    </svg>
  )
}

function CapabilityGroup({
  ariaHidden,
  extraClassName,
}: {
  ariaHidden?: boolean
  extraClassName?: string
}) {
  return (
    <div
      aria-hidden={ariaHidden ? true : undefined}
      className={`cf-cap-ticker-group flex shrink-0 items-center gap-6 pr-6 sm:gap-9 sm:pr-9${extraClassName ? ` ${extraClassName}` : ''}`}
    >
      {CAPABILITIES.map((phrase) => (
        <span
          key={phrase}
          className="cf-cap-ticker-item flex shrink-0 items-center gap-6 sm:gap-9"
        >
          <span className="select-none whitespace-nowrap text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-white/95 sm:text-xs">
            {phrase}
          </span>
          <StarSeparator />
        </span>
      ))}
    </div>
  )
}

export function CapabilityTicker() {
  return (
    <div
      role="region"
      aria-label="Clubfolio capabilities"
      className="cf-cap-ticker relative z-10 w-full shrink-0 overflow-hidden border-t border-white/10 bg-[#0A0E17] pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:py-3"
    >
      {/* Two identical halves; trailing star after item 12 matches every interior gap across the seam */}
      <div className="cf-cap-ticker-track flex w-max items-center will-change-transform">
        <CapabilityGroup />
        <CapabilityGroup ariaHidden extraClassName="cf-cap-ticker-dup" />
      </div>
    </div>
  )
}
