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
    sideArrowBtn: string
    counterActive: string
    counterMuted: string
    trackBg: string
    trackFill: string
    divider: string
    kineticColor: string
    kineticStroke: string
    accentBar: string
    accentRule: string
    gridColor: string
    crosshair: string
  }
> = {
  cream: {
    sectionBg:
      'bg-[#F6F5F0] text-[#0F172A] dark:bg-[#111827] dark:text-[#F8FAFC]',
    eyebrow: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    headline: 'text-[#0F172A] dark:text-[#F8FAFC]',
    subtext: 'text-[#334155] dark:text-[#94A3B8]',
    cta: 'bg-[#1D4ED8] text-[#FFFFFF] hover:bg-[#0F172A] focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-[#F6F5F0] dark:bg-[#2563EB] dark:hover:bg-[#FFFFFF] dark:hover:text-[#0F172A] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#111827]',
    arrowBtn:
      'border-[#0F172A]/20 text-[#0F172A] hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-[#FFFFFF] focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-[#F6F5F0] dark:border-white/25 dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:bg-[#2563EB] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#111827]',
    sideArrowBtn:
      'border-[#0F172A]/18 bg-[#F6F5F0]/80 text-[#0F172A] hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-[#FFFFFF] focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-[#F6F5F0] dark:border-white/22 dark:bg-[#111827]/80 dark:text-[#F8FAFC] dark:hover:border-[#3B82F6] dark:hover:bg-[#2563EB] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#111827]',
    counterActive: 'text-[#0F172A] dark:text-[#F8FAFC]',
    counterMuted: 'text-[#64748B] dark:text-[#94A3B8]',
    trackBg: 'bg-[#0F172A]/15 dark:bg-white/20',
    trackFill: 'bg-[#1D4ED8] dark:bg-[#3B82F6]',
    divider: 'border-[#0F172A]/12 dark:border-white/12',
    kineticColor: 'text-[#0F172A] dark:text-[#FFFFFF]',
    kineticStroke: '#1D4ED8',
    accentBar: 'bg-[#1D4ED8] dark:bg-[#3B82F6]',
    accentRule: 'bg-[#1D4ED8]/22 dark:bg-[#3B82F6]/30',
    gridColor: 'rgba(29, 78, 216, 0.085)',
    crosshair: 'text-[#1D4ED8]/45 dark:text-[#60A5FA]/55',
  },
  charcoal: {
    sectionBg: 'bg-[#0F172A] text-[#FFFFFF]',
    eyebrow: 'text-[#60A5FA]',
    headline: 'text-[#FFFFFF]',
    subtext: 'text-[#CBD5E1]',
    cta: 'bg-[#FFFFFF] text-[#0F172A] hover:bg-[#1D4ED8] hover:text-[#FFFFFF] focus-visible:ring-[#60A5FA] focus-visible:ring-offset-[#0F172A]',
    arrowBtn:
      'border-white/25 text-[#FFFFFF] hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-[#FFFFFF] focus-visible:ring-[#60A5FA] focus-visible:ring-offset-[#0F172A]',
    sideArrowBtn:
      'border-white/22 bg-[#0F172A]/75 text-[#FFFFFF] hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-[#FFFFFF] focus-visible:ring-[#60A5FA] focus-visible:ring-offset-[#0F172A]',
    counterActive: 'text-[#FFFFFF]',
    counterMuted: 'text-[#94A3B8]',
    trackBg: 'bg-white/20',
    trackFill: 'bg-[#3B82F6]',
    divider: 'border-white/12',
    kineticColor: 'text-[#FFFFFF]',
    kineticStroke: '#3B82F6',
    accentBar: 'bg-[#2563EB]',
    accentRule: 'bg-[#3B82F6]/35',
    gridColor: 'rgba(255, 255, 255, 0.06)',
    crosshair: 'text-[#60A5FA]/55',
  },
  blue: {
    sectionBg: 'bg-[#1D4ED8] text-[#FFFFFF]',
    eyebrow: 'text-white/85',
    headline: 'text-[#FFFFFF]',
    subtext: 'text-white/90',
    cta: 'bg-[#FFFFFF] text-[#1D4ED8] hover:bg-[#0F172A] hover:text-[#FFFFFF] focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-[#1D4ED8]',
    arrowBtn:
      'border-white/35 text-[#FFFFFF] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1D4ED8] focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-[#1D4ED8]',
    sideArrowBtn:
      'border-white/30 bg-[#1D4ED8]/75 text-[#FFFFFF] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1D4ED8] focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-[#1D4ED8]',
    counterActive: 'text-[#FFFFFF]',
    counterMuted: 'text-white/65',
    trackBg: 'bg-white/25',
    trackFill: 'bg-[#FFFFFF]',
    divider: 'border-white/18',
    kineticColor: 'text-[#FFFFFF]',
    kineticStroke: '#FFFFFF',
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
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.15) {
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
        'relative isolate z-10 flex min-h-[520px] w-full touch-pan-y flex-col justify-between overflow-hidden transition-colors duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#1D4ED8] sm:min-h-[600px] lg:min-h-[80vh]',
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
        className="cf-about-parallax pointer-events-none absolute -inset-6 z-0 select-none"
        style={{
          ['--cf-parallax-x' as string]: '10px',
          ['--cf-parallax-y' as string]: '8px',
          backgroundImage: `linear-gradient(to right, ${styles.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${styles.gridColor} 1px, transparent 1px)`,
          backgroundSize: '84px 84px',
        }}
      />

      {/* Sharp Editorial Diagonal Geometry & Accent Planes (per-slide motif) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden">
        <div
          className="cf-about-parallax absolute inset-0"
          style={{
            ['--cf-parallax-x' as string]: '-18px',
            ['--cf-parallax-y' as string]: '12px',
          }}
        >
          {slide.theme === 'cream' && (
            <>
              <div className="absolute top-0 right-[14%] hidden h-full w-px bg-[#1D4ED8]/15 sm:block" />
              <div
                className={cn(
                  'absolute -top-12 right-[14%] h-[135%] w-[2px] origin-top -rotate-[14deg] transition-colors duration-500',
                  styles.accentRule,
                )}
              />
              <div
                className={cn(
                  'absolute top-1/2 right-0 hidden h-[3px] w-[32%] -translate-y-1/2 transition-colors duration-500 md:block lg:w-[38%]',
                  styles.accentBar,
                )}
              />
              <div className="absolute bottom-0 left-0 h-1.5 w-24 bg-[#1D4ED8] sm:h-2 sm:w-44" />
            </>
          )}

          {slide.theme === 'charcoal' && (
            <>
              <div className="absolute top-0 right-[8%] h-full w-6 bg-[#2563EB]/20 sm:right-[10%] sm:w-12 lg:w-20" />
              <div className="absolute top-0 right-[8%] h-full w-[2px] bg-[#3B82F6] sm:right-[10%] sm:w-[3px]" />
              <div
                className={cn(
                  'absolute -bottom-24 left-[58%] h-[150%] w-[2px] origin-bottom rotate-[18deg]',
                  styles.accentRule,
                )}
              />
              <div className="absolute top-0 left-0 h-[3px] w-28 bg-[#2563EB] sm:w-52 lg:w-72" />
            </>
          )}

          {slide.theme === 'blue' && (
            <>
              <div className="absolute -top-16 right-[18%] h-[140%] w-px rotate-[22deg] bg-white/25" />
              <div className="absolute -top-16 right-[12%] h-[140%] w-6 rotate-[22deg] bg-white/[0.08] sm:w-10 lg:w-14" />
              <div className="absolute bottom-[28%] right-0 hidden h-px w-[46%] bg-white/30 md:block lg:w-[52%]" />
              <div className="absolute top-0 right-0 h-2.5 w-28 bg-[#FFFFFF] sm:h-3 sm:w-56" />
            </>
          )}
        </div>
      </div>

      {/* Oversized Kinetic Background Typography (strictly z-0 behind content, locked watermark opacity on outer wrapper so Framer Motion never forces opacity: 1) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-between overflow-hidden select-none py-6 sm:py-8"
      >
        <div className="opacity-[0.045] md:opacity-[0.06]">
          <div
            className="cf-about-parallax -mx-3 whitespace-nowrap sm:-mx-4"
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
                  reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 70 : -70 }
                }
                animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={
                  reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -70 : 70 }
                }
                transition={{ duration: reduced ? 0.15 : 0.65, ease: SLIDE_EASE }}
                className={cn(
                  'pointer-events-none select-none font-sf-display text-[22vw] font-extrabold uppercase leading-[0.84] tracking-[-0.05em] md:text-[16vw]',
                  styles.kineticColor,
                )}
              >
                {slide.kineticTop}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <div className="opacity-[0.12] md:opacity-[0.16]">
          <div
            className="cf-about-parallax -mx-3 flex justify-end whitespace-nowrap sm:-mx-4"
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
                  reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -70 : 70 }
                }
                animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={
                  reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 70 : -70 }
                }
                transition={{ duration: reduced ? 0.15 : 0.65, ease: SLIDE_EASE }}
                style={{
                  color: 'transparent',
                  WebkitTextStroke: `1.5px ${styles.kineticStroke}`,
                }}
                className="pointer-events-none select-none font-sf-display text-[22vw] font-extrabold uppercase leading-[0.86] tracking-[-0.05em] md:text-[16vw]"
              >
                {slide.kineticBottom}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Architectural Registration Marks */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-6 font-mono text-[10px] uppercase tracking-[0.18em] sm:px-8 sm:pt-8 md:px-12 md:text-[11px] lg:px-16',
          styles.crosshair,
        )}
      >
        <span>+ CF / EDITORIAL</span>
        <span className="hidden sm:inline">MUMBAI &amp; NAVI MUMBAI +</span>
      </div>

      {/* Desktop Left / Right Side Arrow Buttons (hidden below lg — mobile uses bottom bar) */}
      <button
        type="button"
        onClick={() => handlePrev(true)}
        aria-label="Previous slide"
        className={cn(
          'absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:inline-flex xl:left-6',
          styles.sideArrowBtn,
        )}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => handleNext(true)}
        aria-label="Next slide"
        className={cn(
          'absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:inline-flex xl:right-6',
          styles.sideArrowBtn,
        )}
      >
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Main Slide Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-14 sm:px-8 sm:py-16 md:px-12 md:py-24 lg:px-20 xl:px-24 2xl:px-16">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={slide.id}
            custom={direction}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slide.indexLabel} of 0${totalSlides}`}
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 36 : -36 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={
              reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -36 : 36 }
            }
            transition={{ duration: reduced ? 0.16 : 0.45, ease: SLIDE_EASE }}
            className="grid w-full grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-10"
          >
            <div className="min-w-0 lg:col-span-9">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span
                  aria-hidden="true"
                  className={cn('h-[2px] w-6 shrink-0 sm:w-8', styles.accentBar)}
                />
                <p
                  className={cn(
                    'font-mono text-[11px] font-semibold uppercase tracking-[0.18em] sm:text-xs sm:tracking-[0.2em]',
                    styles.eyebrow,
                  )}
                >
                  {slide.eyebrow}
                </p>
              </div>

              <h2
                id="about-clubfolio-heading"
                className={cn(
                  'mt-4 max-w-[95%] font-sf-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:mt-5 sm:max-w-3xl sm:text-4xl sm:leading-tight md:text-6xl md:leading-[1.03] lg:max-w-4xl lg:text-7xl lg:leading-[0.98]',
                  styles.headline,
                )}
              >
                {slide.headline}
              </h2>

              <p
                className={cn(
                  'mt-4 max-w-[90%] font-sf-text text-sm leading-relaxed sm:mt-6 sm:max-w-xl sm:text-base md:text-lg',
                  styles.subtext,
                )}
              >
                {slide.subtext}
              </p>

              <div className="mt-7 sm:mt-9">
                <Link
                  to="/how-it-works"
                  className={cn(
                    'group inline-flex min-h-[44px] w-auto items-center justify-center gap-2.5 whitespace-nowrap rounded-sm px-5 py-3 font-sf-rounded text-sm font-bold tracking-[0.01em] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:min-h-[50px] sm:px-7 sm:py-3.5 sm:text-[15px]',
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
                className={cn(
                  'font-mono text-7xl font-light leading-none tracking-[-0.06em] opacity-80 xl:text-8xl',
                  styles.eyebrow,
                )}
              >
                {slide.indexLabel}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Progress Rail (Single Row: arrows sit here cleanly on < lg, side-mounted on >= lg) */}
      <div
        className={cn(
          'relative z-10 w-full border-t transition-colors duration-500',
          styles.divider,
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:gap-6 sm:px-8 sm:py-5 md:px-12 lg:px-16 lg:py-6">
          {/* Counter + Segmented Hairline Progress Indicator */}
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] tabular-nums sm:gap-2 sm:text-xs sm:tracking-[0.16em]">
              <span className={styles.counterActive}>{slide.indexLabel}</span>
              <span className={styles.counterMuted} aria-hidden="true">
                —
              </span>
              <span className={styles.counterMuted}>0{totalSlides}</span>
            </div>

            <div
              role="tablist"
              aria-label="About Clubfolio slides"
              className="flex min-w-0 max-w-sm flex-1 items-center gap-1.5 sm:gap-2"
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
                    className="group flex h-11 min-h-[44px] flex-1 cursor-pointer items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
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

          {/* Mobile & Tablet Single-Row Arrow Controls (< lg) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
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
