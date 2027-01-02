import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'

export interface IntroSplashProps {
  onComplete: () => void
  instantHandover?: boolean
}

const INTRO_HOLD_MS = 2200
const HANDOVER_HOLD_MS = 1750
const REDUCED_HOLD_MS = 320
const FADE_DURATION_MS = 450

export function IntroSplash({
  onComplete,
  instantHandover = false,
}: IntroSplashProps) {
  const reduced = useReducedMotion()
  const [fadingOut, setFadingOut] = useState(false)
  const completedRef = useRef(false)
  const fadeTimerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)

  const beginFadeOut = useCallback(
    (immediate = false) => {
      if (completedRef.current) return
      completedRef.current = true

      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current)
        fadeTimerRef.current = null
      }

      if (instantHandover) {
        onComplete()
        return
      }

      setFadingOut(true)
      exitTimerRef.current = window.setTimeout(
        () => {
          onComplete()
        },
        immediate ? 180 : FADE_DURATION_MS,
      )
    },
    [instantHandover, onComplete],
  )

  useEffect(() => {
    const holdDuration = reduced
      ? REDUCED_HOLD_MS
      : instantHandover
        ? HANDOVER_HOLD_MS
        : INTRO_HOLD_MS
    fadeTimerRef.current = window.setTimeout(() => {
      beginFadeOut(false)
    }, holdDuration)

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current)
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [beginFadeOut, instantHandover, reduced])

  return (
    <div
      role="presentation"
      onClick={() => beginFadeOut(true)}
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center bg-[#FFFFFF] transition-[opacity,background-color] duration-[450ms] ease-out dark:bg-[#0B0F17]',
        fadingOut ? 'pointer-events-none opacity-0' : 'cursor-pointer opacity-100',
      )}
    >
      <motion.div
        layoutId={instantHandover ? 'clubfolio-hero-logo' : undefined}
        className="mx-auto h-auto w-[210px] max-w-[70vw] sm:w-[260px] md:w-[280px]"
      >
        <ClubfolioLogo animateCArrow={true} interactiveMark={false} />
      </motion.div>
    </div>
  )
}
