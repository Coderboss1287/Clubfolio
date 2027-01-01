import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type TouchEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

const AUTO_ADVANCE_MS = 6500

interface AboutSlide {
  id: string
  indexLabel: string
  eyebrow: string
  headline: string
  subtext: string
  kineticTop: string
  kineticBottom: string
  theme: 'cream' | 'charcoal' | 'blue'
}

const SLIDES: readonly AboutSlide[] = [
  {
    id: 'problem',
    indexLabel: '01',
    eyebrow: '01 / ABOUT CLUBFOLIO',
    headline: 'Built for campuses. Backed by real brands.',
    subtext:
      'Turning scattered DMs, cold emails, and fest ideas into verified collaborations across Mumbai & Navi Mumbai.',
    kineticTop: 'CAMPUS',
    kineticBottom: 'DIRECT',
    theme: 'cream',
  },
  {
    id: 'two-sides',
    indexLabel: '02',
    eyebrow: '02 / TWO SIDES, ONE PLATFORM',
    headline: 'Pass the torch without losing the flame.',
    subtext:
      'Keeping club portfolios alive across batches while giving brands direct, verified access to high-energy college fests.',
    kineticTop: 'LEGACY',
    kineticBottom: 'ACCESS',
    theme: 'charcoal',
  },
  {
    id: 'mission',
    indexLabel: '03',
    eyebrow: '03 / ZERO MIDDLEMEN',
    headline: 'Less chasing sponsors. More building fests.',
    subtext:
      'Transparent deliverables, structured discovery, and collaborations that actually happen.',
    kineticTop: 'BUILD',
    kineticBottom: 'FASTER',
    theme: 'blue',
  },
] as const

const THEME_STYLES: Record<
  AboutSlide['theme'],
  {
    sectionBg: string
    eyebrow: string
    headline: string
    subtext: string
    cta: string
    arrowBtn: string
    counterActive: string
    counterMuted: string
    trackBg: string
    trackFill: string
    divider: string
    kineticText: string
    kineticStroke: string
    accentBar: string
    accentRule: string
    gridColor: string
    crosshair: string
  }
> = {
  cream: {
    sectionBg: 'bg-[#F6F5F0] text-[#0F172A]',
    eyebrow: 'text-[#1D4ED8]',
    headline: 'text-[#0F172A]',
    subtext: 'text-[#334155]',
    cta: 'bg-[#1D4ED8] text-[#FFFFFF] hover:bg-[#0F172A] focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-[#F6F5F0]',
    arrowBtn:
      'border-[#0F172A]/20 text-[#0F172A] hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-[#FFFFFF] focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-[#F6F5F0]',
    counterActive: 'text-[#0F172A]',
    counterMuted: 'text-[#64748B]',
    trackBg: 'bg-[#0F172A]/15',
    trackFill: 'bg-[#1D4ED8]',
    divider: 'border-[#0F172A]/12',
    kineticText: 'text-[#0F172A]/[0.055]',
    kineticStroke: 'rgba(29, 78, 216, 0.14)',
    accentBar: 'bg-[#1D4ED8]',
    accentRule: 'bg-[#1D4ED8]/22',
    gridColor: 'rgba(29, 78, 216, 0.085)',
    crosshair: 'text-[#1D4ED8]/45',
  },
  charcoal: {
    sectionBg: 'bg-[#0F172A] text-[#FFFFFF]',
    eyebrow: 'text-[#60A5FA]',
    headline: 'text-[#FFFFFF]',
    subtext: 'text-[#CBD5E1]',
    cta: 'bg-[#FFFFFF] text-[#0F172A] hover:bg-[#1D4ED8] hover:text-[#FFFFFF] focus-visible:ring-[#60A5FA] focus-visible:ring-offset-[#0F172A]',
    arrowBtn:
      'border-white/25 text-[#FFFFFF] hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-[#FFFFFF] focus-visible:ring-[#60A5FA] focus-visible:ring-offset-[#0F172A]',
    counterActive: 'text-[#FFFFFF]',
    counterMuted: 'text-[#94A3B8]',
    trackBg: 'bg-white/20',
    trackFill: 'bg-[#3B82F6]',
    divider: 'border-white/12',
    kineticText: 'text-white/[0.06]',
    kineticStroke: 'rgba(59, 130, 246, 0.30)',
    accentBar: 'bg-[#2563EB]',
    accentRule: 'bg-[#3B82F6]/35',
    gridColor: 'rgba(255, 255, 255, 0.06)',
    crosshair: 'text-[#60A5FA]/55',
  },
  blue: {
    sectionBg: 'bg-[#1D4ED8] text-[#FFFFFF]',
    eyebrow: 'text-white/85',
    headline: 'text-[#FFFFFF]',
    subtext: 'text-white/88',
    cta: 'bg-[#FFFFFF] text-[#1D4ED8] hover:bg-[#0F172A] hover:text-[#FFFFFF] focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-[#1D4ED8]',
    arrowBtn:
      'border-white/35 text-[#FFFFFF] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1D4ED8] focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-[#1D4ED8]',
    counterActive: 'text-[#FFFFFF]',
    counterMuted: 'text-white/65',
    trackBg: 'bg-white/25',
    trackFill: 'bg-[#FFFFFF]',
    divider: 'border-white/18',
    kineticText: 'text-white/[0.095]',
    kineticStroke: 'rgba(255, 255, 255, 0.24)',
    accentBar: 'bg-[#FFFFFF]',
    accentRule: 'bg-white/30',
    gridColor: 'rgba(255, 255, 255, 0.10)',
    crosshair: 'text-white/55',
  },
}

const SLIDE_EASE = [0.22, 1, 0.36, 1] as const

export function AboutClubfolioSection() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const timerStartRef = useRef<number>(0)
  const remainingMsRef = useRef<number>(AUTO_ADVANCE_MS)

  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const totalSlides = SLIDES.length
  const slide = SLIDES[activeIndex]
  const styles = THEME_STYLES[slide.theme]
  const isPaused = isHovered || isFocused || reduced

  const goToSlide = useCallback(
    (nextIndex: number, dir: number, announce = true) => {
      const wrapped = ((nextIndex % totalSlides) + totalSlides) % totalSlides
      setDirection(dir)
      setActiveIndex(wrapped)
      remainingMsRef.current = AUTO_ADVANCE_MS
      timerStartRef.current = Date.now()
      if (announce) {
        const target = SLIDES[wrapped]
        setAnnouncement(
          `Slide ${target.indexLabel} of 0${totalSlides}: ${target.headline}`,
        )
      }
    },
    [totalSlides],
  )

  const handleNext = useCallback(
    (announce = true) => goToSlide(activeIndex + 1, 1, announce),
    [activeIndex, goToSlide],
  )

  const handlePrev = useCallback(
    (announce = true) => goToSlide(activeIndex - 1, -1, announce),
    [activeIndex, goToSlide],
  )

  // Auto-advance timer with exact pause/resume on hover & focus.
  useEffect(() => {
    if (isPaused) return

    timerStartRef.current = Date.now()
    const timeoutId = window.setTimeout(() => {
      remainingMsRef.current = AUTO_ADVANCE_MS
      setDirection(1)
      setActiveIndex((prev) => (prev + 1) % totalSlides)
    }, Math.max(120, remainingMsRef.current))

    return () => {
      window.clearTimeout(timeoutId)
      const elapsed = Date.now() - timerStartRef.current
      if (elapsed > 0 && elapsed < remainingMsRef.current) {
        remainingMsRef.current = Math.max(120, remainingMsRef.current - elapsed)
      }
    }
  }, [activeIndex, isPaused, totalSlides])

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (reduced || !sectionRef.current) return
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) {
      return
    }
    const rect = sectionRef.current.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const px = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const py = ((event.clientY - rect.top) / rect.height) * 2 - 1
    sectionRef.current.style.setProperty('--cf-px', px.toFixed(3))
    sectionRef.current.style.setProperty('--cf-py', py.toFixed(3))
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    if (!sectionRef.current) return
    sectionRef.current.style.setProperty('--cf-px', '0')
    sectionRef.current.style.setProperty('--cf-py', '0')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      handleNext(true)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      handlePrev(true)
    }
  }

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0]
    if (!touch) return
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    setIsHovered(true)
  }

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current
    const touch = event.changedTouches[0]
    touchStartRef.current = null
    setIsHovered(false)
    if (!start || !touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNext(true)
      } else {
        handlePrev(true)
      }
    }
  }

  return (
    <section
      ref={sectionRef}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby="about-clubfolio-heading"
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false)
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={cn(
        'relative z-10 flex min-h-[75vh] w-full flex-col justify-between overflow-hidden transition-colors duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#1D4ED8] md:min-h-[82vh]',
        styles.sectionBg,
      )}
    >
      {/* Screen-reader announcement for manual slide switches */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      {/* Architectural Line Grid Layer (subtle mouse parallax) */}
      <div
        aria-hidden="true"
        className="cf-about-parallax pointer-events-none absolute -inset-6"
        style={{
          ['--cf-parallax-x' as string]: '10px',
          ['--cf-parallax-y' as string]: '8px',
          backgroundImage: `linear-gradient(to right, ${styles.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${styles.gridColor} 1px, transparent 1px)`,
          backgroundSize: '84px 84px',
        }}
      />

      {/* Sharp Editorial Diagonal Geometry & Accent Planes (per-slide motif) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="cf-about-parallax absolute inset-0"
          style={{
            ['--cf-parallax-x' as string]: '-18px',
            ['--cf-parallax-y' as string]: '12px',
          }}
        >
          {slide.theme === 'cream' && (
            <>
              <div className="absolute top-0 right-[14%] h-full w-px bg-[#1D4ED8]/15" />
              <div
                className={cn(
                  'absolute -top-12 right-[14%] h-[135%] w-[2px] origin-top -rotate-[14deg] transition-colors duration-500',
                  styles.accentRule,
                )}
              />
              <div
                className={cn(
                  'absolute top-1/2 right-0 h-[3px] w-[38%] -translate-y-1/2 transition-colors duration-500',
                  styles.accentBar,
                )}
              />
              <div className="absolute bottom-0 left-0 h-2 w-28 bg-[#1D4ED8] sm:w-44" />
            </>
          )}

          {slide.theme === 'charcoal' && (
            <>
              <div className="absolute top-0 right-[10%] h-full w-10 bg-[#2563EB]/20 sm:w-20" />
              <div className="absolute top-0 right-[10%] h-full w-[3px] bg-[#3B82F6]" />
              <div
                className={cn(
                  'absolute -bottom-24 left-[58%] h-[150%] w-[2px] origin-bottom rotate-[18deg]',
                  styles.accentRule,
                )}
              />
              <div className="absolute top-0 left-0 h-[3px] w-40 bg-[#2563EB] sm:w-72" />
            </>
          )}

          {slide.theme === 'blue' && (
            <>
              <div className="absolute -top-16 right-[18%] h-[140%] w-px rotate-[22deg] bg-white/25" />
              <div className="absolute -top-16 right-[12%] h-[140%] w-8 rotate-[22deg] bg-white/[0.08] sm:w-14" />
              <div className="absolute bottom-[28%] right-0 h-px w-[52%] bg-white/30" />
              <div className="absolute top-0 right-0 h-3 w-36 bg-[#FFFFFF] sm:w-56" />
            </>
          )}
        </div>
      </div>

      {/* Oversized Kinetic Background Typography (smooth horizontal shift + light parallax) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-between overflow-hidden select-none py-6 sm:py-8"
      >
        <div
          className="cf-about-parallax -mx-4 whitespace-nowrap"
          style={{
            ['--cf-parallax-x' as string]: '-28px',
            ['--cf-parallax-y' as string]: '-12px',
          }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.p
              key={`${slide.id}-bg-top`}
              custom={direction}
              initial={
                reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 90 : -90 }
              }
              animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -90 : 90 }
              }
              transition={{ duration: reduced ? 0.15 : 0.65, ease: SLIDE_EASE }}
              style={{ fontSize: 'clamp(5.25rem, 19vw, 17rem)' }}
              className={cn(
                'font-sf-display font-extrabold uppercase leading-[0.82] tracking-[-0.05em]',
                styles.kineticText,
              )}
            >
              {slide.kineticTop}
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          className="cf-about-parallax -mx-4 flex justify-end whitespace-nowrap"
          style={{
            ['--cf-parallax-x' as string]: '24px',
            ['--cf-parallax-y' as string]: '10px',
          }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.p
              key={`${slide.id}-bg-bottom`}
              custom={direction}
              initial={
                reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -90 : 90 }
              }
              animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 90 : -90 }
              }
              transition={{ duration: reduced ? 0.15 : 0.65, ease: SLIDE_EASE }}
              style={{
                fontSize: 'clamp(5.25rem, 19vw, 17rem)',
                color: 'transparent',
                WebkitTextStroke: `1.5px ${styles.kineticStroke}`,
              }}
              className="font-sf-display font-extrabold uppercase leading-[0.84] tracking-[-0.05em]"
            >
              {slide.kineticBottom}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Architectural Registration Marks */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] sm:px-6 sm:pt-8 lg:px-8',
          styles.crosshair,
        )}
      >
        <span>+ CF / EDITORIAL</span>
        <span className="hidden sm:inline">MUMBAI &amp; NAVI MUMBAI +</span>
      </div>

      {/* Main Slide Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={slide.id}
            custom={direction}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slide.indexLabel} of 0${totalSlides}`}
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 44 : -44 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={
              reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -44 : 44 }
            }
            transition={{ duration: reduced ? 0.16 : 0.45, ease: SLIDE_EASE }}
            className="grid w-full grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <div className="min-w-0 lg:col-span-9">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn('h-[2px] w-8 shrink-0', styles.accentBar)}
                />
                <p
                  className={cn(
                    'font-mono text-xs font-semibold uppercase tracking-[0.2em]',
                    styles.eyebrow,
                  )}
                >
                  {slide.eyebrow}
                </p>
              </div>

              <h2
                id="about-clubfolio-heading"
                style={{ fontSize: 'clamp(2.2rem, 6.2vw, 5.25rem)' }}
                className={cn(
                  'mt-5 max-w-4xl font-sf-display font-extrabold leading-[0.98] tracking-[-0.04em] sm:mt-6',
                  styles.headline,
                )}
              >
                {slide.headline}
              </h2>

              <p
                className={cn(
                  'mt-5 max-w-2xl font-sf-text text-base leading-relaxed sm:mt-7 sm:text-lg lg:text-xl',
                  styles.subtext,
                )}
              >
                {slide.subtext}
              </p>

              <div className="mt-8 sm:mt-10">
                <Link
                  to="/how-it-works"
                  className={cn(
                    'group inline-flex min-h-[50px] items-center gap-3 whitespace-nowrap rounded-sm px-6 py-3.5 font-sf-rounded text-sm font-bold tracking-[0.01em] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:px-7 sm:text-[15px]',
                    styles.cta,
                  )}
                >
                  <span>How Clubfolio Works</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Desktop Oversized Numeral Index */}
            <div
              aria-hidden="true"
              className="hidden select-none justify-end lg:col-span-3 lg:flex"
            >
              <span
                style={{ fontSize: 'clamp(5.5rem, 9vw, 8.5rem)' }}
                className={cn(
                  'font-mono font-light leading-none tracking-[-0.06em] opacity-80',
                  styles.eyebrow,
                )}
              >
                {slide.indexLabel}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls & Progress Rail */}
      <div
        className={cn(
          'relative z-10 w-full border-t transition-colors duration-500',
          styles.divider,
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-6 lg:px-8">
          {/* Counter + Segmented Hairline Progress Indicator */}
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
            <div className="flex shrink-0 items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] tabular-nums">
              <span className={styles.counterActive}>{slide.indexLabel}</span>
              <span className={styles.counterMuted} aria-hidden="true">
                —
              </span>
              <span className={styles.counterMuted}>0{totalSlides}</span>
            </div>

            <div
              role="tablist"
              aria-label="About Clubfolio slides"
              className="flex min-w-0 max-w-sm flex-1 items-center gap-2"
            >
              {SLIDES.map((item, idx) => {
                const isActive = idx === activeIndex
                const isPast = idx < activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to slide ${item.indexLabel}: ${item.headline}`}
                    onClick={() =>
                      goToSlide(idx, idx >= activeIndex ? 1 : -1, true)
                    }
                    className="group flex h-8 flex-1 cursor-pointer items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    <span
                      className={cn(
                        'relative block h-[2px] w-full overflow-hidden transition-all duration-200 group-hover:h-[3px]',
                        styles.trackBg,
                      )}
                    >
                      {isPast && (
                        <span
                          className={cn('block h-full w-full', styles.trackFill)}
                        />
                      )}
                      {isActive && (
                        <span
                          key={`progress-${slide.id}`}
                          className={cn(
                            'cf-about-progress-bar block h-full w-full origin-left',
                            styles.trackFill,
                          )}
                          style={{
                            animationDuration: `${AUTO_ADVANCE_MS}ms`,
                            animationPlayState: isPaused ? 'paused' : 'running',
                            transform: reduced ? 'scaleX(1)' : undefined,
                          }}
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Left / Right Minimal Arrow Controls */}
          <div className="flex shrink-0 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => handlePrev(true)}
              aria-label="Previous slide"
              className={cn(
                'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                styles.arrowBtn,
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleNext(true)}
              aria-label="Next slide"
              className={cn(
                'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                styles.arrowBtn,
              )}
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
