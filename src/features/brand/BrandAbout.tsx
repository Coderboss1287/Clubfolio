import { BriefcaseTag } from '../../components/illustrations/BriefcaseTag'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'

export function BrandAbout() {
  return (
    <section
      id="about"
      aria-labelledby="brand-about-heading"
      className="cf-section border-b border-[rgba(246,244,239,0.1)]"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="05 / About Clubfolio"
              headingId="brand-about-heading"
              title={
                <>
                  Direct campus tie-ups,{' '}
                  <span className="italic">zero agency fees</span>
                </>
              }
              portal="brand"
            />
            <div className="mt-8 inline-flex rounded-[10px] border border-[rgba(246,244,239,0.12)] bg-[#202231] p-4">
              <BriefcaseTag
                size={60}
                accentColor="#F2B84B"
                strokeColor="#F6F4EF"
              />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.08}>
            <blockquote className="font-sf-display text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-[#F6F4EF] sm:text-4xl">
              &ldquo;Sponsor the exact college clubs and fests your buyers run—not
              bloated pitch decks from third-party brokers.&rdquo;
            </blockquote>

            {/* PLACEHOLDER: Replace [X ...] metrics with live numbers as onboarding grows. */}
            <div className="cf-prose mt-6 space-y-4 text-[#B5B3AC]">
              <p>
                Clubfolio connects Indian brand teams with [X clubs] across
                [X colleges] in [X cities]. Set your sponsorship budget once, see
                real student footfall numbers, and talk straight to event heads.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
