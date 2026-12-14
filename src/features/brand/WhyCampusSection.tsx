import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { WHY_CAMPUS_PILLARS } from '../../data/opportunities'

export function WhyCampusSection() {
  return (
    <section
      id="why-campus"
      aria-labelledby="why-campus-heading"
      className="cf-section border-b border-[rgba(246,244,239,0.1)]"
    >
      <Reveal>
        <SectionHeading
          kicker="01 / Why Campus Sponsorships"
          headingId="why-campus-heading"
          title={
            <>
              Direct campus reach across{' '}
              <span className="italic">partner campuses</span>
            </>
          }
          portal="brand"
        />
      </Reveal>

      {/* Editorial 3-column layout separated by vertical hairlines */}
      <div className="mt-12 border-t border-b border-[rgba(246,244,239,0.12)]">
        <div className="grid grid-cols-1 divide-y divide-[rgba(246,244,239,0.12)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {WHY_CAMPUS_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 0.06}>
              <div className="flex h-full flex-col justify-between py-8 lg:px-8 lg:py-10 first:lg:pl-0 last:lg:pr-0">
                <span className="cf-tabular-code font-mono text-2xl text-[#A3A3A3]">
                  {pillar.number}
                </span>

                <div className="mt-8 space-y-3">
                  <h3 className="cf-display-sub text-[#F6F4EF]">
                    {pillar.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[#A3A3A3]">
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
