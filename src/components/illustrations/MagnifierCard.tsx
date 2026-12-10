import type { IllustrationProps } from './IllustrationProps'

export function MagnifierCard({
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
      {/* Single flat accent shape: card header tab */}
      <rect x="14" y="17" width="12" height="6" rx="1" fill={accentColor} />
      {/* Card frame */}
      <path
        d="M10 13H42L46 17V47H10V13Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Card rule lines */}
      <path
        d="M15 29H31M15 36H26"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Magnifier lens and handle */}
      <circle
        cx="41"
        cy="39"
        r="10"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <path
        d="M48.2 46.2L55 53"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
