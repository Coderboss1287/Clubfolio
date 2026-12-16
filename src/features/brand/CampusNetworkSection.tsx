import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { InterlockBridge } from '../../components/illustrations/InterlockBridge'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import {
  CAMPUS_NETWORK_NOTE,
  EXAMPLE_COMMUNITY_TYPES,
} from '../../data/communities'
import { CURATED_CLUB_PORTFOLIOS } from '../../data/curatedClubs'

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
              <p className="cf-mono-label text-xs text-[#F2B84B]">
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
                      <h3 className="font-sf-display text-2xl font-bold tracking-[-0.015em] text-[#FAFAFA]">
                        {community.name}
                      </h3>
                    </div>
                    <span className="cf-mono-label text-xs text-[#A3A3A3]">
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

      {/* Verified SIES GST Student Chapters */}
      <div className="mt-14 border-t border-[rgba(246,244,239,0.14)] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cf-mono-label text-xs text-[#F2B84B]">
              Featured Campus Chapters · SIES GST, Nerul
            </p>
            <h3 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#FAFAFA] sm:text-3xl">
              SIES Graduate School of Technology
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(246,244,239,0.2)] bg-[#202231] px-3 py-1 font-sf-rounded text-xs font-semibold text-[#F6F4EF]">
            <MapPin className="h-3.5 w-3.5 text-[#F2B84B]" aria-hidden="true" />
            <span>Navi Mumbai</span>
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {CURATED_CLUB_PORTFOLIOS.map((club) => (
            <article
              key={club.id}
              className="flex h-full flex-col justify-between rounded-2xl border border-[rgba(246,244,239,0.14)] bg-[#202231] p-5"
            >
              <div>
                <div className="flex items-start gap-3">
                  {club.logoUrl && (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-1">
                      <img
                        src={club.logoUrl}
                        alt={`${club.clubName} logo`}
                        width={48}
                        height={48}
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </span>
                  )}
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-[rgba(246,244,239,0.18)] px-2.5 py-0.5 font-sf-rounded text-[11px] font-semibold text-[#F2B84B]">
                      {club.domainTag || club.stream}
                    </span>
                    <h4 className="mt-1.5 font-sf-display text-lg font-bold leading-snug text-[#FAFAFA]">
                      {club.clubName}
                    </h4>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#B5B3AC]">
                  {club.description}
                </p>

                {club.deliverables && (
                  <div className="mt-4 border-t border-[rgba(246,244,239,0.1)] pt-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#F2B84B]">
                      Collaboration Opportunities
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/90">
                      {club.deliverables}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-2">
                <Link
                  to="/?role=brand&campus=sies-gst"
                  className="inline-flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl bg-[#F2B84B] px-4 py-2 font-sf-rounded text-xs font-bold text-[#101426] transition-colors hover:bg-[#F5C66B]"
                >
                  <span>Request Collaboration</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
