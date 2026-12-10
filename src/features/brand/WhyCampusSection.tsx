import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { WHY_CAMPUS_PILLARS } from '../../data/opportunities'

export function WhyCampusSection() {
  return (
    <section
      id="why-campus"
      aria-labelledby="why-campus-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <Reveal>
        <SectionHeading
          kicker="01 / Campus Reach"
          headingId="why-campus-heading"
          title="Direct access to active student cohorts"
          portal="brand"
        />
      </Reveal>

      <div className="mt-10 border-t border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {WHY_CAMPUS_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 0.05}>
              <div className="flex h-full flex-col justify-between py-7 lg:px-7 lg:py-8 first:lg:pl-0 last:lg:pr-0">
                <span className="font-mono text-2xl font-medium tabular-nums text-[#475569]">
                  {pillar.number}
                </span>

                <div className="mt-6 space-y-2.5">
                  <h3 className="cf-display-sub text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
