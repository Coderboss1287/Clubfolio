import { TrophyFlag } from '../../components/illustrations/TrophyFlag'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'

export function ClubAbout() {
  return (
    <section
      id="about"
      aria-labelledby="club-about-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <div className="cf-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                kicker="04 / About Clubfolio"
                headingId="club-about-heading"
                title="Structured sponsorship discovery"
                portal="club"
              />
              <div className="mt-6 inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <TrophyFlag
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
                &ldquo;Student organisers run recurring campus events every
                semester, while corporate teams need reliable channels to reach
                those cohorts.&rdquo;
              </blockquote>

              <div className="cf-prose mt-5 space-y-4 text-[#475569]">
                <p>
                  College event teams spend months cold-messaging brand inboxes
                  without standard audience metrics, while sponsors struggle to
                  verify student turnout. Clubfolio documents campus event
                  formats, attendance counts, and sponsor fit so introductions
                  start with clear terms.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
