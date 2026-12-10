import type { IllustrationProps } from './IllustrationProps'

export function InterlockBridge({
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
      {/* Single flat accent shape: meeting point tile */}
      <rect x="27" y="27" width="10" height="10" rx="2" fill={accentColor} />
      {/* Left interlocking shape */}
      <path
        d="M11 22H33V33M11 22V42H27"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right interlocking shape */}
      <path
        d="M53 42H31V31M53 42V22H37"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Seam axis ticks */}
      <path
        d="M32 10V18M32 46V54"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
