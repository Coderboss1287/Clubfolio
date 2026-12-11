import { CalendarPin } from '../../components/illustrations/CalendarPin'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { CLUB_TIMELINE_STEPS } from '../../data/opportunities'

export function ClubTimeline() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="club-how-heading"
      className="cf-section border-b border-[rgba(16,20,38,0.1)]"
    >
      <div className="cf-container">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-9">
              <SectionHeading
                kicker="03 / How It Works"
                headingId="club-how-heading"
                title={
                  <>
                    Four simple steps from{' '}
                    <span className="italic">application to introduction</span>
                  </>
                }
                description="Clubfolio facilitates introductions when there is genuine alignment. Your club and the brand always decide terms, deliverables, and agreements directly."
                portal="club"
              />
            </div>
            <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
              <CalendarPin
                size={68}
                accentColor="#E8553D"
                strokeColor="#101426"
              />
            </div>
          </div>
        </Reveal>

        {/* Horizontal 4-step timeline on desktop, clean stepped rail on mobile */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[21px] hidden h-px bg-[rgba(16,20,38,0.18)] lg:block"
          />

          <ol className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {CLUB_TIMELINE_STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.07}>
                <li className="relative flex flex-col">
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[rgba(16,20,38,0.2)] bg-[#F6F4EF] font-sf-rounded text-xs font-bold tabular-nums text-[#101426]">
                      {step.number}
                    </span>
                    <span
                      className="h-1.5 w-1.5 rounded-[1px] bg-[#E8553D]"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-5 font-sf-display text-[24px] font-bold leading-snug tracking-[-0.015em] text-[#101426]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A4E62]">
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
