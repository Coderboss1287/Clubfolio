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
      className="border-b border-[#E2E8F0] pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="cf-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="cf-mono-label text-[#2563EB]">
                Club Portal / For Student Organisers
              </p>

              <h1
                id="club-hero-heading"
                className="cf-display-hero mt-4 text-[#0F172A]"
              >
                Connect your campus club with verified corporate sponsors.
              </h1>

              <p className="cf-prose mt-5 text-[#475569]">
                Submit your event calendar, document expected student turnout,
                and browse brands actively sponsoring college festivals and
                technical meets.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Button
                  variant="primary"
                  portal="club"
                  size="lg"
                  withArrow
                  onClick={scrollToJoin}
                >
                  Apply as Associate Club
                </Button>

                <LinkButton
                  to="/club/discover"
                  variant="secondary"
                  portal="club"
                  size="lg"
                  withArrow
                >
                  Browse Sponsor Directory
                </LinkButton>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <HeroBridgeComposition />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
