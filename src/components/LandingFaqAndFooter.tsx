import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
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

  return (
    <>
      <section
        aria-labelledby="landing-faq-heading"
        className="relative z-10 bg-[#FAFAFA] px-4 pb-14 transition-colors duration-300 dark:bg-[#0B0F17] sm:px-6 sm:pb-20 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <h2
            id="landing-faq-heading"
            className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#525252] dark:text-[#94A3B8]"
          >
            FREQUENTLY ASKED QUESTIONS
          </h2>

          <div className="divide-y divide-[#E5E5E5] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors duration-300 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#141B26]">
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
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#141B26]"
                  >
                    <span className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-[#525252] transition-transform duration-200 dark:text-[#94A3B8]',
                        isOpen && 'rotate-180 text-[#0A0A0A] dark:text-[#F8FAFC]',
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
                        <p className="mt-2.5 text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8] sm:text-[15px]">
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

      <footer className="relative z-10 border-t border-[rgba(15,23,42,0.08)] bg-[#F6F5F0] text-[#0F172A] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B] dark:text-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
          {/* Top CTA Invitation Band */}
          <div className="flex flex-col items-start justify-between gap-7 border-b border-[rgba(15,23,42,0.08)] pb-12 dark:border-white/[0.08] sm:pb-14 lg:flex-row lg:items-end lg:gap-10">
            <div className="max-w-2xl">
              <h2 className="font-sf-display text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl lg:text-[2.35rem]">
                Got a fest to build or a brand to launch? Let&rsquo;s make it
                happen.
              </h2>
              <p className="mt-3 max-w-xl font-sf-text text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8] sm:text-[15px]">
                Bringing verified student committees and partner brands together
                across Mumbai &amp; Navi Mumbai.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 min-[480px]:w-auto min-[480px]:flex-row min-[480px]:items-center">
              <Link
                to="/club"
                className="group inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D4ED8] px-5 py-2.5 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_8px_20px_-6px_rgba(29,78,216,0.32)] transition-colors hover:bg-[#1E40AF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0D121B] min-[480px]:w-auto"
              >
                <span>I&rsquo;m a College Club</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/?role=brand"
                className="group inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[rgba(15,23,42,0.14)] bg-[#FFFFFF] px-5 py-2.5 font-sf-rounded text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:border-white/15 dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-[#3B82F6]/60 dark:hover:text-[#60A5FA] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0D121B] min-[480px]:w-auto"
              >
                <span>I&rsquo;m a Brand</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Main Footer Grid: left brand/contact column + 3 navigation columns */}
          <div className="grid grid-cols-1 gap-10 pt-12 sm:grid-cols-2 sm:pt-14 lg:grid-cols-12 lg:gap-8">
            {/* Left Column — Existing Clubfolio Logo + Description + Direct Email Link */}
            <div className="min-w-0 sm:col-span-2 lg:col-span-6">
              <Link
                to="/"
                aria-label="Clubfolio Home"
                className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0D121B]"
              >
                <ClubfolioLogo
                  variant="full"
                  showTagline={false}
                  className="h-10 w-auto sm:h-11"
                  decorative
                />
              </Link>

              <p className="mt-4 max-w-md font-sf-text text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                Campus collaboration marketplace connecting verified student
                committees with brands across Mumbai &amp; Navi Mumbai.
              </p>

              <div className="mt-4">
                <a
                  href="mailto:contact@clubfolio.in"
                  className="inline-block max-w-full break-all font-sf-display text-base font-semibold text-[#0F172A] underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:text-[#F8FAFC] dark:hover:text-[#60A5FA] dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0D121B] sm:break-normal sm:text-lg"
                >
                  contact@clubfolio.in
                </a>
              </div>
            </div>

            {/* Column 2 — Platform */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                Platform
              </h3>
              <ul className="space-y-0.5 font-sf-text text-sm text-[#334155] dark:text-[#94A3B8] sm:space-y-2.5">
                <li>
                  <Link
                    to="/"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/club"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Browse Brand Offers
                  </Link>
                </li>
                <li>
                  <Link
                    to="/?role=brand"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Brand Access
                  </Link>
                </li>
                <li>
                  <Link
                    to="/how-it-works"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    How It Works
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3 — Policies */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                Policies
              </h3>
              <ul className="space-y-0.5 font-sf-text text-sm text-[#334155] dark:text-[#94A3B8] sm:space-y-2.5">
                <li>
                  <Link
                    to="/faq"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    to="/sponsorship-policy"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Sponsorship Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4 — Social (real verified URLs only) */}
            <div className="min-w-0 lg:col-span-2">
              <h3 className="mb-3.5 font-sf-rounded text-[11px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                Social
              </h3>
              <ul className="space-y-0.5 font-sf-text text-sm text-[#334155] dark:text-[#94A3B8] sm:space-y-2.5">
                <li>
                  <a
                    href="https://www.instagram.com/clubfolio.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/145603925/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] sm:min-h-0 sm:py-0.5"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Warm Hairline Divider */}
          <div className="mt-12 border-t border-[rgba(15,23,42,0.08)] dark:border-white/[0.08] sm:mt-14" />

          {/* Bottom Anchor Bar (strictly zero copyright symbols) */}
          <div className="flex flex-col items-start justify-between gap-3 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B] md:flex-row md:items-center">
            <p>2026–2027 CLUBFOLIO</p>

            <p className="inline-flex items-center gap-2 text-[#334155] dark:text-[#94A3B8]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6] motion-reduce:animate-none"
              />
              <span className="tabular-nums">
                NAVI MUMBAI • {istTime} IST
              </span>
            </p>

            <p className="md:text-right">MAKE THE CONNECTION STRONGER.</p>
          </div>
        </div>

        {/* Full Bottom Brand Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative w-full select-none px-3 pt-2 pb-5 sm:px-6 sm:pt-3 sm:pb-6"
        >
          <p
            style={{ fontSize: 'clamp(2.15rem, 11.5vw, 11.5rem)' }}
            className="m-0 flex w-full items-baseline justify-center whitespace-nowrap text-center font-sf-display font-extrabold uppercase leading-none tracking-[-0.04em] text-[#1D4ED8] transition-colors duration-300 dark:text-[#3B82F6]"
          >
            CLUBFOLIO
          </p>
        </div>
      </footer>
    </>
  )
}
