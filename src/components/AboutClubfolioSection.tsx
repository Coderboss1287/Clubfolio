import { TextBoxReveal } from './ui/skiper-ui/skiper70'

const ABOUT_PARAGRAPHS = [
  'Across Mumbai and Navi Mumbai, active student committees organize high-energy tech fests, hackathons, and cultural events, while brands look for authentic ways to engage campus communities. Yet both sides often miss out due to scattered outreach, cold emails, and disconnected networks.',
  'Built by three Electronics & Telecommunication engineering student founders who experienced campus fest organizing firsthand, Clubfolio replaces fragmented outreach with one structured, dual-portal marketplace—helping student clubs showcase verified event portfolios and helping brands discover genuine campus collaboration opportunities.',
] as const

export function AboutClubfolioSection() {
  return (
    <section
      aria-label="About Clubfolio"
      className="relative z-10 border-t border-[#E5E5E5] bg-white"
    >
      <TextBoxReveal eyebrow="ABOUT CLUBFOLIO" paragraphs={ABOUT_PARAGRAPHS} />
    </section>
  )
}
