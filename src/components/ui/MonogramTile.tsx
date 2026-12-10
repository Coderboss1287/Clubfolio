import { cn } from '../../lib/cn'

export interface MonogramTileProps {
  monogram: string
  surface?: 'paper' | 'ink'
  size?: 'md' | 'lg'
  className?: string
}

export function MonogramTile({
  monogram,
  size = 'md',
  className,
}: MonogramTileProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] font-mono font-semibold tracking-tight text-[#0F172A] select-none',
        size === 'lg' ? 'h-12 w-12 text-lg' : 'h-10 w-10 text-sm',
        className,
      )}
    >
      {monogram}
    </div>
  )
}
