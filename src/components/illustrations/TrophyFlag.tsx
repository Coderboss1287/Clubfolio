import type { IllustrationProps } from './IllustrationProps'

export function TrophyFlag({
  className,
  size = 64,
  accentColor = '#E8553D',
  strokeColor = 'currentColor',
}: IllustrationProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Single flat accent shape: festival pennant */}
      <path d="M18 12L48 21L18 30V12Z" fill={accentColor} />
      {/* Flagpole */}
      <path
        d="M18 9V52M12 52H26"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Secondary geometric banner outline */}
      <path
        d="M22 35H46L41 42L46 49H22"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
