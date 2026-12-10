import { BriefcaseTag } from '../../components/illustrations/BriefcaseTag'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'

export function BrandAbout() {
  return (
    <section
      id="about"
      aria-labelledby="brand-about-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading
              kicker="05 / About Clubfolio"
              headingId="brand-about-heading"
              title="Direct club discovery without agency bloat"
              portal="brand"
            />
            <div className="mt-6 inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <BriefcaseTag
                size={52}
                accentColor="#2563EB"
                strokeColor="#0F172A"
              />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.06}>
            <blockquote className="font-sans text-2xl font-semibold leading-snug tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
              &ldquo;Campus sponsorships perform best when a brand reaches the
              exact student chapter hosting its target audience.&rdquo;
            </blockquote>

            <div className="cf-prose mt-5 space-y-4 text-[#475569]">
              <p>
                Clubfolio structures college club calendars, attendee counts, and
                sponsorship tiers so marketing teams can evaluate campus fit
                without sifting through inconsistent pitch decks. We connect
                corporate teams directly with verified student organisers.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
