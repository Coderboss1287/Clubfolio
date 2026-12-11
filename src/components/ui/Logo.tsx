import { cn } from '../../lib/cn'

export interface LogoProps {
  /**
   * "light" renders dark ink wordmark for light (Paper) surfaces.
   * "dark" renders warm paper wordmark for dark (Ink) surfaces.
   * "navy" renders deep Navy (#14213D) icon & wordmark for Cream (#F4EDE0) landing surface.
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
  variant = 'light',
  size = 'md',
  className,
  decorative = false,
}: LogoProps) {
  const isNavy = variant === 'navy'
  const wordmarkColor = isNavy
    ? '#14213D'
    : variant === 'light'
      ? '#101426'
      : '#F6F4EF'
  const foldCutColor = isNavy
    ? '#F4EDE0'
    : variant === 'light'
      ? '#F6F4EF'
      : '#101426'
  const markFillColor = isNavy ? '#14213D' : '#7565F5'

  return (
    <svg
      viewBox="0 0 148 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'clubfolio'}
      aria-hidden={decorative ? true : undefined}
      className={cn(SIZE_CLASSES[size], 'select-none shrink-0', className)}
    >
      {/* Folded-corner folio mark */}
      <path d="M2 5.5H15L20.5 11V28.5H2V5.5Z" fill={markFillColor} />
      <path d="M15 5.5V11H20.5L15 5.5Z" fill={foldCutColor} />
      <path
        d="M15 5.5V11H20.5"
        stroke={wordmarkColor}
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Custom typographic wordmark in SF Pro Rounded */}
      <text
        x="29"
        y="25.5"
        fill={wordmarkColor}
        fontFamily='"SF Pro Rounded", ui-rounded, "Nunito", -apple-system, BlinkMacSystemFont, sans-serif'
        fontSize="24"
        fontWeight="700"
        letterSpacing="-0.025em"
      >
        clubfolio
      </text>
    </svg>
  )
}
