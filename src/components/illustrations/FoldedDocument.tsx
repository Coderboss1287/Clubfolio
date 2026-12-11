import type { IllustrationProps } from './IllustrationProps'

export function FoldedDocument({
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
      {/* Single flat accent shape: folded folio corner */}
      <path d="M36 10L48 22H36V10Z" fill={accentColor} />
      {/* Document body */}
      <path
        d="M16 10H36L48 22V54H16V10Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Document text lines */}
      <path
        d="M23 30H41M23 38H41M23 46H34"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
