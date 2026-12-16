import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

const PILLARS = [
  {
    index: '01',
    title: 'Structured Campus Directory',
    description:
      'Organizes student committees, upcoming campus events, and brand opportunities into one searchable Mumbai & Navi Mumbai network.',
  },
  {
    index: '02',
    title: 'Built for Mutual Value',
    description:
      'Gives brands transparent access to on-ground campus activations while helping clubs move faster than cold-email dead ends.',
  },
  {
    index: '03',
    title: 'Continuity Across Batches',
    description:
      'Preserves club portfolios, event history, and deliverables online so student chapters retain momentum across annual committee handovers.',
  },
] as const

export function AboutClubfolioSection() {
  const reduced = useReducedMotion()

  const revealProps = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.5, ease: 'easeOut' as const },
      }

  return (
    <section
      aria-labelledby="about-clubfolio-heading"
      className="relative z-10 border-t border-[#E5E5E5] bg-[#FAFAFA] py-14 sm:py-20 lg:py-24"
    >
      <motion.div
        {...revealProps}
        className="mx-auto max-w-7xl px-3 min-[375px]:px-4 md:px-6 lg:px-8"
      >
        {/* Top Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 font-sf-rounded text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
              ABOUT CLUBFOLIO
            </span>

            <h2
              id="about-clubfolio-heading"
              className="mt-4 font-sf-display text-2xl font-bold leading-[1.15] tracking-tight text-[#0A0A0A] min-[375px]:text-3xl md:text-4xl"
            >
              The opportunities exist. Clubfolio bridges the connection.
            </h2>

            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 font-sf-text text-xs font-medium text-[#525252]">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>Focused on Mumbai &amp; Navi Mumbai Campus Communities</span>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-4 font-sf-text text-base leading-relaxed text-[#525252] sm:text-[17px]">
              <p>
                Across Mumbai and Navi Mumbai, active student committees
                organize high-energy tech fests, hackathons, and cultural
                events, while brands look for authentic ways to engage campus
                communities. Yet both sides often miss out due to scattered
                outreach, cold emails, and disconnected networks.
              </p>
              <p>
                Built by three Electronics &amp; Telecommunication engineering
                student founders who experienced campus fest organizing
                firsthand, Clubfolio replaces fragmented outreach with one
                structured, dual-portal marketplace—helping student clubs showcase
                verified event portfolios and helping brands discover genuine
                campus collaboration opportunities.
              </p>
            </div>

            {/* Dual-Portal Value Strip */}
            <div className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:p-5">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  FOR COLLEGE CLUBS
                </p>
                <p className="mt-2 font-sf-text text-sm leading-relaxed text-[#525252]">
                  Showcase event portfolios, reach relevant brands, and build
                  lasting sponsorship continuity across annual committee
                  handovers.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:p-5">
                <p className="font-sf-rounded text-xs font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  FOR BRANDS &amp; STARTUPS
                </p>
                <p className="mt-2 font-sf-text text-sm leading-relaxed text-[#525252]">
                  Discover active campus communities, filter by city and stream,
                  and collaborate on high-engagement fest activations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3-Pillar Architectural Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-5 transition-colors hover:border-[#0A0A0A]/25 sm:p-6"
            >
              <div>
                <p className="cf-tabular-code font-mono text-xs font-semibold text-[#1D4ED8]">
                  {pillar.index}
                </p>
                <h3 className="mt-3 font-sf-display text-lg font-bold tracking-tight text-[#0A0A0A]">
                  {pillar.title}
                </h3>
                <p className="mt-2 font-sf-text text-sm leading-relaxed text-[#525252]">
                  {pillar.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
