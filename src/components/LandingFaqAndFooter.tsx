import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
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

export function LandingFaqAndFooter() {
  const reduced = useReducedMotion()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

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

      <footer className="relative z-10 border-t border-[#E5E5E5] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Column 1 — Brand Summary */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              aria-label="Clubfolio Home"
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <ClubfolioLogo
                variant="mark"
                className="h-9 w-9 shrink-0"
                decorative
              />
              <span className="font-sf-rounded text-base font-bold tracking-[0.04em] text-[#0A0A0A]">
                CLUBFOLIO
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#525252]">
              Two-sided campus collaboration marketplace connecting verified
              student committees with brands across Mumbai &amp; Navi Mumbai.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/clubfolio.in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Clubfolio on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/145603925/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Clubfolio on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2 — FOR COLLEGE CLUBS */}
          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A]">
              FOR COLLEGE CLUBS
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525252]">
              <li>
                <Link to="/club" className="transition-colors hover:text-[#0A0A0A]">
                  Explore Brand Offers
                </Link>
              </li>
              <li>
                <Link to="/club" className="transition-colors hover:text-[#0A0A0A]">
                  Submit Club Portfolio
                </Link>
              </li>
              <li>
                <Link to="/club" className="transition-colors hover:text-[#0A0A0A]">
                  Verified Brand Partners
                </Link>
              </li>
              <li>
                <Link
                  to="/sponsorship-policy"
                  className="transition-colors hover:text-[#0A0A0A]"
                >
                  Sponsorship Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — FOR BRANDS */}
          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A]">
              FOR BRANDS
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525252]">
              <li>
                <Link to="/brand" className="transition-colors hover:text-[#0A0A0A]">
                  Discover Student Clubs
                </Link>
              </li>
              <li>
                <Link to="/brand" className="transition-colors hover:text-[#0A0A0A]">
                  Post Brand Offer
                </Link>
              </li>
              <li>
                <Link to="/brand" className="transition-colors hover:text-[#0A0A0A]">
                  Campus Activations
                </Link>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={handleScrollToAbout}
                  className="transition-colors hover:text-[#0A0A0A]"
                >
                  How Clubfolio Works
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 — ACTIVE NETWORK */}
          <div className="lg:col-span-2">
            <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A]">
              ACTIVE NETWORK
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525252]">
              <li>Navi Mumbai</li>
              <li>Mumbai</li>
              <li>Thane &amp; MMR</li>
              <li>
                <a
                  href="mailto:contact@clubfolio.in"
                  className="text-[#1D4ED8] hover:underline"
                >
                  contact@clubfolio.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-Footer Legal Row */}
        <div className="border-t border-[#E5E5E5]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-[#525252] sm:flex-row sm:px-6 sm:text-left lg:px-8">
            <p>Clubfolio · Navi Mumbai, Maharashtra, India</p>
            <nav
              aria-label="Footer policies"
              className="flex flex-wrap items-center justify-center gap-4 sm:gap-6"
            >
              <Link to="/faq" className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline">
                FAQs
              </Link>
              <Link
                to="/privacy"
                className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
              >
                Terms of Service
              </Link>
              <Link
                to="/sponsorship-policy"
                className="whitespace-nowrap hover:text-[#0A0A0A] hover:underline"
              >
                Sponsorship Policy
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </>
  )
}
