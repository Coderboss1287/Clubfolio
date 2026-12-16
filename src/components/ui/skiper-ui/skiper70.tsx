import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { cn } from '../../../lib/cn'

export interface Skiper70TextRevealProps {
  paragraphs: readonly string[]
  eyebrow?: string
  className?: string
}

interface RevealWordProps {
  word: string
  progress: MotionValue<number>
  range: [number, number]
}

function RevealWord({ word, progress, range }: RevealWordProps) {
  const opacity = useTransform(progress, range, [0, 1])

  return (
    <span className="relative inline-block">
      <span className="text-[#D4D4D4]">{word}</span>
      <motion.span
        style={{ opacity }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-[#0A0A0A]"
      >
        {word}
      </motion.span>
    </span>
  )
}

export function TextBoxReveal({
  paragraphs,
  eyebrow,
  className,
}: Skiper70TextRevealProps) {
  const reduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.35', 'end 0.92'],
  })

  const rawTokens = paragraphs.map((paragraph) =>
    paragraph.trim().split(/\s+/).filter(Boolean),
  )
  const totalWords = Math.max(
    1,
    rawTokens.reduce((sum, words) => sum + words.length, 0),
  )
  const spreadWindow = Math.max(0.06, 2.2 / totalWords)

  const tokenizedParagraphs = rawTokens.map((words, pIdx) => {
    const offset = rawTokens
      .slice(0, pIdx)
      .reduce((sum, prevWords) => sum + prevWords.length, 0)
    return words.map((word, wIdx) => {
      const globalIdx = offset + wIdx
      const start = (globalIdx / totalWords) * (1 - spreadWindow)
      const end = Math.min(1, start + spreadWindow)
      return { word, start, end, isLast: wIdx === words.length - 1 }
    })
  })

  if (reduced) {
    return (
      <div
        className={cn(
          'mx-auto max-w-5xl bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8',
          className,
        )}
      >
        {eyebrow && (
          <p className="mb-6 font-sf-rounded text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
            {eyebrow}
          </p>
        )}
        <div className="space-y-6 sm:space-y-8">
          {paragraphs.map((paragraph, pIdx) => (
            <p
              key={`static-p-${pIdx}`}
              className="font-sf-display text-xl font-semibold leading-[1.38] tracking-tight text-[#0A0A0A] min-[375px]:text-2xl sm:text-3xl lg:text-[34px]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative min-h-[165vh] bg-white sm:min-h-[180vh] lg:min-h-[190vh]',
        className,
      )}
    >
      <div className="sticky top-0 flex min-h-[100svh] items-center bg-white py-12 sm:py-16">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          {eyebrow && (
            <p className="mb-6 font-sf-rounded text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
              {eyebrow}
            </p>
          )}
          <div className="space-y-6 sm:space-y-8">
            {tokenizedParagraphs.map((tokens, pIdx) => (
              <p
                key={`reveal-p-${pIdx}`}
                className="font-sf-display text-xl font-semibold leading-[1.38] tracking-tight min-[375px]:text-2xl sm:text-3xl lg:text-[34px]"
              >
                {tokens.map((token, wIdx) => (
                  <span key={`${pIdx}-${wIdx}-${token.word}`}>
                    <RevealWord
                      word={token.word}
                      progress={scrollYProgress}
                      range={[token.start, token.end]}
                    />
                    {token.isLast ? '' : ' '}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
