import { useId, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { useTheme } from '../context/themeContext'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

export interface ClubfolioLogoProps {
  variant?: 'full' | 'mark'
  showTagline?: boolean
  animateCArrow?: boolean
  className?: string
  decorative?: boolean
  /**
   * Set false strictly for non-interactive instances (e.g., IntroSplash).
   */
  interactiveMark?: boolean
  /**
   * Set true when ClubfolioLogo is NOT wrapped inside a <Link> or <button>
   * (renders a native <button type="button"> over the circular "C" arrow mark).
   */
  standaloneToggle?: boolean
}

const ROYAL_BLUE_LIGHT = '#0047FF'
const ROYAL_BLUE_DARK = '#3B82F6'
const COOL_GRAY_ARC = '#D9DCE2'

/**
 * Crisp 4-point diamond/starburst cutout path centered at (cx, cy).
 */
function sparklePath(cx: number, cy: number, r = 10.2, curve = 2.4): string {
  return [
    `M ${cx} ${cy - r}`,
    `Q ${cx + curve} ${cy - curve} ${cx + r} ${cy}`,
    `Q ${cx + curve} ${cy + curve} ${cx} ${cy + r}`,
    `Q ${cx - curve} ${cy + curve} ${cx - r} ${cy}`,
    `Q ${cx - curve} ${cy - curve} ${cx} ${cy - r}`,
    'Z',
  ].join(' ')
}

/**
 * Annular sector ("C" track silhouette centered at 50,50) leaving the right-hand mouth open
 * between -38deg and +38deg so the rotating white arrow remains clipped strictly inside the "C".
 */
const C_TRACK_CLIP_PATH = [
  'M 81.5 74.6',
  'A 40 40 0 1 1 81.5 25.4',
  'L 55.5 45.7',
  'A 7 7 0 1 0 55.5 54.3',
  'Z',
].join(' ')

const WHITE_ARROW_PATH = [
  'M 74.0 68.8',
  'A 30.5 30.5 0 0 1 19.5 50.0',
  'L 11.5 50.0',
  'L 27.0 26.5',
  'L 42.5 50.0',
  'L 34.5 50.0',
  'A 15.5 15.5 0 0 0 62.2 59.5',
  'Z',
].join(' ')

function EmblemMark({
  animateCArrow,
  clipId,
  reduced,
  spinDegrees,
  blueFill,
}: {
  animateCArrow: boolean
  clipId: string
  reduced: boolean
  spinDegrees: number
  blueFill: string
}) {
  const shouldRotate = animateCArrow && !reduced

  return (
    <g
      className="clubfolio-c-emblem"
      style={{
        transformBox: 'view-box',
        transformOrigin: '50px 50px',
      }}
    >
      {shouldRotate && (
        <defs>
          <clipPath id={clipId}>
            <path d={C_TRACK_CLIP_PATH} />
          </clipPath>
        </defs>
      )}

      {/* Solid Royal Blue Circle — keeps right-hand opening masked in brand blue */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill={blueFill}
        style={{ transition: 'fill 300ms ease' }}
      />

      {/* Interactive spin group triggered smoothly on each Light/Dark toggle */}
      <g
        style={{
          transformBox: 'view-box',
          transformOrigin: '50px 50px',
          transform: reduced ? 'none' : `rotate(${spinDegrees}deg)`,
          transition: reduced
            ? 'none'
            : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Top-Right Detached Cool Gray Arc Segment */}
        <path
          d="M 29.5 27.2 A 30.5 30.5 0 0 1 74.0 31.2 L 62.2 40.5 A 15.5 15.5 0 0 0 39.6 38.4 Z"
          fill={COOL_GRAY_ARC}
        />

        {/* Lower-Left & Bottom Pure White Upward-Pointing Curved Arrow */}
        <g clipPath={shouldRotate ? `url(#${clipId})` : undefined}>
          <g
            className={shouldRotate ? 'clubfolio-c-arrow-rotate' : undefined}
            style={
              shouldRotate
                ? {
                    transformBox: 'view-box',
                    transformOrigin: '50px 50px',
                    animation:
                      'clubfolioCArrowRotate 1.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  }
                : undefined
            }
          >
            <path d={WHITE_ARROW_PATH} fill="#FFFFFF" />
          </g>
        </g>
      </g>
    </g>
  )
}

export function ClubfolioLogo({
  variant = 'full',
  showTagline = true,
  animateCArrow = false,
  className,
  decorative = false,
  interactiveMark = true,
  standaloneToggle = false,
}: ClubfolioLogoProps) {
  const rawId = useId()
  const clipId = `clubfolio-c-track-${rawId.replace(/:/g, '')}`
  const reduced = useReducedMotion()
  const { isDark, toggleTheme } = useTheme()
  const [spinCount, setSpinCount] = useState(0)

  const blueFill = isDark ? ROYAL_BLUE_DARK : ROYAL_BLUE_LIGHT
  const spinDegrees = spinCount * 360

  const handleToggleClick = (event: MouseEvent<HTMLElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setSpinCount((c) => c + 1)
    toggleTheme()
  }

  const handleToggleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      setSpinCount((c) => c + 1)
      toggleTheme()
    }
  }

  const markHitboxStyle =
    variant === 'mark'
      ? { left: '4%', top: '4%', width: '92%', height: '92%' }
      : showTagline
        ? { left: '1.71%', top: '3.28%', width: '39.32%', height: '75.41%' }
        : { left: '1.71%', top: '4%', width: '39.32%', height: '92%' }

  const renderHitbox = () => {
    if (!interactiveMark) return null

    const commonClasses =
      'clubfolio-c-toggle absolute z-10 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A47F5]'

    if (standaloneToggle) {
      return (
        <button
          type="button"
          aria-label="Toggle dark mode"
          title="Switch theme"
          aria-pressed={isDark}
          onClick={handleToggleClick}
          style={markHitboxStyle}
          className={commonClasses}
        />
      )
    }

    // Link-safe interactive region when rendered inside header/sidebar <Link> or <button>
    return (
      <span
        role="button"
        tabIndex={0}
        aria-label="Toggle dark mode"
        title="Switch theme"
        aria-pressed={isDark}
        onClick={handleToggleClick}
        onKeyDown={handleToggleKeyDown}
        style={markHitboxStyle}
        className={commonClasses}
      />
    )
  }

  if (variant === 'mark') {
    const svg = (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMinYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : 'Clubfolio'}
        aria-hidden={decorative ? true : undefined}
        className={cn(
          'block shrink-0 select-none',
          interactiveMark ? 'h-full w-full' : cn('h-11 w-11', className),
        )}
      >
        <EmblemMark
          animateCArrow={animateCArrow}
          clipId={clipId}
          reduced={reduced}
          spinDegrees={spinDegrees}
          blueFill={blueFill}
        />
      </svg>
    )

    if (!interactiveMark) return svg

    return (
      <span
        className={cn(
          'clubfolio-logo-wrap relative inline-flex h-11 w-11 shrink-0 select-none',
          className,
        )}
      >
        {svg}
        {renderHitbox()}
      </span>
    )
  }

  const viewBox = showTagline ? '0 0 234 122' : '0 0 234 100'

  const fullSvg = (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMinYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={
        decorative
          ? undefined
          : showTagline
            ? 'Clubfolio — Make the connection stronger.'
            : 'Clubfolio'
      }
      aria-hidden={decorative ? true : undefined}
      className={cn(
        'block shrink-0 select-none',
        interactiveMark ? 'h-full w-full' : (className ?? 'h-auto w-full'),
      )}
    >
      <EmblemMark
        animateCArrow={animateCArrow}
        clipId={clipId}
        reduced={reduced}
        spinDegrees={spinDegrees}
        blueFill={blueFill}
      />

      {/* Stacked Two-Line Bold Lowercase Geometric Rounded Wordmark: "club" / "folio" */}
      <g fill={blueFill} style={{ transition: 'fill 300ms ease' }}>
        {/* Top Row: "club" */}
        <path d="M 139.2 22.8 A 15.5 15.5 0 1 0 139.2 41.2 L 131.5 35.6 A 5.8 5.8 0 1 1 131.5 28.4 Z" />
        <rect x="143" y="6.5" width="10" height="40.5" rx="1.5" />
        <path d="M 157 17 H 167 V 32.5 A 4.5 4.5 0 0 0 176 32.5 V 17 H 186 V 32.5 A 14.5 14.5 0 0 1 157 32.5 Z" />
        <rect x="190" y="6.5" width="10" height="40.5" rx="1.5" />
        <circle cx="210" cy="32" r="15.5" />

        {/* Bottom Row: "folio" */}
        <path d="M 118 93.5 V 70 H 112 V 62 H 118 V 59.5 C 118 52.2 122.8 49.5 129.8 49.5 C 132.2 49.5 134.5 49.8 136 50.3 V 58.3 C 134.8 57.9 133.5 57.7 132 57.7 C 129.2 57.7 128 58.8 128 61.2 V 62 H 135.5 V 70 H 128 V 93.5 Z" />
        <circle cx="150" cy="78.5" r="14.8" />
        <rect x="168.5" y="51.5" width="10" height="42" rx="1.5" />
        <circle cx="187.5" cy="55.5" r="5.3" />
        <rect x="182.5" y="64" width="10" height="29.5" rx="1.5" />
        <circle cx="212" cy="78.5" r="15.5" />
      </g>

      {/* Pure White 4-Point Blinking Sparkle Cutouts inside "b", first "o", and second "o" */}
      <g fill="#FFFFFF">
        <path
          d={sparklePath(210, 32, 10.2, 2.4)}
          className="clubfolio-star-blink"
          style={
            reduced
              ? undefined
              : {
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: 'clubfolioStarBlink 2s ease-in-out 0s infinite',
                }
          }
        />
        <path
          d={sparklePath(150, 78.5, 10.2, 2.4)}
          className="clubfolio-star-blink"
          style={
            reduced
              ? undefined
              : {
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: 'clubfolioStarBlink 2s ease-in-out 0.35s infinite',
                }
          }
        />
        <path
          d={sparklePath(212, 78.5, 10.2, 2.4)}
          className="clubfolio-star-blink"
          style={
            reduced
              ? undefined
              : {
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: 'clubfolioStarBlink 2s ease-in-out 0.7s infinite',
                }
          }
        />
      </g>

      {/* Centered Uppercase Tagline */}
      {showTagline && (
        <text
          x="117"
          y="116"
          fill={blueFill}
          style={{ transition: 'fill 300ms ease' }}
          textAnchor="middle"
          fontFamily='-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro", "Inter", system-ui, sans-serif'
          fontSize="10.4"
          fontWeight="700"
          letterSpacing="0.085em"
        >
          MAKE THE CONNECTION STRONGER.
        </text>
      )}
    </svg>
  )

  if (!interactiveMark) return fullSvg

  return (
    <span
      className={cn(
        'clubfolio-logo-wrap relative inline-block shrink-0 select-none',
        showTagline ? 'aspect-[234/122]' : 'aspect-[234/100]',
        className ?? 'h-auto w-full',
      )}
    >
      {fullSvg}
      {renderHitbox()}
    </span>
  )
}
