import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { IllustrationProps } from './IllustrationProps'

export function BriefcaseTag({
  className,
  size = 64,
  accentColor = '#2563EB',
  strokeColor = 'currentColor',
  active = false,
}: IllustrationProps) {
  const reduced = useReducedMotion()

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Single flat accent shape: hanging tag */}
      <motion.path
        d="M44 37L52 45L47 50L39 42V37H44Z"
        fill={accentColor}
        initial={false}
        animate={
          reduced
            ? undefined
            : { rotate: active ? -4 : 0 }
        }
        style={{ transformOrigin: '42px 38px' }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Top handle */}
      <path
        d="M24 21V16C24 14.34 25.34 13 27 13H37C38.66 13 40 14.34 40 16V21"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Briefcase body */}
      <motion.rect
        x="10"
        y="21"
        width="44"
        height="30"
        rx="4"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={
          reduced
            ? undefined
            : { pathLength: active ? [0.35, 1] : 1 }
        }
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Flap divider and center clasp */}
      <path
        d="M10 32H54M29 30V35H35V30"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tag cord */}
      <path
        d="M42 32V37"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
