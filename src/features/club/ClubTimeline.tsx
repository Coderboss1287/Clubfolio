import { CalendarPin } from '../../components/illustrations/CalendarPin'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { CLUB_TIMELINE_STEPS } from '../../data/opportunities'

export function ClubTimeline() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="club-how-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <div className="cf-container">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-9">
              <SectionHeading
                kicker="03 / How It Works"
                headingId="club-how-heading"
                title="Four steps from application to sponsor introduction"
                description="Clubfolio connects your club with matching corporate teams. Your club and the sponsor finalize deliverables and agreements directly."
                portal="club"
              />
            </div>
            <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
              <CalendarPin
                size={52}
                accentColor="#2563EB"
                strokeColor="#0F172A"
              />
            </div>
          </div>
        </Reveal>

        <div className="relative mt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[20px] hidden h-px bg-[#E2E8F0] lg:block"
          />

          <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CLUB_TIMELINE_STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.05}>
                <li className="relative flex flex-col">
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] font-mono text-xs font-medium tabular-nums text-[#0F172A]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-4 font-sans text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {step.description}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
