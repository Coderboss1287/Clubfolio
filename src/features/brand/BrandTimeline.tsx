import { CalendarPin } from '../../components/illustrations/CalendarPin'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { BRAND_TIMELINE_STEPS } from '../../data/opportunities'

export function BrandTimeline() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="brand-how-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <Reveal>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="04 / How It Works"
            headingId="brand-how-heading"
            title="Four steps from brief to campus introduction"
            description="Clubfolio introduces your sponsorship team to relevant college organisers. Both parties negotiate terms directly."
            portal="brand"
          />
          <CalendarPin
            size={52}
            accentColor="#2563EB"
            strokeColor="#0F172A"
            className="hidden sm:block shrink-0"
          />
        </div>
      </Reveal>

      <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {BRAND_TIMELINE_STEPS.map((step, index) => (
          <Reveal key={step.number} delay={index * 0.05}>
            <li className="flex h-full flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <span className="font-mono text-xs tabular-nums text-[#475569]">
                    Step {step.number}
                  </span>
                </div>
                <h3 className="mt-4 font-sans text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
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
