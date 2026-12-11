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
      className="border-b border-[rgba(246,244,239,0.1)] pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="cf-mono-label text-[#B5B3AC]">
              Brand Portal / Campus Marketing
            </p>

            <h1
              id="brand-hero-heading"
              className="cf-display-hero mt-5 text-[#F6F4EF]"
            >
              Your next audience is{' '}
              <span className="italic">on campus</span>.
            </h1>

            <p className="cf-prose mt-6 text-[#B5B3AC]">
              Connect with college communities, discover relevant campus events
              and build meaningful relationships with India&apos;s next
              generation of consumers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                portal="brand"
                size="lg"
                withArrow
                onClick={() => scrollToSection('opportunities')}
              >
                Explore Campus Opportunities
              </Button>

              <Button
                variant="ghost"
                portal="brand"
                size="lg"
                withArrow
                onClick={() => scrollToSection('join')}
              >
                Join Brand Network
              </Button>
            </div>
          </Reveal>
        </div>

        {/* Abstract editorial index list of campus event types */}
        <div className="lg:col-span-5">
          <Reveal delay={0.1}>
            <div className="rounded-[12px] border border-[rgba(246,244,239,0.12)] bg-[#202231] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[rgba(246,244,239,0.1)] pb-3">
                <span className="cf-mono-label text-[#B5B3AC]">
                  Campus Event Index
                </span>
                <span className="cf-mono-label text-[#B5B3AC]">
                  Example Formats
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[rgba(246,244,239,0.1)]">
                {COLLABORATION_FORMATS.map((format) => (
                  <li key={format.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFormat?.(format.id)
                        scrollToSection('opportunities')
                      }}
                      className="group flex min-h-[48px] w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[rgba(246,244,239,0.04)] px-2 -mx-2 rounded-[6px] cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-xs text-[#B5B3AC] group-hover:text-[#F2B84B] transition-colors">
                          {format.number}
                        </span>
                        <span className="truncate font-sf-display text-xl font-bold tracking-[-0.015em] text-[#F6F4EF]">
                          {format.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#B5B3AC] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F2B84B]"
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
