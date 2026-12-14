import { cn } from '../../lib/cn'

export interface MonogramTileProps {
  monogram: string
  surface?: 'paper' | 'ink'
  size?: 'md' | 'lg'
  className?: string
}

export function MonogramTile({
  monogram,
  surface = 'paper',
  size = 'md',
  className,
}: MonogramTileProps) {
  const isPaper = surface === 'paper'

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-[8px] border font-sf-rounded font-bold tracking-tight select-none',
        size === 'lg' ? 'h-14 w-14 text-2xl' : 'h-12 w-12 text-base',
        isPaper
          ? 'border-[rgba(16,20,38,0.12)] bg-[#ECE8DF] text-[#101426]'
          : 'border-[rgba(246,244,239,0.14)] bg-[#202231] text-[#F6F4EF]',
        className,
      )}
    >
      {monogram}
    </div>
  )
}
