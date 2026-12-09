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
    title: 'Discover Brands',
    description:
      'Browse companies and startups whose products, tools, or categories match your event theme and student audience, instead of sending cold messages to unrelated companies.',
    illustration: 'magnifier',
  },
  {
    number: '02',
    title: 'Get Connected',
    description:
      'Share your club profile and upcoming calendar once. Clubfolio reviews fit and facilitates direct introductions to relevant brand contacts.',
    illustration: 'bridge',
  },
  {
    number: '03',
    title: 'Build Partnerships',
    description:
      'Explore product collaborations, workshops, speaker sessions, and sponsorship formats where both your attendees and the visiting brand get clear value.',
    illustration: 'megaphone',
  },
]

export const CLUB_TIMELINE_STEPS: TimelineStep[] = [
  {
    number: '01',
    title: 'Apply',
    description:
      'Submit your college, club category, public links, and typical event size through the associate application.',
  },
  {
    number: '02',
    title: 'Profile review',
    description:
      'Our team reviews your club calendar and event details so we understand the audience you actually bring together.',
  },
  {
    number: '03',
    title: 'Relevant introductions',
    description:
      'When a brand objective aligns with your event type and timing, Clubfolio introduces both teams directly.',
  },
  {
    number: '04',
    title: 'You decide the partnership',
    description:
      'Clubfolio facilitates the introduction. Your club and the brand discuss deliverables, terms, and scope directly.',
  },
]

export const WHY_CAMPUS_PILLARS: WhyCampusPillar[] = [
  {
    number: '01',
    title: 'Reach Young Audiences',
    description:
      'Connect with college students and specialised campus communities when they are actively building habits, testing tools, and discovering new products.',
  },
  {
    number: '02',
    title: 'Real-World Engagement',
    description:
      'Move beyond passive online ads with product sampling, live demonstrations, technical workshops, and hands-on event activations.',
  },
  {
    number: '03',
    title: 'Relevant Partnerships',
    description:
      'Match your campaign goals to the specific clubs and campus events that naturally fit your category—whether engineering, design, culture, or athletics.',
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
    title: 'Join',
    description:
      'Register your brand details and contact team in the network directory.',
  },
  {
    number: '02',
    title: 'Share your objective',
    description:
      'Outline whether you want product sampling, workshops, event stalls, or festival associations.',
  },
  {
    number: '03',
    title: 'Relevant introductions',
    description:
      'Clubfolio identifies student clubs and upcoming events aligned with your audience and introduces both sides.',
  },
  {
    number: '04',
    title: 'You decide the collaboration',
    description:
      'Clubfolio facilitates the match. Your team and the student organisers agree on deliverables and terms directly.',
  },
]
