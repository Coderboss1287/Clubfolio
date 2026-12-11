import { cn } from '../../lib/cn'
import { ClubfolioLogo } from '../ClubfolioLogo'

export interface LogoProps {
  /**
   * "light" renders dark ink wordmark for light (Paper) surfaces.
   * "dark" renders warm paper wordmark for dark (Ink) surfaces.
   * "navy" renders deep Navy (#14213D) wordmark.
   * "black" renders pure Black (#000000) wordmark for crisp white landing surface.
   */
  variant?: 'light' | 'dark' | 'navy' | 'black'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  decorative?: boolean
}

const TEXT_SIZE_CLASSES: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'text-[22px]',
  md: 'text-[24px]',
  lg: 'text-[28px]',
}

export function Logo({
  variant = 'light',
  size = 'md',
  className,
  decorative = false,
}: LogoProps) {
  const wordmarkColor =
    variant === 'black'
      ? '#000000'
      : variant === 'navy'
        ? '#14213D'
        : variant === 'light'
          ? '#101426'
          : '#F6F4EF'

  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'clubfolio'}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        'inline-flex items-center gap-2.5 select-none shrink-0',
        className,
      )}
    >
      <ClubfolioLogo variant="mark" decorative className="h-7 w-7 shrink-0" />
      <span
        className={cn(
          'font-sf-rounded font-bold leading-none tracking-[-0.025em]',
          TEXT_SIZE_CLASSES[size],
        )}
        style={{ color: wordmarkColor }}
      >
        clubfolio
      </span>
    </span>
  )
}
