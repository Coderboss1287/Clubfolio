import { CalendarPin } from '../../components/illustrations/CalendarPin'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { BRAND_TIMELINE_STEPS } from '../../data/opportunities'

export function BrandTimeline() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="brand-how-heading"
      className="cf-section border-b border-[rgba(246,244,239,0.1)]"
    >
      <Reveal>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="04 / How It Works"
            headingId="brand-how-heading"
            title={
              <>
                From campaign brief to{' '}
                <span className="italic">direct campus introductions</span>
              </>
            }
            description="Clubfolio introduces your marketing team to relevant college organisers. Both sides decide collaboration terms directly."
            portal="brand"
          />
          <CalendarPin
            size={60}
            accentColor="#F2B84B"
            strokeColor="#F6F4EF"
            className="hidden sm:block shrink-0"
          />
        </div>
      </Reveal>

      <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {BRAND_TIMELINE_STEPS.map((step, index) => (
          <Reveal key={step.number} delay={index * 0.06}>
            <li className="flex h-full flex-col justify-between rounded-[12px] border border-[rgba(246,244,239,0.12)] bg-[#202231] p-6">
              <div>
                <div className="flex items-center justify-between border-b border-[rgba(246,244,239,0.1)] pb-3">
                  <span className="font-mono text-xs text-[#B5B3AC]">
                    Step {step.number}
                  </span>
                  <span
                    className="h-2 w-2 rounded-[1px] bg-[#F2B84B]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-5 font-sf-display text-2xl font-bold tracking-[-0.015em] text-[#F6F4EF]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#B5B3AC]">
                  {step.description}
                </p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
