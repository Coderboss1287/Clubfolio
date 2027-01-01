import { motion } from 'framer-motion'

const INK = '#1E3A5F'
const PASTEL_BLUE = '#DBEAFE'
const WARM_GOLD = '#F4D06F'
const ROYAL_BLUE = '#0A47F5'

const STROKE_PROPS = {
  stroke: INK,
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

interface DoodleProps {
  reduced?: boolean
  className?: string
}

/* ── Subtle Decorative Sparkle ─────────────────────────────────── */
export function SparkleDoodle({
  reduced = false,
  color = WARM_GOLD,
  size = 16,
  delay = 0,
  className,
}: DoodleProps & { color?: string; size?: number; delay?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : {
              scale: [0.85, 1.16, 0.85],
              opacity: [0.55, 1, 0.55],
            }
      }
      transition={{
        duration: 3.6,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    >
      <path
        d="M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8Z"
        fill={color}
        stroke={color === WARM_GOLD ? INK : ROYAL_BLUE}
        strokeWidth="1.2"
        strokeLinejoin="round"
        strokeOpacity={color === WARM_GOLD ? 0.45 : 0.3}
      />
    </motion.svg>
  )
}

/* ── Hand-Drawn Animated Underline for "Brand or a Club?" ─────── */
export function HandDrawnUnderline({ reduced = false }: { reduced?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 16"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-1.5 left-0 h-[10px] w-full sm:-bottom-2 sm:h-[12px]"
    >
      <motion.path
        d="M4 10.5C46 4.5 96 13.5 144 7.5C184 3 214 6.5 236 9.5"
        stroke={ROYAL_BLUE}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.35 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          duration: reduced ? 0 : 0.9,
          delay: reduced ? 0 : 0.25,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
      <motion.path
        d="M36 13.5C82 9.5 148 14.2 212 10.8"
        stroke="#93C5FD"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={reduced ? { pathLength: 1, opacity: 0.8 } : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.8 }}
        transition={{
          duration: reduced ? 0 : 0.8,
          delay: reduced ? 0 : 0.55,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </svg>
  )
}

/* ════════════════════════════════════════════════════════════════
   LEFT CLUSTER — BRANDS (8 Custom Hand-Drawn Inline SVGs)
   ════════════════════════════════════════════════════════════════ */

export function CoffeeCupDoodle({ reduced = false, className }: DoodleProps) {
  return (
    <svg viewBox="0 0 68 68" fill="none" aria-hidden="true" className={className}>
      {/* Animated rising wavy steam curls */}
      <motion.path
        d="M24 22C21 17 27 14 24 8"
        {...STROKE_PROPS}
        strokeWidth={1.5}
        animate={reduced ? undefined : { y: [0, -4, 0], opacity: [0.45, 0.95, 0.45] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M35 20C32 15 38 11 35 6"
        {...STROKE_PROPS}
        strokeWidth={1.5}
        animate={reduced ? undefined : { y: [0, -5, 0], opacity: [0.35, 0.9, 0.35] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      />
      <motion.path
        d="M44 23C42 19 46 16 44 12"
        {...STROKE_PROPS}
        strokeWidth={1.4}
        animate={reduced ? undefined : { y: [0, -3.5, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 1.3 }}
      />
      {/* Cup body */}
      <path
        d="M16 28H48L44.5 47C43.9 50.2 41.2 52.5 38 52.5H26C22.8 52.5 20.1 50.2 19.5 47L16 28Z"
        fill="#FFFFFF"
        {...STROKE_PROPS}
      />
      {/* Pastel blue coffee sleeve band */}
      <path
        d="M17.8 36H46.2L44.9 44H19.1L17.8 36Z"
        fill={PASTEL_BLUE}
        stroke={INK}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      {/* Handle */}
      <path
        d="M47 32C53 31.5 56 35 55 39.5C54.1 43.2 50.5 44.5 45.6 44"
        {...STROKE_PROPS}
      />
      {/* Warm gold coffee dot accent */}
      <circle cx="32" cy="40" r="2.2" fill={WARM_GOLD} />
      {/* Saucer */}
      <path d="M12 56C20 59.5 44 59.5 52 56" {...STROKE_PROPS} />
    </svg>
  )
}

export function LightbulbDoodle({ reduced = false, className }: DoodleProps) {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className={className}>
      {/* Pulsing radiant rays */}
      <motion.g
        style={{ transformOrigin: '36px 32px' }}
        animate={reduced ? undefined : { opacity: [0.45, 1, 0.45], scale: [0.94, 1.07, 0.94] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <line x1="36" y1="6" x2="36" y2="12" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
        <line x1="15" y1="15" x2="19.5" y2="19.5" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
        <line x1="57" y1="15" x2="52.5" y2="19.5" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
        <line x1="9" y1="32" x2="15" y2="32" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
        <line x1="63" y1="32" x2="57" y2="32" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
      </motion.g>
      {/* Glass bulb */}
      <path
        d="M36 17C26.6 17 20 24.2 20 32.5C20 38.6 23.6 42.4 26.8 46.2C27.7 47.3 28.2 48.8 28.5 50.5H43.5C43.8 48.8 44.3 47.3 45.2 46.2C48.4 42.4 52 38.6 52 32.5C52 24.2 45.4 17 36 17Z"
        fill={WARM_GOLD}
        fillOpacity={0.62}
        {...STROKE_PROPS}
      />
      {/* Highlight crescent */}
      <path d="M26 29C26.5 24.8 29.4 22.5 32.5 21.8" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
      {/* Filament */}
      <path d="M31 50.5V41L34 36.5L36 40L38 36.5L41 41V50.5" {...STROKE_PROPS} strokeWidth={1.4} />
      {/* Base */}
      <rect x="28" y="50.5" width="16" height="5" rx="2" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      <rect x="29.5" y="55.5" width="13" height="4.5" rx="2" fill="#FFFFFF" {...STROKE_PROPS} />
      <path d="M33 60H39C38.5 62.5 33.5 62.5 33 60Z" fill={INK} />
    </svg>
  )
}

export function DartboardDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 68 68" fill="none" aria-hidden="true" className={className}>
      <circle cx="30" cy="36" r="22" fill="#FFFFFF" {...STROKE_PROPS} />
      <circle cx="30" cy="36" r="15" fill={PASTEL_BLUE} {...STROKE_PROPS} strokeWidth={1.5} />
      <circle cx="30" cy="36" r="8.5" fill="#FFFFFF" {...STROKE_PROPS} strokeWidth={1.5} />
      <circle cx="30" cy="36" r="3.6" fill={WARM_GOLD} stroke={INK} strokeWidth={1.4} />
      {/* Dart arrow landing cleanly on bullseye */}
      <line x1="30.5" y1="35.5" x2="56" y2="12" {...STROKE_PROPS} strokeWidth={1.9} />
      <path d="M51 16.5L52 9.5L57 11L56 16.5" fill={WARM_GOLD} {...STROKE_PROPS} strokeWidth={1.4} />
      <path d="M47 20L53.5 19.5L55 13.5" fill={PASTEL_BLUE} {...STROKE_PROPS} strokeWidth={1.4} />
    </svg>
  )
}

export function MegaphoneDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 74 64" fill="none" aria-hidden="true" className={className}>
      {/* Sound waves */}
      <path d="M57 16C61 19 62 24 60 29" stroke={ROYAL_BLUE} strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.65} />
      <path d="M62 12C68 17 69 25 65 33" stroke={WARM_GOLD} strokeWidth={1.8} strokeLinecap="round" />
      {/* Handle */}
      <path
        d="M24 38L27.5 52C28 54 31 54.5 32.5 53L34 51.5L31 37"
        fill={WARM_GOLD}
        {...STROKE_PROPS}
      />
      {/* Cone body */}
      <path
        d="M14 29L48 11L54 35L16 39C12 39.2 10.5 31.2 14 29Z"
        fill={PASTEL_BLUE}
        {...STROKE_PROPS}
      />
      {/* Cone mouth rim */}
      <ellipse cx="51" cy="23" rx="4.2" ry="12.5" transform="rotate(-14 51 23)" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Strap seam */}
      <path d="M22 25L25 38" {...STROKE_PROPS} strokeWidth={1.5} />
    </svg>
  )
}

export function HandshakeDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 82 54" fill="none" aria-hidden="true" className={className}>
      {/* Left sleeve */}
      <path d="M6 21L18 17L24 33L11 39L6 21Z" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      {/* Right sleeve */}
      <path d="M76 21L64 17L58 33L71 39L76 21Z" fill={WARM_GOLD} fillOpacity={0.78} {...STROKE_PROPS} />
      {/* Hand clasp */}
      <path
        d="M20 20C27 17 34 15 41 19C46 16 53 16 61 19L57 32L46 39C42.5 41.5 37.5 41 34.5 38L23 32L20 20Z"
        fill="#FFFFFF"
        {...STROKE_PROPS}
      />
      {/* Interlocking finger lines */}
      <path d="M40 19L33 25C31.5 26.5 33.5 29.5 36.5 28L44 23" {...STROKE_PROPS} strokeWidth={1.5} />
      <path d="M35 32.5L40 36" {...STROKE_PROPS} strokeWidth={1.5} />
      <path d="M40 30L46 35" {...STROKE_PROPS} strokeWidth={1.5} />
      <path d="M45 27.5L51 32.5" {...STROKE_PROPS} strokeWidth={1.5} />
    </svg>
  )
}

export function LaptopChartDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 78 60" fill="none" aria-hidden="true" className={className}>
      {/* Screen */}
      <rect x="13" y="10" width="52" height="32" rx="4" fill="#FFFFFF" {...STROKE_PROPS} />
      <rect x="18" y="15" width="42" height="22" rx="2" fill={PASTEL_BLUE} stroke={INK} strokeWidth={1.2} />
      {/* Chart line */}
      <path
        d="M22 32L31 24L38 28L53 18"
        stroke={ROYAL_BLUE}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M47.5 18H53V23.5" stroke={ROYAL_BLUE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="53" cy="18" r="2.6" fill={WARM_GOLD} stroke={INK} strokeWidth={1.1} />
      {/* Base */}
      <path d="M6 42H72L68 48.5C67.3 49.5 66 50 64.5 50H13.5C12 50 10.7 49.5 10 48.5L6 42Z" fill="#FFFFFF" {...STROKE_PROPS} />
      <line x1="33" y1="45" x2="45" y2="45" {...STROKE_PROPS} strokeWidth={1.4} />
    </svg>
  )
}

export function BriefcaseDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 68 58" fill="none" aria-hidden="true" className={className}>
      {/* Handle */}
      <path d="M25 18V13C25 10.8 26.8 9 29 9H39C41.2 9 43 10.8 43 13V18" {...STROKE_PROPS} />
      {/* Body */}
      <rect x="10" y="18" width="48" height="31" rx="5" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Flap */}
      <path d="M10 24C10 20.7 12.7 18 16 18H52C55.3 18 58 20.7 58 24V29.5C58 31.4 56.4 33 54.5 33H13.5C11.6 33 10 31.4 10 29.5V24Z" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      {/* Gold clasp */}
      <rect x="29.5" y="29" width="9" height="8" rx="2" fill={WARM_GOLD} {...STROKE_PROPS} strokeWidth={1.5} />
    </svg>
  )
}

export function SponsorSignpostDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 84 62" fill="none" aria-hidden="true" className={className}>
      {/* Wooden post */}
      <path d="M26 10V54" {...STROKE_PROPS} strokeWidth={2.4} />
      <path d="M18 54H34" {...STROKE_PROPS} strokeWidth={1.8} />
      {/* Signboard */}
      <path
        d="M14 17H66L75 26.5L66 36H14V17Z"
        fill={PASTEL_BLUE}
        {...STROKE_PROPS}
      />
      <circle cx="19.5" cy="26.5" r="2" fill={WARM_GOLD} stroke={INK} strokeWidth={1} />
      <text
        x="45"
        y="30"
        textAnchor="middle"
        fill={INK}
        fontSize="9.2"
        fontWeight="700"
        letterSpacing="0.09em"
        fontFamily='-apple-system, BlinkMacSystemFont, "SF Pro Rounded", sans-serif'
      >
        SPONSOR
      </text>
    </svg>
  )
}

/* ════════════════════════════════════════════════════════════════
   RIGHT CLUSTER — COLLEGE CLUBS (8 Custom Hand-Drawn Inline SVGs)
   ════════════════════════════════════════════════════════════════ */

export function CampusClockTowerDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 82 76" fill="none" aria-hidden="true" className={className}>
      {/* Ground line */}
      <line x1="6" y1="68" x2="76" y2="68" {...STROKE_PROPS} />
      {/* Side wings */}
      <rect x="10" y="42" width="20" height="26" fill="#FFFFFF" {...STROKE_PROPS} />
      <rect x="52" y="42" width="20" height="26" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Wing roofs */}
      <path d="M8 42H30M52 42H74" {...STROKE_PROPS} />
      {/* Center clock tower */}
      <rect x="29" y="21" width="24" height="47" fill={PASTEL_BLUE} fillOpacity={0.55} {...STROKE_PROPS} />
      {/* Spire roof */}
      <path d="M26 21L41 6L56 21H26Z" fill={WARM_GOLD} fillOpacity={0.7} {...STROKE_PROPS} />
      {/* Tiny flag */}
      <line x1="41" y1="6" x2="41" y2="2" {...STROKE_PROPS} strokeWidth={1.3} />
      {/* Clock face */}
      <circle cx="41" cy="34" r="6.8" fill="#FFFFFF" stroke={INK} strokeWidth={1.6} />
      <path d="M41 30.2V34L43.6 35.8" {...STROKE_PROPS} strokeWidth={1.4} />
      {/* Arched doorway */}
      <path d="M35.5 68V56.5C35.5 53.5 38 51.2 41 51.2C44 51.2 46.5 53.5 46.5 56.5V68" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Windows */}
      <rect x="15" y="48" width="4.5" height="6" rx="1" fill={PASTEL_BLUE} stroke={INK} strokeWidth={1.2} />
      <rect x="21.5" y="48" width="4.5" height="6" rx="1" fill={PASTEL_BLUE} stroke={INK} strokeWidth={1.2} />
      <rect x="56" y="48" width="4.5" height="6" rx="1" fill={PASTEL_BLUE} stroke={INK} strokeWidth={1.2} />
      <rect x="62.5" y="48" width="4.5" height="6" rx="1" fill={PASTEL_BLUE} stroke={INK} strokeWidth={1.2} />
    </svg>
  )
}

export function CollabStudentsDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 88 68" fill="none" aria-hidden="true" className={className}>
      {/* Speech bubble */}
      <path
        d="M22 10H66C70 10 73 13 73 17V28C73 32 70 35 66 35H47L41 41L38 35H22C18 35 15 32 15 28V17C15 13 18 10 22 10Z"
        fill={PASTEL_BLUE}
        {...STROKE_PROPS}
      />
      <text
        x="44"
        y="26"
        textAnchor="middle"
        fill={INK}
        fontSize="10"
        fontWeight="800"
        letterSpacing="0.06em"
        fontFamily='-apple-system, BlinkMacSystemFont, "SF Pro Rounded", sans-serif'
      >
        COLLAB!
      </text>
      {/* Left student */}
      <circle cx="26" cy="48" r="5.5" fill="#FFFFFF" {...STROKE_PROPS} />
      <path d="M16 64C16.8 57.5 21 54.5 26 54.5C31 54.5 35.2 57.5 36 64" fill={WARM_GOLD} fillOpacity={0.7} {...STROKE_PROPS} />
      {/* Right student */}
      <circle cx="62" cy="48" r="5.5" fill="#FFFFFF" {...STROKE_PROPS} />
      <path d="M52 64C52.8 57.5 57 54.5 62 54.5C67 54.5 71.2 57.5 72 64" fill={PASTEL_BLUE} {...STROKE_PROPS} />
    </svg>
  )
}

export function MusicNotesDoodle({ reduced = false, className }: DoodleProps) {
  return (
    <svg viewBox="0 0 64 60" fill="none" aria-hidden="true" className={className}>
      {/* Beamed pair gently bobbing */}
      <motion.g
        animate={reduced ? undefined : { y: [0, -5, 0], rotate: [-2, 2, -2] }}
        style={{ transformOrigin: '24px 32px' }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M18 42V18L39 13V37" {...STROKE_PROPS} strokeWidth={1.9} />
        <path d="M18 24L39 19" {...STROKE_PROPS} strokeWidth={1.9} />
        <ellipse cx="14" cy="43" rx="5.5" ry="4" transform="rotate(-18 14 43)" fill={PASTEL_BLUE} {...STROKE_PROPS} />
        <ellipse cx="35" cy="38" rx="5.5" ry="4" transform="rotate(-18 35 38)" fill={WARM_GOLD} {...STROKE_PROPS} />
      </motion.g>
      {/* Floating single eighth note */}
      <motion.g
        animate={reduced ? undefined : { y: [0, -6.5, 0], rotate: [3, -3, 3] }}
        style={{ transformOrigin: '52px 30px' }}
        transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
      >
        <path d="M51 39V17C56 18 59 22 57 26" {...STROKE_PROPS} strokeWidth={1.8} />
        <ellipse cx="47.5" cy="40" rx="4.5" ry="3.3" transform="rotate(-18 47.5 40)" fill={ROYAL_BLUE} fillOpacity={0.28} {...STROKE_PROPS} />
      </motion.g>
    </svg>
  )
}

export function TrophyDoodle({ reduced = false, className }: DoodleProps) {
  return (
    <svg viewBox="0 0 68 68" fill="none" aria-hidden="true" className={className}>
      {/* Sparkle beside rim */}
      <motion.path
        d="M54 10L55.5 14.5L60 16L55.5 17.5L54 22L52.5 17.5L48 16L52.5 14.5Z"
        fill={WARM_GOLD}
        stroke={INK}
        strokeWidth={1}
        style={{ transformOrigin: '54px 16px' }}
        animate={reduced ? undefined : { scale: [0.85, 1.2, 0.85], opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Handles */}
      <path d="M20 20C12 20 11 31 21 34" {...STROKE_PROPS} />
      <path d="M48 20C56 20 57 31 47 34" {...STROKE_PROPS} />
      {/* Cup */}
      <path
        d="M20 15H48V27C48 35.5 42 42 34 42C26 42 20 35.5 20 27V15Z"
        fill={WARM_GOLD}
        fillOpacity={0.82}
        {...STROKE_PROPS}
      />
      <path d="M25 20V27C25 31 27 34 30 35.5" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
      {/* Stem & base */}
      <path d="M34 42V50" {...STROKE_PROPS} strokeWidth={2.2} />
      <rect x="24" y="50" width="20" height="5" rx="2" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      <rect x="20" y="55" width="28" height="6" rx="2" fill="#FFFFFF" {...STROKE_PROPS} />
    </svg>
  )
}

export function EventTentDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 80 62" fill="none" aria-hidden="true" className={className}>
      {/* Pennant flag */}
      <line x1="40" y1="6" x2="40" y2="17" {...STROKE_PROPS} />
      <path d="M40 7L53 11L40 15Z" fill={WARM_GOLD} {...STROKE_PROPS} strokeWidth={1.5} />
      {/* Canopy roof */}
      <path d="M10 38L40 17L70 38H10Z" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      <path d="M26 38L40 17L54 38" fill="#FFFFFF" {...STROKE_PROPS} strokeWidth={1.4} />
      {/* Tent body */}
      <path d="M15 38H65V54H15V38Z" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Center open flap */}
      <path d="M32 54L40 41L48 54" fill={PASTEL_BLUE} fillOpacity={0.65} {...STROKE_PROPS} />
      {/* Ground line */}
      <line x1="6" y1="54" x2="74" y2="54" {...STROKE_PROPS} />
    </svg>
  )
}

export function GraduationCapDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 74 56" fill="none" aria-hidden="true" className={className}>
      {/* Skull cap */}
      <path
        d="M21 26V39C21 43.2 28.2 46 37 46C45.8 46 53 43.2 53 39V26"
        fill={PASTEL_BLUE}
        {...STROKE_PROPS}
      />
      {/* Mortarboard top */}
      <path d="M6 21L37 9L68 21L37 33L6 21Z" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Button */}
      <circle cx="37" cy="21" r="2.2" fill={WARM_GOLD} stroke={INK} strokeWidth={1.2} />
      {/* Tassel */}
      <path d="M37 21L60 24V38" stroke={WARM_GOLD} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="60" cy="40.5" r="2.8" fill={WARM_GOLD} stroke={INK} strokeWidth={1.3} />
    </svg>
  )
}

export function AcousticGuitarDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 64 78" fill="none" aria-hidden="true" className={className}>
      <g transform="rotate(24 32 39)">
        {/* Neck & headstock */}
        <rect x="28.5" y="6" width="7" height="27" rx="1.5" fill="#FFFFFF" {...STROKE_PROPS} />
        <rect x="27" y="2" width="10" height="6" rx="1.8" fill={WARM_GOLD} {...STROKE_PROPS} strokeWidth={1.4} />
        {/* Guitar body */}
        <path
          d="M23 32C17.5 32 15.5 38 19.5 43.5C14 48.5 14 60 22 65.5C27.5 69 36.5 69 42 65.5C50 60 50 48.5 44.5 43.5C48.5 38 46.5 32 41 32H23Z"
          fill={PASTEL_BLUE}
          {...STROKE_PROPS}
        />
        {/* Soundhole */}
        <circle cx="32" cy="49" r="6" fill={WARM_GOLD} fillOpacity={0.75} stroke={INK} strokeWidth={1.5} />
        {/* Bridge */}
        <rect x="24" y="59" width="16" height="3.2" rx="1.2" fill={INK} />
        {/* Strings */}
        <line x1="30.5" y1="8" x2="30.5" y2="59" stroke={INK} strokeWidth={0.9} strokeOpacity={0.5} />
        <line x1="33.5" y1="8" x2="33.5" y2="59" stroke={INK} strokeWidth={0.9} strokeOpacity={0.5} />
      </g>
    </svg>
  )
}

export function CameraDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 70 56" fill="none" aria-hidden="true" className={className}>
      {/* Flash bump & shutter */}
      <rect x="16" y="13" width="9" height="4" rx="1.5" fill={WARM_GOLD} {...STROKE_PROPS} strokeWidth={1.4} />
      <path d="M26 17L29.5 11H41.5L45 17" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Camera body */}
      <rect x="10" y="17" width="50" height="30" rx="6" fill="#FFFFFF" {...STROKE_PROPS} />
      {/* Accent stripe */}
      <path d="M10 25H60" stroke={PASTEL_BLUE} strokeWidth={5} />
      <rect x="10" y="17" width="50" height="30" rx="6" {...STROKE_PROPS} />
      {/* Lens */}
      <circle cx="35" cy="33" r="10" fill={PASTEL_BLUE} {...STROKE_PROPS} />
      <circle cx="35" cy="33" r="5.5" fill="#FFFFFF" {...STROKE_PROPS} strokeWidth={1.5} />
      <circle cx="33" cy="31" r="1.6" fill={WARM_GOLD} />
      {/* Viewfinder */}
      <circle cx="51" cy="24" r="2.2" fill={WARM_GOLD} stroke={INK} strokeWidth={1.1} />
    </svg>
  )
}

/* ════════════════════════════════════════════════════════════════
   BOTTOM BRIDGE — Animated Dashed Connector + High-Fiving Figures
   ════════════════════════════════════════════════════════════════ */

export function BottomBridgeDoodle({
  reduced = false,
  className,
}: DoodleProps) {
  return (
    <svg
      viewBox="0 0 1200 108"
      fill="none"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle pastel echo curve */}
      <path
        d="M30 82 C 260 112, 430 44, 600 62 C 770 80, 940 108, 1170 76"
        stroke={PASTEL_BLUE}
        strokeWidth="6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Animated dashed connector flowing left -> right */}
      <motion.path
        d="M30 82 C 260 112, 430 44, 600 62 C 770 80, 940 108, 1170 76"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="7 8"
        strokeOpacity="0.48"
        animate={reduced ? undefined : { strokeDashoffset: [0, -60] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
      />

      {/* Center High-Fiving Pair */}
      <g transform="translate(548, 2)">
        {/* Tiny pulsing warm-gold high-five spark */}
        <motion.g
          style={{ transformOrigin: '52px 15px' }}
          animate={reduced ? undefined : { scale: [0.85, 1.24, 0.85], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M52 5V10" stroke={WARM_GOLD} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M43 9L46.5 12" stroke={ROYAL_BLUE} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M61 9L57.5 12" stroke={WARM_GOLD} strokeWidth={2.1} strokeLinecap="round" />
          <circle cx="52" cy="15" r="2.2" fill={WARM_GOLD} />
        </motion.g>

        {/* Left figure (Brand rep — pastel blue jacket) */}
        <circle cx="32" cy="24" r="6" fill="#FFFFFF" {...STROKE_PROPS} />
        <path d="M27 32L36 33L39 50H24L27 32Z" fill={PASTEL_BLUE} {...STROKE_PROPS} />
        {/* Raised high-five arm */}
        <path d="M36 34L49.5 16.5" {...STROKE_PROPS} strokeWidth={2} />
        {/* Back arm */}
        <path d="M26 35L19 44" {...STROKE_PROPS} strokeWidth={1.8} />
        {/* Legs */}
        <path d="M28 50L25 65" {...STROKE_PROPS} strokeWidth={1.9} />
        <path d="M35 50L38 65" {...STROKE_PROPS} strokeWidth={1.9} />

        {/* Right figure (Club lead — warm gold hoodie) */}
        <circle cx="72" cy="24" r="6" fill="#FFFFFF" {...STROKE_PROPS} />
        <path d="M68 33L77 32L80 50H65L68 33Z" fill={WARM_GOLD} fillOpacity={0.82} {...STROKE_PROPS} />
        {/* Raised high-five arm */}
        <path d="M68 34L54.5 16.5" {...STROKE_PROPS} strokeWidth={2} />
        {/* Back arm */}
        <path d="M78 35L85 44" {...STROKE_PROPS} strokeWidth={1.8} />
        {/* Legs */}
        <path d="M69 50L66 65" {...STROKE_PROPS} strokeWidth={1.9} />
        <path d="M76 50L79 65" {...STROKE_PROPS} strokeWidth={1.9} />
      </g>
    </svg>
  )
}
