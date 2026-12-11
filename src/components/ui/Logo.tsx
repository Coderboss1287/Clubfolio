import { cn } from '../../lib/cn'
import { ClubfolioLogo } from '../ClubfolioLogo'

export interface LogoProps {
  /**
   * "light" / "navy" / "black" render directly on light or white surfaces.
   * "dark" wraps in a crisp white surface badge so the #0047FF stacked lockup stays high-contrast on dark backgrounds.
   */
  variant?: 'light' | 'dark' | 'navy' | 'black'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  decorative?: boolean
}

const SIZE_CLASSES: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'h-11 w-auto',
  md: 'h-12 w-auto',
  lg: 'h-14 w-auto',
}

export function Logo({
  variant = 'light',
  size = 'md',
  className,
  decorative = false,
}: LogoProps) {
  if (variant === 'dark') {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-lg bg-[#FFFFFF] px-2.5 py-1.5 shrink-0 select-none',
          className,
        )}
      >
        <ClubfolioLogo
          variant="full"
          showTagline={true}
          decorative={decorative}
          className={SIZE_CLASSES[size]}
        />
      </span>
    )
  }

  return (
    <ClubfolioLogo
      variant="full"
      showTagline={true}
      decorative={decorative}
      className={cn(SIZE_CLASSES[size], className)}
    />
  )
}
