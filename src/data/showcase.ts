export interface ShowcasePanelItem {
  id: string
  src?: string
  alt: string
  code: string
  title: string
  subtitle: string
  detail: string
  tierOrReach: string
  budgetMetric: string
  iconName:
    | 'zap'
    | 'file-text'
    | 'music'
    | 'flame'
    | 'code'
    | 'headphones'
    | 'terminal'
    | 'ticket'
    | 'rocket'
    | 'pen-tool'
    | 'trophy'
    | 'cpu'
    | 'building'
    | 'graduation-cap'
  logoType?: 'brand' | 'college'
  ctaLabel?: string
}

export const PARTNER_BRAND_PANELS: ShowcasePanelItem[] = [
  {
    id: 'red-bull',
    alt: 'Red Bull campus event sponsorship showcase',
    code: '#01',
    title: 'Red Bull',
    subtitle: 'Beverages & Student Culture',
    detail:
      'Product sampling vehicles, collegiate sports drops, and sound-car event support.',
    tierOrReach: 'Sampling & Sound Tier',
    budgetMetric: '₹50,000–₹2,00,000 + Product',
    iconName: 'zap',
    logoType: 'brand',
  },
  {
    id: 'notion',
    alt: 'Notion campus workspace sponsorship showcase',
    code: '#02',
    title: 'Notion',
    subtitle: 'Workspace & Productivity Software',
    detail:
      'Student club workspace grants, ambassador merch kits, and campus workflow workshops.',
    tierOrReach: 'Campus Grants & Swag',
    budgetMetric: '₹25,000–₹1,00,000 + Credits',
    iconName: 'file-text',
    logoType: 'brand',
  },
  {
    id: 'spotify',
    alt: 'Spotify campus audio and festival showcase',
    code: '#03',
    title: 'Spotify',
    subtitle: 'Audio & Streaming',
    detail:
      'Listening booths, curated campus fest playlists, and acoustic stage co-branding.',
    tierOrReach: 'Festival Stage Tier',
    budgetMetric: '₹75,000–₹3,00,000',
    iconName: 'music',
    logoType: 'brand',
  },
  {
    id: 'monster-energy',
    alt: 'Monster Energy gaming and sports sponsorship showcase',
    code: '#04',
    title: 'Monster Energy',
    subtitle: 'Performance Beverages',
    detail:
      'Collegiate esports arena support, chiller counters, and outdoor tournament hydration.',
    tierOrReach: 'Esports & Athletics',
    budgetMetric: '₹40,000–₹1,50,000 + Stock',
    iconName: 'flame',
    logoType: 'brand',
  },
  {
    id: 'github',
    alt: 'GitHub hackathon and developer sponsorship showcase',
    code: '#05',
    title: 'GitHub',
    subtitle: 'Developer Platform',
    detail:
      'Hackathon problem tracks, campus developer swag kits, and open-source workshop grants.',
    tierOrReach: 'Hackathon & Open Source',
    budgetMetric: '₹35,000–₹1,50,000 + Swag',
    iconName: 'code',
    logoType: 'brand',
  },
  {
    id: 'boat',
    alt: 'boAt consumer audio campus sponsorship showcase',
    code: '#06',
    title: 'boAt',
    subtitle: 'Consumer Audio & Wearables',
    detail:
      'Audio demo zones, hackathon winner hardware prizes, and festival volunteer gear.',
    tierOrReach: 'Merch & Demo Zone Tier',
    budgetMetric: '₹50,000–₹2,25,000 + Hardware',
    iconName: 'headphones',
    logoType: 'brand',
  },
]

export const PARTNER_COLLEGE_PANELS: ShowcasePanelItem[] = [
  {
    id: 'sies-gst',
    alt: 'SIES GST Nerul Navi Mumbai Engineering and Tech Campus',
    code: '#01',
    title: 'SIES GST',
    subtitle: 'Nerul, Navi Mumbai — Engineering & Tech Campus',
    detail:
      'Technical festivals, IEEE & CSI student chapters, and 24-hour coding hackathons.',
    tierOrReach: '4,500+ Attendees',
    budgetMetric: '₹20,000–₹1,20,000 avg. tier',
    iconName: 'cpu',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'dy-patil',
    alt: 'DY Patil University Navi Mumbai Multidisciplinary and Cultural Hub',
    code: '#02',
    title: 'DY Patil University',
    subtitle: 'Navi Mumbai — Multidisciplinary & Cultural Hub',
    detail:
      'Stadium-scale cultural fests, performing arts societies, and sports & management conclaves.',
    tierOrReach: '18,000+ Footfall',
    budgetMetric: '₹60,000–₹3,50,000 avg. tier',
    iconName: 'graduation-cap',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'pillai-college',
    alt: 'Pillai College Panvel Arts Commerce and Engineering Campus',
    code: '#03',
    title: 'Pillai College',
    subtitle: 'Panvel — Arts, Commerce & Engineering Campus',
    detail:
      'Alegria cultural carnival, media collectives, and cross-disciplinary student chapters.',
    tierOrReach: '20,000+ Footfall',
    budgetMetric: '₹50,000–₹3,00,000 avg. tier',
    iconName: 'ticket',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'bharati-vidyapeeth',
    alt: 'Bharati Vidyapeeth Kharghar Engineering and Management Institute',
    code: '#04',
    title: 'Bharati Vidyapeeth',
    subtitle: 'Kharghar — Engineering & Management Institute',
    detail:
      'Inter-collegiate tech symposia, E-Cell pitch challenges, and active robotics clubs.',
    tierOrReach: '6,000+ Attendees',
    budgetMetric: '₹25,000–₹1,40,000 avg. tier',
    iconName: 'building',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'vjti-mumbai',
    alt: 'VJTI Mumbai Matunga Premier Technical and Robotics Institute',
    code: '#05',
    title: 'VJTI Mumbai',
    subtitle: 'Matunga — Technical & Robotics Institute',
    detail:
      'Technovanza exhibition, autonomous robotics arenas, and engineering research chapters.',
    tierOrReach: '25,000+ Footfall',
    budgetMetric: '₹75,000–₹4,00,000 avg. tier',
    iconName: 'terminal',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'nmims-mumbai',
    alt: 'NMIMS Mumbai Vile Parle Business Design and Innovation Campus',
    code: '#06',
    title: 'NMIMS Mumbai',
    subtitle: 'Vile Parle — Business, Design & Innovation Campus',
    detail:
      'Vaayu cultural fest, startup pitch summits, and consumer product activations.',
    tierOrReach: '15,000+ Footfall',
    budgetMetric: '₹65,000–₹3,50,000 avg. tier',
    iconName: 'rocket',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
]

export const TIED_UP_CLUB_PANELS: ShowcasePanelItem[] = [
  {
    id: 'tech-societies',
    alt: 'Tech and Coding Societies across engineering campuses',
    code: '#01',
    title: 'Tech & Coding Societies',
    subtitle: 'Hackathons, Dev Sprints & Builder Chapters',
    detail:
      '24-to-48 hour hackathons, engineering sprints, and hands-on product workshops.',
    tierOrReach: '12,000+ Attendees',
    budgetMetric: '₹25,000–₹1,50,000',
    iconName: 'terminal',
  },
  {
    id: 'cultural-committees',
    alt: 'Cultural Fest Committees at residential and metro universities',
    code: '#02',
    title: 'Cultural Fest Committees',
    subtitle: 'Main-Stage Festivals & Campus Carnivals',
    detail:
      'Multi-day college festivals with on-ground stalls, stage branding, and product sampling.',
    tierOrReach: '25,000+ Footfall',
    budgetMetric: '₹75,000–₹4,00,000',
    iconName: 'ticket',
  },
  {
    id: 'e-cells',
    alt: 'Entrepreneurship Cells across management and tech institutes',
    code: '#03',
    title: 'Entrepreneurship Cells',
    subtitle: 'Startup Expos & Founder Pitch Summits',
    detail:
      'E-Summits, startup expos, pitch juries, and student founder case competitions.',
    tierOrReach: '8,500+ Delegates',
    budgetMetric: '₹40,000–₹2,00,000',
    iconName: 'rocket',
  },
  {
    id: 'design-media-clubs',
    alt: 'Design and Media Clubs at architecture and creative campuses',
    code: '#04',
    title: 'Design & Media Clubs',
    subtitle: 'Designathons, Creative Studios & Merch Drops',
    detail:
      'Designathons, co-branded merchandise drops, studio critiques, and media showcases.',
    tierOrReach: '6,000+ Visitors',
    budgetMetric: '₹20,000–₹1,10,000',
    iconName: 'pen-tool',
  },
  {
    id: 'sports-boards',
    alt: 'Sports and Athletics Boards hosting inter-college meets',
    code: '#05',
    title: 'Sports & Athletics Boards',
    subtitle: 'Inter-University & Gymkhana Leagues',
    detail:
      'Courtside hydration booths, marathon kits, jersey visibility, and athlete recovery zones.',
    tierOrReach: '15,000+ Athletes & Fans',
    budgetMetric: '₹35,000–₹1,80,000',
    iconName: 'trophy',
  },
  {
    id: 'robotics-guilds',
    alt: 'Robotics and Hardware Guilds across engineering chapters',
    code: '#06',
    title: 'Robotics & Hardware Guilds',
    subtitle: 'Maker Expos & Autonomous Arena Challenges',
    detail:
      'Hardware demo zones, maker expos, component kits, and robotics arena challenges.',
    tierOrReach: '5,500+ Participants',
    budgetMetric: '₹30,000–₹1,50,000',
    iconName: 'cpu',
  },
]
