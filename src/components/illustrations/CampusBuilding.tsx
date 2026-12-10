import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { IllustrationProps } from './IllustrationProps'

export function CampusBuilding({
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
      {/* Single flat accent shape: banner flag */}
      <motion.path
        d="M32 8H45L42 12.5L45 17H32V8Z"
        fill={accentColor}
        initial={false}
        animate={
          reduced
            ? undefined
            : { x: active ? 1.5 : 0 }
        }
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Flagpole */}
      <path
        d="M32 7V21"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pediment roof */}
      <motion.path
        d="M12 29L32 19L52 29H12Z"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={
          reduced
            ? undefined
            : { pathLength: active ? [0.25, 1] : 1 }
        }
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Main facade columns and base */}
      <path
        d="M15 29V51M24 29V51M40 29V51M49 29V51M9 51H55"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arched campus doorway */}
      <path
        d="M28 51V40C28 37.79 29.79 36 32 36C34.21 36 36 37.79 36 40V51"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
