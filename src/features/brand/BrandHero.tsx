import { ArrowUpRight } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Reveal } from '../../components/ui/Reveal'
import { COLLABORATION_FORMATS } from '../../data/opportunities'

export interface BrandHeroProps {
  onSelectFormat?: (formatId: string) => void
}

export function BrandHero({ onSelectFormat }: BrandHeroProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="overview"
      aria-labelledby="brand-hero-heading"
      className="border-b border-[#E2E8F0] pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="cf-mono-label text-[#2563EB]">
              Sponsor Portal / Campus Partnerships
            </p>

            <h1
              id="brand-hero-heading"
              className="cf-display-hero mt-4 text-[#0F172A]"
            >
              Sponsor verified college clubs and campus events.
            </h1>

            <p className="cf-prose mt-5 text-[#475569]">
              Review campus event calendars, verified student turnout, and
              sponsorship deliverables across Indian colleges before initiating
              outreach.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                portal="brand"
                size="lg"
                withArrow
                onClick={() => scrollToSection('opportunities')}
              >
                Explore Sponsorship Formats
              </Button>

              <Button
                variant="secondary"
                portal="brand"
                size="lg"
                withArrow
                onClick={() => scrollToSection('join')}
              >
                Submit Sponsor Brief
              </Button>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.08}>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <span className="cf-mono-label text-[#475569]">
                  Campus Event Index
                </span>
                <span className="cf-mono-label text-[#475569]">
                  6 Formats
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#E2E8F0]">
                {COLLABORATION_FORMATS.map((format) => (
                  <li key={format.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFormat?.(format.id)
                        scrollToSection('opportunities')
                      }}
                      className="group flex min-h-[44px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-[#FFFFFF] px-2 -mx-2 rounded-lg cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-[#475569] group-hover:text-[#2563EB] transition-colors">
                          {format.number}
                        </span>
                        <span className="truncate font-sans text-base font-medium tracking-[-0.01em] text-[#0F172A]">
                          {format.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
