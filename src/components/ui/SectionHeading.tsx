import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { PortalTone } from './Button'

export interface SectionHeadingProps {
  kicker?: string
  title: ReactNode
  description?: string
  portal?: PortalTone
  className?: string
  headingId?: string
}

export function SectionHeading({
  kicker,
  title,
  description,
  portal = 'club',
  className,
  headingId,
}: SectionHeadingProps) {
  const isClub = portal === 'club'

  return (
    <div className={cn('space-y-4', className)}>
      {kicker && (
        <p
          className={cn(
            'cf-mono-label',
            isClub ? 'text-[#4A4E62]' : 'text-[#B5B3AC]',
          )}
        >
          {kicker}
        </p>
      )}
      <h2
        id={headingId}
        className={cn(
          'cf-display-section',
          isClub ? 'text-[#101426]' : 'text-[#F6F4EF]',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'cf-prose',
            isClub ? 'text-[#4A4E62]' : 'text-[#B5B3AC]',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
