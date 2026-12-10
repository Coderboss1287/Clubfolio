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
      reduced ? 450 : 2000,
    )

    return () => {
      window.clearTimeout(skipTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onComplete, reduced])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFFFF] text-[#0F172A] overflow-hidden select-none"
      initial={reduced ? { opacity: 0 } : { opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.2 : 0.25 } }}
      transition={{ duration: reduced ? 0.2 : 0.2 }}
    >
      {/* Vertical 1px hairline seam */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#E2E8F0] origin-top"
        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{
          duration: reduced ? 0.2 : 0.85,
          delay: reduced ? 0 : 0.1,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Centered wordmark */}
      <div className="relative z-10 flex flex-col items-center px-6">
        <div
          className="flex items-baseline justify-center font-sans font-semibold tracking-[-0.03em]"
          style={{ fontSize: 'clamp(2.5rem, 6.5vw, 4.5rem)', lineHeight: 1 }}
          aria-label="Clubfolio"
        >
          <motion.span
            className="inline-flex pr-[0.02em]"
            initial={reduced ? { x: 0 } : { x: -24 }}
            animate={{ x: 0 }}
            transition={{
              duration: reduced ? 0.2 : 0.75,
              delay: reduced ? 0 : 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {LEFT_CHARS.map((char, index) => (
              <motion.span
                key={`left-${char}-${index}`}
                className="inline-block"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0.2 : 0.35,
                  delay: reduced ? 0 : 0.1 + index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>

          {/* Cobalt folio mark */}
          <motion.svg
            width="14"
            height="18"
            viewBox="0 0 14 18"
            fill="none"
            aria-hidden="true"
            className="mx-1.5 self-center"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: reduced ? 0.2 : 0.35,
              delay: reduced ? 0 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <path d="M1 2H9.5L13 5.5V16H1V2Z" fill="#2563EB" />
            <path d="M9.5 2V5.5H13L9.5 2Z" fill="#FFFFFF" />
          </motion.svg>

          <motion.span
            className="inline-flex pl-[0.02em]"
            initial={reduced ? { x: 0 } : { x: 24 }}
            animate={{ x: 0 }}
            transition={{
              duration: reduced ? 0.2 : 0.75,
              delay: reduced ? 0 : 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {RIGHT_CHARS.map((char, index) => (
              <motion.span
                key={`right-${char}-${index}`}
                className="inline-block"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0.2 : 0.35,
                  delay: reduced ? 0 : 0.22 + index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </div>

        <motion.p
          className="cf-mono-label mt-4 text-center text-[#475569]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduced ? 0.2 : 0.45,
            delay: reduced ? 0 : 0.7,
          }}
        >
          Campus Sponsorship Directory
        </motion.p>
      </div>

      {showSkip && (
        <motion.button
          type="button"
          onClick={onComplete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-20 min-h-[40px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
        >
          Skip
        </motion.button>
      )}

      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 h-px bg-[#E2E8F0]"
      >
        <motion.div
          className="h-full w-full origin-left bg-[#2563EB]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: reduced ? 0.4 : 1.95,
            ease: 'linear',
          }}
        />
      </div>
    </motion.div>
  )
}
