import type { IllustrationProps } from './IllustrationProps'

export function CalendarPin({
  className,
  size = 64,
  accentColor = '#2563EB',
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
      {/* Single flat accent shape: highlighted event pin */}
      <circle cx="42" cy="40" r="6" fill={accentColor} />
      {/* Calendar body */}
      <rect
        x="10"
        y="16"
        width="44"
        height="36"
        rx="4"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Calendar header bar & rings */}
      <path
        d="M10 26H54M22 11V19M42 11V19"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Grid marks */}
      <path
        d="M18 35H28M18 43H24"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
