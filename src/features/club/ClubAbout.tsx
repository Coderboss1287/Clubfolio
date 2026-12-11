import { TrophyFlag } from '../../components/illustrations/TrophyFlag'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'

export function ClubAbout() {
  return (
    <section
      id="about"
      aria-labelledby="club-about-heading"
      className="cf-section border-b border-[rgba(16,20,38,0.1)]"
    >
      <div className="cf-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                kicker="04 / About Clubfolio"
                headingId="club-about-heading"
                title={
                  <>
                    Why we are building{' '}
                    <span className="italic">the bridge</span>
                  </>
                }
                portal="club"
              />
              <div className="mt-8 inline-flex rounded-[10px] border border-[rgba(16,20,38,0.12)] bg-[#ECE8DF]/55 p-4">
                <TrophyFlag
                  size={60}
                  accentColor="#E8553D"
                  strokeColor="#101426"
                />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <blockquote className="font-sf-display text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-[#101426] sm:text-4xl">
                &ldquo;Student organisers build vibrant campus moments every
                semester, while brands search for genuine ways to meet students
                in person. Yet both sides rarely have a straightforward way to
                find each other.&rdquo;
              </blockquote>

              {/* PLACEHOLDER: Founding team should edit or expand the paragraph below before public launch. */}
              <div className="cf-prose mt-6 space-y-4 text-[#4A4E62]">
                <p>
                  [Placeholder founder note — replace with your own words before
                  launch.] We started Clubfolio after seeing college event teams
                  spend months cold-messaging brand inboxes without context,
                  while marketing teams struggled to tell which student events
                  matched their product. Clubfolio is currently in its early
                  stage: we are onboarding our initial network of associate
                  clubs and prospective brand teams so introductions are
                  relevant, transparent, and honest from day one.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
