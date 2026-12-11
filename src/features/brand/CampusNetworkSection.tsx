import { InterlockBridge } from '../../components/illustrations/InterlockBridge'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import {
  CAMPUS_NETWORK_NOTE,
  EXAMPLE_COMMUNITY_TYPES,
} from '../../data/communities'

export function CampusNetworkSection() {
  return (
    <section
      id="campus-network"
      aria-labelledby="campus-network-heading"
      className="cf-section border-b border-[rgba(246,244,239,0.1)]"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="03 / Campus Network"
              headingId="campus-network-heading"
              title={
                <>
                  Student communities across{' '}
                  <span className="italic">distinct disciplines</span>
                </>
              }
              portal="brand"
            />

            <div className="mt-6 rounded-[10px] border border-[rgba(246,244,239,0.16)] bg-[#202231] p-5">
              <p className="cf-mono-label text-[11px] text-[#F2B84B]">
                Illustrative Scope Notice
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]">
                {CAMPUS_NETWORK_NOTE}
              </p>
            </div>

            <div className="mt-8 inline-flex rounded-[10px] border border-[rgba(246,244,239,0.12)] bg-[#202231] p-4">
              <InterlockBridge
                size={60}
                accentColor="#F2B84B"
                strokeColor="#F6F4EF"
              />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <div className="border-t border-[rgba(246,244,239,0.14)]">
            {EXAMPLE_COMMUNITY_TYPES.map((community, idx) => (
              <Reveal key={community.id} delay={idx * 0.05}>
                <div className="border-b border-[rgba(246,244,239,0.14)] py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#B5B3AC]">
                        {community.index}
                      </span>
                      <h3 className="font-sf-display text-2xl font-bold tracking-[-0.015em] text-[#F6F4EF] sm:text-[26px]">
                        {community.name}
                      </h3>
                    </div>
                    <span className="cf-mono-label text-[10px] text-[#B5B3AC]">
                      Example Community Type
                    </span>
                  </div>

                  <p className="mt-2.5 pl-8 text-sm leading-relaxed text-[#B5B3AC]">
                    {community.focus}
                  </p>
                  <p className="mt-2 pl-8 text-xs leading-relaxed text-[#F6F4EF]/85">
                    <span className="font-mono uppercase tracking-wider text-[#B5B3AC]">
                      Typical events:{' '}
                    </span>
                    {community.typicalEvents}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
