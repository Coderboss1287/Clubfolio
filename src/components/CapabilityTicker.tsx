import { useTheme } from '../context/themeContext'

const CAPABILITIES: readonly string[] = [
  'EVENT SPONSORSHIPS',
  'BRAND PROMOTIONS',
  'HACKATHON SPONSORSHIPS',
  'STUDENT ENGAGEMENT',
  'PRODUCT SAMPLING',
  'EVENT SPONSORSHIPS',
  'BRAND PROMOTIONS',
  'HACKATHON SPONSORSHIPS',
  'STUDENT ENGAGEMENT',
  'PRODUCT SAMPLING',
]

function SparkleSeparator() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-3 w-3 shrink-0 text-[#0A47F5] transition-colors duration-300 dark:text-[#3B82F6] sm:h-3.5 sm:w-3.5"
      fill="currentColor"
    >
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z" />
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
      className={`cf-cap-ticker-group flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8${extraClassName ? ` ${extraClassName}` : ''}`}
    >
      {CAPABILITIES.map((phrase, idx) => (
        <span
          key={`${phrase}-${idx}`}
          className="cf-cap-ticker-item flex shrink-0 items-center gap-6 sm:gap-8"
        >
          <span className="select-none whitespace-nowrap font-sf-rounded text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-[#0F172A] transition-colors duration-300 dark:text-[#F8FAFC] sm:text-xs">
            {phrase}
          </span>
          <SparkleSeparator />
        </span>
      ))}
    </div>
  )
}

export function CapabilityTicker() {
  const { isDark } = useTheme()

  return (
    <div
      role="region"
      aria-label="Clubfolio capabilities"
      style={{
        backgroundColor: isDark
          ? 'rgba(20, 27, 38, 0.65)'
          : 'rgba(255, 255, 255, 0.6)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        boxShadow: isDark
          ? 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 8px 32px rgba(0, 0, 0, 0.35)'
          : 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 8px 32px rgba(10, 71, 245, 0.08)',
      }}
      className="cf-cap-ticker relative z-20 w-full shrink-0 overflow-hidden border-t border-[#0A47F5]/12 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[background-color,border-color,box-shadow] duration-300 dark:border-white/[0.12] sm:py-3.5"
    >
      <div className="cf-cap-ticker-track flex w-max items-center will-change-transform">
        <CapabilityGroup />
        <CapabilityGroup ariaHidden extraClassName="cf-cap-ticker-dup" />
      </div>
    </div>
  )
}
