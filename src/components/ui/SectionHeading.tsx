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
  className,
  headingId,
}: SectionHeadingProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {kicker && (
        <p className="cf-mono-label text-[#475569]">{kicker}</p>
      )}
      <h2 id={headingId} className="cf-display-section text-[#0F172A]">
        {title}
      </h2>
      {description && (
        <p className="cf-prose text-[#475569]">{description}</p>
      )}
    </div>
  )
}
