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
      className="cf-section border-b border-[#E2E8F0]"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="03 / Campus Network"
              headingId="campus-network-heading"
              title="Student chapters by academic discipline"
              portal="brand"
            />

            <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="cf-mono-label text-[11px] text-[#2563EB]">
                Directory Scope
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {CAMPUS_NETWORK_NOTE}
              </p>
            </div>

            <div className="mt-6 inline-flex rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <InterlockBridge
                size={52}
                accentColor="#2563EB"
                strokeColor="#0F172A"
              />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <div className="border-t border-[#E2E8F0]">
            {EXAMPLE_COMMUNITY_TYPES.map((community, idx) => (
              <Reveal key={community.id} delay={idx * 0.04}>
                <div className="border-b border-[#E2E8F0] py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs tabular-nums text-[#475569]">
                        {community.index}
                      </span>
                      <h3 className="font-sans text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                        {community.name}
                      </h3>
                    </div>
                    <span className="cf-mono-label text-[10px] text-[#475569]">
                      Chapter Type
                    </span>
                  </div>

                  <p className="mt-2 pl-8 text-sm leading-relaxed text-[#475569]">
                    {community.focus}
                  </p>
                  <p className="mt-2 pl-8 text-xs leading-relaxed text-[#0F172A]">
                    <span className="font-mono uppercase tracking-wider text-[#475569]">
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
