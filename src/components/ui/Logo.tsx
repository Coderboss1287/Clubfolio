import { cn } from '../../lib/cn'

export interface LogoProps {
  /**
   * Preserved prop signature for compatibility across portals.
   * Renders crisp #0F172A charcoal wordmark with #2563EB cobalt folio mark.
   */
  variant?: 'light' | 'dark' | 'navy'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  decorative?: boolean
}

const SIZE_CLASSES: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'h-7 w-auto',
  md: 'h-8 w-auto',
  lg: 'h-10 w-auto',
}

export function Logo({
  size = 'md',
  className,
  decorative = false,
}: LogoProps) {
  return (
    <svg
      viewBox="0 0 148 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Clubfolio'}
      aria-hidden={decorative ? true : undefined}
      className={cn(SIZE_CLASSES[size], 'select-none shrink-0', className)}
    >
      {/* Sharp folded-corner folio mark in Cobalt Blue (#2563EB) */}
      <path d="M2 5.5H15L20.5 11V28.5H2V5.5Z" fill="#2563EB" />
      <path d="M15 5.5V11H20.5L15 5.5Z" fill="#FFFFFF" />
      <path
        d="M15 5.5V11H20.5"
        stroke="#0F172A"
        strokeOpacity="0.18"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Rounded San Francisco wordmark */}
      <text
        x="29"
        y="24.5"
        fill="#0F172A"
        fontFamily='"SF Pro Rounded", ui-rounded, "Nunito", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif'
        fontSize="22"
        fontWeight="700"
        letterSpacing="-0.025em"
      >
        clubfolio
      </text>
    </svg>
  )
}
