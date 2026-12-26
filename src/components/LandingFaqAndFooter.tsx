import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'

interface LandingFaqItem {
  question: string
  answer: string
}

const LANDING_FAQS: readonly LandingFaqItem[] = [
  {
    question: 'How does Clubfolio connect college clubs with brands?',
    answer:
      'Clubfolio operates as a dual-portal marketplace for Mumbai and Navi Mumbai campuses. Student committees showcase their club portfolios and upcoming fest requirements, while verified brands list sponsorship, stall, merchandise, and workshop opportunities so both sides can connect directly without cold-email dead ends.',
  },
  {
    question:
      'What types of brand collaborations can student committees find on Clubfolio?',
    answer:
      'Depending on active partner campaigns, committees can explore campus pop-up stalls, food and beverage counters, merchandise and giveaway partnerships, interactive student workshops, and event sponsorships tailored to their fest audience.',
  },
  {
    question: 'How do brands or startups list a campus collaboration offer?',
    answer:
      'Brands can enter through the Brand portal, browse active campus communities, or submit a collaboration brief specifying their target cities, deliverables, and campaign goals. Every listing is reviewed before going live to keep the marketplace credible.',
  },
  {
    question:
      'Can student clubs preserve their sponsorship history across annual committee handovers?',
    answer:
      'Yes. Each club profile serves as a structured digital portfolio preserving past event details, fest formats, and collaboration readiness online so incoming student leads can continue building brand relationships year after year.',
  },
  {
    question: 'Which cities and campuses does Clubfolio currently focus on?',
    answer:
      'Clubfolio is currently focused on building a verified, high-trust network across Mumbai, Navi Mumbai, and the wider Mumbai Metropolitan Region (MMR), connecting technical, cultural, and management student committees with relevant youth and consumer brands.',
  },
] as const

function formatIstClock(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return '--:--'
  }
}

export function LandingFaqAndFooter() {
  const reduced = useReducedMotion()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [istTime, setIstTime] = useState<string>(() => formatIstClock())

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setIstTime(formatIstClock())
    }, 15_000)
    return () => window.clearInterval(intervalId)
  }, [])

  const handleToggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
  }

  const handleScrollToAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const aboutTarget =
      document.getElementById('about') ??
      document.querySelector('[aria-labelledby="about-clubfolio-heading"]')
    if (aboutTarget) {
      e.preventDefault()
      aboutTarget.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <>
      <section
        aria-labelledby="landing-faq-heading"
        className="relative z-10 bg-[#FAFAFA] px-4 pb-14 sm:px-6 sm:pb-20 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <h2
            id="landing-faq-heading"
            className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#525252]"
          >
            FREQUENTLY ASKED QUESTIONS
          </h2>

          <div className="divide-y divide-[#E5E5E5] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openIndex === idx
              const buttonId = `landing-faq-trigger-${idx}`
              const panelId = `landing-faq-panel-${idx}`

              return (
                <div
                  key={item.question}
                  className="px-4 py-4 min-[375px]:px-6 sm:py-5"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-lg"
                  >
                    <span className="text-[15px] font-medium text-[#0A0A0A] sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-[#525252] transition-transform duration-200',
                        isOpen && 'rotate-180 text-[#0A0A0A]',
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={reduced ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{
                          duration: reduced ? 0 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="mt-2.5 text-sm leading-relaxed text-[#525252] sm:text-[15px]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/15 bg-[#0A0E17] text-[#FAFAFA]">
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
          {/* Upper Grid: wider left brand/email column + 3 compact link columns */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Left Column — Wordmark + Prominent Email + 1-line subtitle */}
            <div className="min-w-0 sm:col-span-2 lg:col-span-6">
              <Link
                to="/"
                aria-label="Clubfolio Home"
                className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E17]"
              >
                <ClubfolioLogo
                  variant="mark"
                  className="h-8 w-8 shrink-0"
                  decorative
                />
                <span className="font-sf-display text-sm font-extrabold uppercase tracking-[0.14em]">
                  <span className="text-[#FAFAFA]">CLUB</span>
                  <span className="text-[#3B82F6]">FOLIO</span>
                </span>
              </Link>

              <div className="mt-5">
                <a
                  href="mailto:contact@clubfolio.in"
                  style={{ fontSize: 'clamp(1.2rem, 2.9vw, 2.35rem)' }}
                  className="inline-block max-w-full break-all font-sf-display font-extrabold uppercase leading-[1.08] tracking-[-0.025em] text-[#FAFAFA] transition-colors hover:text-[#4B83FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E17] sm:break-normal"
                >
                  CONTACT@CLUBFOLIO.IN
                </a>
              </div>

              <p className="mt-3 max-w-md font-sf-text text-sm leading-relaxed text-[#A3A3A3]">
                Campus collaboration marketplace connecting verified student
                committees with brands across Mumbai &amp; Navi Mumbai.
              </p>
            </div>

            {/* Column 2 — PLATFORM */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
                PLATFORM
              </h3>
              <ul className="space-y-2.5 font-sf-text text-sm text-[#FAFAFA]/85">
                <li>
                  <Link
                    to="/"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/club"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Browse Brand Offers
                  </Link>
                </li>
                <li>
                  <Link
                    to="/?role=brand"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Brand Access
                  </Link>
                </li>
                <li>
                  <a
                    href="#about"
                    onClick={handleScrollToAbout}
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3 — POLICIES */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
                POLICIES
              </h3>
              <ul className="space-y-2.5 font-sf-text text-sm text-[#FAFAFA]/85">
                <li>
                  <Link
                    to="/faq"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    to="/sponsorship-policy"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Sponsorship Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4 — SOCIAL (real verified URLs only) */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
                SOCIAL
              </h3>
              <ul className="space-y-2.5 font-sf-text text-sm text-[#FAFAFA]/85">
                <li>
                  <a
                    href="https://www.instagram.com/clubfolio.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/145603925/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#4B83FF]"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Subtle Full-Width Hairline Divider */}
          <div className="mt-12 border-t border-white/15 sm:mt-16" />

          {/* Thin Metadata Row (strictly zero copyright symbols) */}
          <div className="flex flex-col items-start justify-between gap-3 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3] md:flex-row md:items-center">
            <p>2026 Clubfolio</p>

            <p className="inline-flex items-center gap-2 text-[#FAFAFA]/85">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#4B83FF] motion-reduce:animate-none"
              />
              <span className="tabular-nums">
                NAVI MUMBAI · {istTime} IST
              </span>
            </p>

            <p className="md:text-right">MAKE THE CONNECTION STRONGER.</p>
          </div>
        </div>

        {/* Giant Bottom Display Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative w-full select-none px-3 pt-4 pb-5 sm:px-6 sm:pt-6 sm:pb-8"
        >
          <p
            style={{ fontSize: 'clamp(2.6rem, 14.5vw, 14rem)' }}
            className="cf-footer-wordmark m-0 flex w-full items-baseline justify-center whitespace-nowrap text-center font-sf-display font-extrabold uppercase leading-[1.02] tracking-[-0.04em]"
          >
            <span className="cf-footer-outline">CLUB</span>
            <span className="text-[#3B82F6]">FOLIO</span>
          </p>
        </div>
      </footer>
    </>
  )
}
