import { InterlockBridge } from '../../components/illustrations/InterlockBridge'
import { MagnifierCard } from '../../components/illustrations/MagnifierCard'
import { MegaphoneWave } from '../../components/illustrations/MegaphoneWave'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { CLUB_HELP_PILLARS, type HelpPillar } from '../../data/opportunities'

function renderIllustration(kind: HelpPillar['illustration']) {
  const props = {
    size: 52,
    accentColor: '#2563EB',
    strokeColor: '#0F172A',
  }

  switch (kind) {
    case 'magnifier':
      return <MagnifierCard {...props} />
    case 'bridge':
      return <InterlockBridge {...props} />
    case 'megaphone':
      return <MegaphoneWave {...props} />
  }
}

export function ClubHelpList() {
  return (
    <section
      id="opportunities"
      aria-labelledby="club-help-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <div className="cf-container">
        <Reveal>
          <SectionHeading
            kicker="01 / Partnership Workflow"
            headingId="club-help-heading"
            title="Built for structured sponsorship outreach"
            description="Replace cold email outreach with category-matched sponsor introductions."
            portal="club"
          />
        </Reveal>

        <div className="mt-10 border-t border-[#E2E8F0]">
          {CLUB_HELP_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 0.05}>
              <div className="grid grid-cols-1 items-center gap-6 border-b border-[#E2E8F0] py-7 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-2">
                  <span className="font-mono text-2xl font-medium tabular-nums text-[#475569]">
                    {pillar.number}
                  </span>
                </div>

                <div className="md:col-span-7 space-y-2">
                  <h3 className="cf-display-sub text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="cf-prose text-[#475569]">
                    {pillar.description}
                  </p>
                </div>

                <div className="flex justify-start md:col-span-3 md:justify-end">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    {renderIllustration(pillar.illustration)}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
