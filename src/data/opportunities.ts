export interface HelpPillar {
  number: string
  title: string
  description: string
  illustration: 'magnifier' | 'bridge' | 'megaphone'
}

export interface TimelineStep {
  number: string
  title: string
  description: string
}

export interface WhyCampusPillar {
  number: string
  title: string
  description: string
}

export interface CollaborationFormat {
  id: string
  number: string
  title: string
  summary: string
  whatBrandCanDo: string
  typicalFormat: string
  suitedAudience: string
}

export const CLUB_HELP_PILLARS: HelpPillar[] = [
  {
    number: '01',
    title: 'Pitch active brand offers',
    description:
      'See which brands have budget for college fests or free goodies, and skip cold-messaging random companies.',
    illustration: 'magnifier',
  },
  {
    number: '02',
    title: 'Publish your fest deck once',
    description:
      'List your event dates, expected student footfall, and sponsorship tiers once so interested brands find you.',
    illustration: 'bridge',
  },
  {
    number: '03',
    title: 'Close deals with zero middlemen',
    description:
      'Lock cash funding, exhibition stalls, workshops, or product drops directly with brand teams on your terms.',
    illustration: 'megaphone',
  },
]

export const CLUB_TIMELINE_STEPS: TimelineStep[] = [
  {
    number: '01',
    title: 'List your club',
    description:
      'Add your college, club name, event dates, and sponsorship tiers through your Google account.',
  },
  {
    number: '02',
    title: 'Set deliverables',
    description:
      'Spell out the exact stage branding, stall space, or workshop slots sponsors get for their budget.',
  },
  {
    number: '03',
    title: 'Pitch or get contacted',
    description:
      'Send pitches to live brand offers or receive sponsorship applications directly from visiting brands.',
  },
  {
    number: '04',
    title: 'Lock event funding',
    description:
      'Finalise sponsorship money, product kits, and event-day execution straight with the brand lead.',
  },
]

export const WHY_CAMPUS_PILLARS: WhyCampusPillar[] = [
  {
    number: '01',
    title: 'Reach students in person',
    description:
      'Put your product in student hands across Navi Mumbai, Mumbai & Pune campuses during hackathons, cultural fests, and sports meets.',
  },
  {
    number: '02',
    title: 'Sampling, stalls, and workshops',
    description:
      'Move past ignored online ads with booth demos, product sampling drops, and hands-on campus workshops.',
  },
  {
    number: '03',
    title: 'Sponsor the clubs that fit',
    description:
      'Pick exact coding societies, cultural boards, or business cells across Navi Mumbai, Mumbai & Pune that match your buyers.',
  },
]

export const COLLABORATION_FORMATS: CollaborationFormat[] = [
  {
    id: 'tech-fests',
    number: '01',
    title: 'Technical festivals',
    summary: 'Multi-day engineering and science fests drawing students across departments.',
    whatBrandCanDo:
      'Set up an interactive hardware or software demo counter, host an engineering track, or sponsor main-stage robotics and coding competitions.',
    typicalFormat: '2 to 3 day exhibition stall, competition track naming, and keynote slot.',
    suitedAudience: 'Undergraduate engineering, computer science, and STEM students.',
  },
  {
    id: 'cultural-fests',
    number: '02',
    title: 'Cultural festivals',
    summary: 'High-footfall campus festivals anchored around music, theatre, fashion, and arts.',
    whatBrandCanDo:
      'Run product sampling lounges, pop-up merchandise or food counters, stage branding, or creator-led campus booths.',
    typicalFormat: 'On-ground experiential booth, student pass inserts, and stage integrations.',
    suitedAudience: 'Broad undergraduate and postgraduate cohorts across all disciplines.',
  },
  {
    id: 'hackathons',
    number: '03',
    title: 'Hackathons',
    summary: 'Focused 24-to-48 hour building sprints organised by developer and tech clubs.',
    whatBrandCanDo:
      'Provide an API or product problem statement, distribute snack or coffee packs overnight, and award prizes to winning student builders.',
    typicalFormat: 'Problem track sponsorship, mentor hours, and midnight refreshment bar.',
    suitedAudience: 'Student developers, product designers, and early technical builders.',
  },
  {
    id: 'sports-events',
    number: '04',
    title: 'Sports events',
    summary: 'Inter-college tournaments, campus marathons, and athletic meets.',
    whatBrandCanDo:
      'Distribute hydration or functional snacks courtside, set up recovery zones, and provide kits or gear for tournament winners.',
    typicalFormat: 'Courtside sampling booth, jersey visibility, and recovery tent.',
    suitedAudience: 'Student athletes, sports teams, and active campus spectators.',
  },
  {
    id: 'e-summits',
    number: '05',
    title: 'Entrepreneurship summits',
    summary: 'Founder conclaves, pitch competitions, and startup fairs led by campus E-Cells.',
    whatBrandCanDo:
      'Join founder panels, judge pitch competitions, showcase B2B tools for student founders, or host a case study challenge.',
    typicalFormat: 'Speaker session, pitch competition jury, and startup expo table.',
    suitedAudience: 'Student founders, business clubs, and aspiring operators.',
  },
  {
    id: 'workshops',
    number: '06',
    title: 'College workshops',
    summary: 'Smaller, curriculum-adjacent sessions run inside seminar halls and labs.',
    whatBrandCanDo:
      'Lead a focused 90-minute hands-on session teaching a tool, creative craft, or industry workflow with direct Q&A.',
    typicalFormat: 'Classroom or lab workshop for 40 to 150 focused participants.',
    suitedAudience: 'Niche departmental chapters and skill-focused student cohorts.',
  },
]

export const BRAND_TIMELINE_STEPS: TimelineStep[] = [
  {
    number: '01',
    title: 'Post a sponsor offer',
    description:
      'Set your budget bracket, perks, and target cities for college clubs to see.',
  },
  {
    number: '02',
    title: 'Pick target campuses',
    description:
      'Filter partner campuses by city and review registered student clubs and fests.',
  },
  {
    number: '03',
    title: 'Contact club leads',
    description:
      'Send your sponsorship brief straight to club heads or review incoming student pitches.',
  },
  {
    number: '04',
    title: 'Run your campus stall',
    description:
      'Lock booth specs, sampling counts, and stage branding directly with the organisers.',
  },
]
