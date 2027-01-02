import { ArrowLeft, ChevronDown, HelpCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'
import { MobileHeaderMenu } from './MobileHeaderMenu'

interface FaqItem {
  question: string
  answer: string
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'What is Clubfolio?',
    answer:
      'Clubfolio is a growing platform that connects brands, businesses and startups with college communities, creating opportunities for campus collaborations, brand visibility and student engagement.',
  },
  {
    question: 'What does Clubfolio do?',
    answer:
      'We bridge the gap between brands and college communities through campus activations, event stalls, product experiences, college fest partnerships and other engagement opportunities.',
  },
  {
    question: 'Who can partner with Clubfolio?',
    answer:
      'Brands, startups, local businesses, food trucks and businesses looking to connect with the college audience can partner with us.',
  },
  {
    question: 'How can a brand collaborate with Clubfolio?',
    answer:
      'Brands can reach out to us to explore opportunities such as campus promotions, event stalls, product sampling, student engagement activities and other creative collaborations.',
  },
  {
    question: 'Does Clubfolio charge brands for joining the platform?',
    answer:
      'We are currently focused on building our network and establishing partnerships. Collaboration terms, including any costs, depend on the nature of the opportunity.',
  },
  {
    question: 'Can college clubs and event organisers partner with Clubfolio?',
    answer:
      'Absolutely! We aim to connect college clubs, fest organisers and student communities with brands that can add value to their events and activities.',
  },
  {
    question: 'How can a college get associated with Clubfolio?',
    answer:
      'Colleges, student councils and event organisers can contact us to explore potential partnerships and opportunities.',
  },
  {
    question: 'Is Clubfolio limited to Mumbai and Navi Mumbai?',
    answer:
      'We are currently focusing on building our network across Mumbai and Navi Mumbai, with plans to expand to more college communities in the future.',
  },
  {
    question: 'How can I list my brand on Clubfolio?',
    answer:
      'You can get in touch with our team through the contact section of our website to discuss getting your brand featured on our platform.',
  },
  {
    question: 'How can I contact Clubfolio?',
    answer:
      "You can reach out to us through our website or connect with us on Instagram. We'd love to hear from you!",
  },
]

export function FaqPage() {
  const navigate = useNavigate()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  useDocumentMeta({
    title: 'FAQs | Clubfolio',
    description:
      'Frequently asked questions about partnering with Clubfolio across college clubs and brands in Mumbai and Navi Mumbai.',
    themeColor: '#FFFFFF',
  })

  return (
    <div className="flex min-h-[100svh] flex-col overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3.5 min-[375px]:px-4 md:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Clubfolio Home"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg"
          >
            <ClubfolioLogo
              className="h-8 w-auto sm:h-10 lg:h-11"
              decorative
            />
          </Link>

          <MobileHeaderMenu
            userName=""
            items={[
              {
                label: 'FAQs',
                icon: <HelpCircle className="h-4 w-4" />,
                tone: 'primary',
                onSelect: () => navigate('/faq'),
              },
              {
                label: '← Back to Clubfolio',
                icon: <ArrowLeft className="h-4 w-4" />,
                onSelect: () => navigate('/'),
              },
            ]}
            triggerLabel="Menu"
            containerClassName="lg:hidden"
          />

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-2.5 py-2 font-sf-rounded text-xs font-semibold text-[#1D4ED8] transition-colors hover:text-[#1E40AF] dark:text-[#60A5FA] dark:hover:text-[#93C5FD]"
            >
              FAQs
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2 font-sf-rounded text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFAFA] dark:border-white/[0.12] dark:bg-[#141B26] dark:text-[#F8FAFC] dark:hover:border-white/30 dark:hover:bg-[#1E293B] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Back to Clubfolio</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-10 min-[375px]:px-4 md:px-6 lg:px-8 sm:py-14">
        <div className="max-w-3xl">
          <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-[#60A5FA]">
            Support · Help Center
          </p>
          <h1 className="mt-2 font-sf-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F8FAFC] min-[375px]:text-3xl sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2.5 font-sf-text text-sm leading-relaxed text-[#525252] dark:text-[#94A3B8] sm:text-base">
            Answers for brands, startups, and college clubs partnering across Mumbai and Navi Mumbai.
          </p>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx
              const buttonId = `faq-question-${idx}`
              const panelId = `faq-answer-${idx}`

              return (
                <div
                  key={item.question}
                  className={cn(
                    'rounded-2xl border bg-[#FFFFFF] transition-colors dark:bg-[#141B26]',
                    isOpen
                      ? 'border-[#1D4ED8]/40 bg-[#FAFAFA] dark:border-[#3B82F6]/50 dark:bg-[#1A2232]'
                      : 'border-[#E5E5E5] dark:border-white/[0.08]',
                  )}
                >
                  <h2 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"
                    >
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span className="cf-tabular-code shrink-0 font-sf-rounded text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-sf-display text-base font-bold leading-snug tracking-[-0.015em] text-[#0A0A0A] dark:text-[#F8FAFC] sm:text-lg">
                          {item.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-[#525252] transition-transform duration-200 dark:text-[#94A3B8]',
                          isOpen && 'rotate-180 text-[#1D4ED8] dark:text-[#60A5FA]',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#E5E5E5] px-4 py-4 dark:border-white/[0.08] sm:px-5"
                    >
                      <p className="pl-7 font-sf-text text-sm leading-relaxed text-[#404040] dark:text-[#CBD5E1]">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <footer className="cf-safe-bottom border-t border-[#E5E5E5] bg-[#FAFAFA] px-3 py-7 transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#0D121B] min-[375px]:px-4 md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-xs text-[#525252] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-semibold text-[#0A0A0A] dark:text-[#F8FAFC]">
              ClubFolio · Navi Mumbai, Maharashtra, India
            </p>
            <p className="cf-wrap-anywhere mt-0.5">
              Support &amp; Legal Contact:{' '}
              <a
                href="mailto:contact@clubfolio.in"
                className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
              >
                contact@clubfolio.in
              </a>
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              to="/faq"
              className="whitespace-nowrap font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
            >
              FAQs
            </Link>
            <Link
              to="/privacy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Terms of Service
            </Link>
            <Link
              to="/sponsorship-policy"
              className="whitespace-nowrap font-medium text-[#0A0A0A] hover:underline dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
            >
              Sponsorship Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
