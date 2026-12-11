import { HeroBridgeComposition } from '../../components/illustrations/HeroBridgeComposition'
import { Button, LinkButton } from '../../components/ui/Button'
import { Reveal } from '../../components/ui/Reveal'

export function ClubHero() {
  const scrollToJoin = () => {
    const el = document.getElementById('join')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="overview"
      aria-labelledby="club-hero-heading"
      className="border-b border-[rgba(16,20,38,0.1)] pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <div className="cf-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="cf-mono-label text-[#4A4E62]">
                Club Portal / For Student Organisers
              </p>

              <h1
                id="club-hero-heading"
                className="cf-display-hero mt-5 text-[#101426]"
              >
                Your next event deserves the{' '}
                <span className="italic">right partners</span>.
              </h1>

              <p className="cf-prose mt-6 text-[#4A4E62]">
                Discover brands that align with your audience, connect with
                potential sponsors and make your campus events bigger.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <LinkButton
                  to="/club/portfolio"
                  variant="primary"
                  portal="club"
                  size="lg"
                  withArrow
                >
                  Upload / Manage Club Portfolio
                </LinkButton>

                <Button
                  variant="secondary"
                  portal="club"
                  size="lg"
                  onClick={scrollToJoin}
                >
                  Apply as Associate Club
                </Button>

                <LinkButton
                  to="/club/discover"
                  variant="ghost"
                  portal="club"
                  size="lg"
                  withArrow
                >
                  Explore Brand Opportunities
                </LinkButton>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <HeroBridgeComposition />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
