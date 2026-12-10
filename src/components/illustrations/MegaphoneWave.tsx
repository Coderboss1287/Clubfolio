import type { IllustrationProps } from './IllustrationProps'

export function MegaphoneWave({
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
      {/* Single flat accent shape: megaphone rim */}
      <rect x="42" y="15" width="4" height="30" rx="1.5" fill={accentColor} />
      {/* Cone & body */}
      <path
        d="M12 25H22L42 15V45L22 35H12V25Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Handle */}
      <path
        d="M18 35L21 49H26L23 35"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Acoustic lines */}
      <path
        d="M50 24C52 26.5 52 33.5 50 36M54 20C57.5 24.5 57.5 35.5 54 40"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
