import { InterlockBridge } from '../../components/illustrations/InterlockBridge'
import { MagnifierCard } from '../../components/illustrations/MagnifierCard'
import { MegaphoneWave } from '../../components/illustrations/MegaphoneWave'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { CLUB_HELP_PILLARS, type HelpPillar } from '../../data/opportunities'

function renderIllustration(kind: HelpPillar['illustration']) {
  const props = {
    size: 64,
    accentColor: '#E8553D',
    strokeColor: '#101426',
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
      className="cf-section border-b border-[rgba(16,20,38,0.1)]"
    >
      <div className="cf-container">
        <Reveal>
          <SectionHeading
            kicker="01 / For Student Organisers"
            headingId="club-help-heading"
            title={
              <>
                How Clubfolio{' '}
                <span className="italic">funds your events</span>
              </>
            }
            description="Built for fest teams tired of sending unanswered sponsorship emails to generic brand inboxes."
            portal="club"
          />
        </Reveal>

        <div className="mt-12 border-t border-[rgba(16,20,38,0.14)]">
          {CLUB_HELP_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 0.06}>
              <div className="grid grid-cols-1 items-center gap-6 border-b border-[rgba(16,20,38,0.14)] py-8 md:grid-cols-12 md:gap-8 md:py-10">
                <div className="md:col-span-2">
                  <span className="cf-tabular-code font-mono text-2xl tracking-tight text-[#525252] sm:text-4xl">
                    {pillar.number}
                  </span>
                </div>

                <div className="md:col-span-7 space-y-2.5">
                  <h3 className="cf-display-sub text-[#101426]">
                    {pillar.title}
                  </h3>
                  <p className="cf-prose text-[#4A4E62]">
                    {pillar.description}
                  </p>
                </div>

                <div className="flex justify-start md:col-span-3 md:justify-end">
                  <div className="rounded-[10px] border border-[rgba(16,20,38,0.1)] bg-[#ECE8DF]/55 p-4">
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
