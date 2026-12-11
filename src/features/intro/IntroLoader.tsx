import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export interface IntroLoaderProps {
  onComplete: () => void
}

const LEFT_CHARS = ['c', 'l', 'u', 'b']
const RIGHT_CHARS = ['f', 'o', 'l', 'i', 'o']

export function IntroLoader({ onComplete }: IntroLoaderProps) {
  const reduced = useReducedMotion()
  const [showSkip, setShowSkip] = useState(false)

  useEffect(() => {
    const skipTimer = window.setTimeout(() => {
      setShowSkip(true)
    }, reduced ? 0 : 400)

    const doneTimer = window.setTimeout(
      () => {
        onComplete()
      },
      reduced ? 450 : 2400,
    )

    return () => {
      window.clearTimeout(skipTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onComplete, reduced])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101426] text-[#F6F4EF] overflow-hidden select-none"
      initial={reduced ? { opacity: 0 } : { opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.25 : 0.32 } }}
      transition={{ duration: reduced ? 0.3 : 0.2 }}
    >
      {/* Vertical 1px seam line drawing top to bottom */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[rgba(246,244,239,0.18)] origin-top"
        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{
          duration: reduced ? 0.2 : 1.05,
          delay: reduced ? 0 : 0.15,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Centered wordmark split across the seam */}
      <div className="relative z-10 flex flex-col items-center px-6">
        <div
          className="flex items-baseline justify-center font-sf-display font-bold tracking-[-0.03em]"
          style={{ fontSize: 'clamp(3.15rem, 8vw, 5.75rem)', lineHeight: 1 }}
          aria-label="clubfolio"
        >
          {/* Left half: "club" slides inward from left */}
          <motion.span
            className="inline-flex pr-[0.02em]"
            initial={reduced ? { x: 0 } : { x: -28 }}
            animate={{ x: 0 }}
            transition={{
              duration: reduced ? 0.25 : 0.95,
              delay: reduced ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {LEFT_CHARS.map((char, index) => (
              <motion.span
                key={`left-${char}-${index}`}
                className="inline-block"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0.25 : 0.42,
                  delay: reduced ? 0 : 0.12 + index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>

          {/* Small folded-corner violet mark sitting cleanly at the seam */}
          <motion.svg
            width="14"
            height="18"
            viewBox="0 0 14 18"
            fill="none"
            aria-hidden="true"
            className="mx-1.5 self-center"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: reduced ? 0.2 : 0.45,
              delay: reduced ? 0 : 0.75,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <path d="M1 2H9.5L13 5.5V16H1V2Z" fill="#7565F5" />
            <path d="M9.5 2V5.5H13L9.5 2Z" fill="#101426" />
          </motion.svg>

          {/* Right half: "folio" slides inward from right */}
          <motion.span
            className="inline-flex pl-[0.02em]"
            initial={reduced ? { x: 0 } : { x: 28 }}
            animate={{ x: 0 }}
            transition={{
              duration: reduced ? 0.25 : 0.95,
              delay: reduced ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {RIGHT_CHARS.map((char, index) => (
              <motion.span
                key={`right-${char}-${index}`}
                className="inline-block"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0.25 : 0.42,
                  delay: reduced ? 0 : 0.28 + index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </div>

        {/* Tagline in SF Pro Rounded */}
        <motion.p
          className="cf-mono-label mt-5 text-center text-[#B5B3AC]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduced ? 0.25 : 0.55,
            delay: reduced ? 0 : 0.95,
          }}
        >
          Where Brands Meet Campus.
        </motion.p>
      </div>

      {/* Quiet Skip button after 400ms */}
      {showSkip && (
        <motion.button
          type="button"
          onClick={onComplete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 right-6 z-20 min-h-[44px] px-3 py-2 font-sf-rounded text-xs font-semibold uppercase tracking-[0.12em] text-[#B5B3AC] transition-colors hover:text-[#F6F4EF] cursor-pointer"
        >
          Skip
        </motion.button>
      )}

      {/* 1px progress line at bottom filling left to right */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 h-px bg-[rgba(246,244,239,0.12)]"
      >
        <motion.div
          className="h-full w-full origin-left bg-[#F6F4EF]/75"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: reduced ? 0.4 : 2.35,
            ease: 'linear',
          }}
        />
      </div>
    </motion.div>
  )
}
