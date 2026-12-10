export interface ShowcasePanelItem {
  id: string
  src?: string
  alt: string
  code: string
  title: string
  subtitle: string
  detail: string
  tierOrReach: string
  gradientStyle: string
  accentColor: string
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

/**
 * Shared vibrant multi-tone shade palettes (# 01 to # 06) across all 3 showcase pages.
 */
const PANEL_GRADIENTS = {
  crimson: 'linear-gradient(160deg, #FF4B4B 0%, #D91E18 52%, #800909 100%)',
  slate: 'linear-gradient(160deg, #3D405B 0%, #34374F 52%, #2B2D42 100%)',
  emerald: 'linear-gradient(160deg, #7AC74F 0%, #4BA947 52%, #2D8A3E 100%)',
  amber: 'linear-gradient(160deg, #FFA600 0%, #F98003 52%, #F25C05 100%)',
  cobalt: 'linear-gradient(160deg, #00B4D8 0%, #0077B6 52%, #023E8A 100%)',
  royal: 'linear-gradient(160deg, #7B2CBF 0%, #A4133C 58%, #590D22 100%)',
} as const

export const PARTNER_BRAND_PANELS: ShowcasePanelItem[] = [
  {
    id: 'red-bull',
    alt: 'Red Bull campus event sponsorship showcase',
    code: '# 01',
    title: 'Red Bull',
    subtitle: 'Beverages & Student Culture',
    detail:
      'Product sampling vehicles, collegiate sports drops, and sound-car event support.',
    tierOrReach: 'Event Fuel & Sampling Tier',
    gradientStyle: PANEL_GRADIENTS.crimson,
    accentColor: '#FFE5E5',
    iconName: 'zap',
    logoType: 'brand',
  },
  {
    id: 'notion',
    alt: 'Notion campus workspace sponsorship showcase',
    code: '# 02',
    title: 'Notion',
    subtitle: 'Productivity & Workspace Software',
    detail:
      'Student club workspace grants, ambassador merch kits, and campus productivity jams.',
    tierOrReach: 'Campus Ambassador & Swag Tier',
    gradientStyle: PANEL_GRADIENTS.slate,
    accentColor: '#E2E8F0',
    iconName: 'file-text',
    logoType: 'brand',
  },
  {
    id: 'spotify',
    alt: 'Spotify campus audio and festival showcase',
    code: '# 03',
    title: 'Spotify',
    subtitle: 'Audio & Streaming',
    detail:
      'Listening booths, curated campus fest playlists, and acoustic night co-branding.',
    tierOrReach: 'Festival Stage & Sound Tier',
    gradientStyle: PANEL_GRADIENTS.emerald,
    accentColor: '#ECFDF5',
    iconName: 'music',
    logoType: 'brand',
  },
  {
    id: 'monster-energy',
    alt: 'Monster Energy gaming and sports sponsorship showcase',
    code: '# 04',
    title: 'Monster Energy',
    subtitle: 'Performance Beverages',
    detail:
      'Collegiate esports arena support, chiller counters, and outdoor tournament hydration.',
    tierOrReach: 'Gaming & Sports Sponsorship Tier',
    gradientStyle: PANEL_GRADIENTS.amber,
    accentColor: '#FFFBEB',
    iconName: 'flame',
    logoType: 'brand',
  },
  {
    id: 'github',
    alt: 'GitHub hackathon and developer sponsorship showcase',
    code: '# 05',
    title: 'GitHub',
    subtitle: 'Developer Platform',
    detail:
      'Hackathon problem tracks, campus developer swag kits, and open-source workshop grants.',
    tierOrReach: 'Hackathon & Open Source Tier',
    gradientStyle: PANEL_GRADIENTS.cobalt,
    accentColor: '#E0F7FA',
    iconName: 'code',
    logoType: 'brand',
  },
  {
    id: 'boat',
    alt: 'boAt consumer audio campus sponsorship showcase',
    code: '# 06',
    title: 'boAt',
    subtitle: 'Consumer Audio & Wearables',
    detail:
      'Audio demo zones, hackathon winner hardware prizes, and festival volunteer gear.',
    tierOrReach: 'Tech & Cultural Merch Tier',
    gradientStyle: PANEL_GRADIENTS.royal,
    accentColor: '#FCE7F3',
    iconName: 'headphones',
    logoType: 'brand',
  },
]

export const PARTNER_COLLEGE_PANELS: ShowcasePanelItem[] = [
  {
    id: 'sies-gst',
    alt: 'SIES GST Nerul Navi Mumbai Engineering and Tech Campus',
    code: '# 01',
    title: 'SIES GST',
    subtitle: 'Nerul, Navi Mumbai — Engineering & Tech Campus',
    detail:
      'Flagship technical festivals, IEEE & CSI student chapters, and high-turnout coding hackathons.',
    tierOrReach: '4,500+ Active Tech Footfall',
    gradientStyle: PANEL_GRADIENTS.crimson,
    accentColor: '#FFE5E5',
    iconName: 'cpu',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'dy-patil',
    alt: 'DY Patil University Navi Mumbai Multidisciplinary and Cultural Hub',
    code: '# 02',
    title: 'DY Patil University',
    subtitle: 'Navi Mumbai — Multidisciplinary & Cultural Hub',
    detail:
      'Stadium-scale cultural fests, performing arts societies, and sports & management conclaves.',
    tierOrReach: '18,000+ Annual Fest Crowd',
    gradientStyle: PANEL_GRADIENTS.slate,
    accentColor: '#E2E8F0',
    iconName: 'graduation-cap',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'pillai-college',
    alt: 'Pillai College Panvel Arts Commerce and Engineering Campus',
    code: '# 03',
    title: 'Pillai College',
    subtitle: 'Panvel — Arts, Commerce & Engineering Campus',
    detail:
      'Alegria cultural carnival, vibrant media collectives, and cross-disciplinary student guilds.',
    tierOrReach: '20,000+ Festival Footfall',
    gradientStyle: PANEL_GRADIENTS.emerald,
    accentColor: '#ECFDF5',
    iconName: 'ticket',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'bharati-vidyapeeth',
    alt: 'Bharati Vidyapeeth Kharghar Engineering and Management Institute',
    code: '# 04',
    title: 'Bharati Vidyapeeth',
    subtitle: 'Kharghar — Engineering & Management Institute',
    detail:
      'Inter-collegiate tech symposiums, E-Cell pitch challenges, and active robotics clubs.',
    tierOrReach: '6,000+ Campus Attendees',
    gradientStyle: PANEL_GRADIENTS.amber,
    accentColor: '#FFFBEB',
    iconName: 'building',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'vjti-mumbai',
    alt: 'VJTI Mumbai Matunga Premier Technical and Robotics Institute',
    code: '# 05',
    title: 'VJTI Mumbai',
    subtitle: 'Matunga — Premier Technical & Robotics Institute',
    detail:
      'Technovanza showcase, autonomous robotics arenas, and legacy engineering research chapters.',
    tierOrReach: '25,000+ Technovanza Reach',
    gradientStyle: PANEL_GRADIENTS.cobalt,
    accentColor: '#E0F7FA',
    iconName: 'terminal',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
  {
    id: 'nmims-mumbai',
    alt: 'NMIMS Mumbai Vile Parle Business Design and Innovation Campus',
    code: '# 06',
    title: 'NMIMS Mumbai',
    subtitle: 'Vile Parle — Business, Design & Innovation Campus',
    detail:
      'Vaayu cultural fest, startup pitch summits, and high-engagement consumer brand activations.',
    tierOrReach: '15,000+ Metro Youth Reach',
    gradientStyle: PANEL_GRADIENTS.royal,
    accentColor: '#FCE7F3',
    iconName: 'rocket',
    logoType: 'college',
    ctaLabel: 'Explore Campus Clubs',
  },
]

export const TIED_UP_CLUB_PANELS: ShowcasePanelItem[] = [
  {
    id: 'tech-societies',
    alt: 'Tech and Coding Societies across engineering campuses',
    code: '# 01',
    title: 'Tech & Coding Societies',
    subtitle: 'Hackathons, Dev Sprints & Builder Chapters',
    detail:
      '24-to-48 hour hackathons, engineering sprints, and hands-on product workshops.',
    tierOrReach: '12,000+ Annual Hackathon Attendees',
    gradientStyle: PANEL_GRADIENTS.crimson,
    accentColor: '#FFE5E5',
    iconName: 'terminal',
  },
  {
    id: 'cultural-committees',
    alt: 'Cultural Fest Committees at residential and metro universities',
    code: '# 02',
    title: 'Cultural Fest Committees',
    subtitle: 'Main-Stage Festivals & Campus Carnivals',
    detail:
      'Multi-day college festivals with experiential stalls, main-stage branding, and sampling.',
    tierOrReach: '25,000+ Multi-Day Festival Footfall',
    gradientStyle: PANEL_GRADIENTS.slate,
    accentColor: '#E2E8F0',
    iconName: 'ticket',
  },
  {
    id: 'e-cells',
    alt: 'Entrepreneurship Cells across management and tech institutes',
    code: '# 03',
    title: 'Entrepreneurship Cells',
    subtitle: 'Startup Expos & Founder Pitch Summits',
    detail:
      'E-Summits, startup expos, pitch juries, and student founder case competitions.',
    tierOrReach: '8,500+ Student Founders & Delegates',
    gradientStyle: PANEL_GRADIENTS.emerald,
    accentColor: '#ECFDF5',
    iconName: 'rocket',
  },
  {
    id: 'design-media-clubs',
    alt: 'Design and Media Clubs at architecture and creative campuses',
    code: '# 04',
    title: 'Design & Media Clubs',
    subtitle: 'Designathons, Creative Studios & Merch Drops',
    detail:
      'Designathons, creative merchandise drops, studio critiques, and media showcases.',
    tierOrReach: '6,000+ Creative Showcase Visitors',
    gradientStyle: PANEL_GRADIENTS.amber,
    accentColor: '#FFFBEB',
    iconName: 'pen-tool',
  },
  {
    id: 'sports-boards',
    alt: 'Sports and Athletics Boards hosting inter-college meets',
    code: '# 05',
    title: 'Sports & Athletics Boards',
    subtitle: 'Inter-University & Gymkhana Leagues',
    detail:
      'Courtside hydration booths, marathon kits, jersey visibility, and athlete recovery lounges.',
    tierOrReach: '15,000+ Tournament Athletes & Fans',
    gradientStyle: PANEL_GRADIENTS.cobalt,
    accentColor: '#E0F7FA',
    iconName: 'trophy',
  },
  {
    id: 'robotics-guilds',
    alt: 'Robotics and Hardware Guilds across engineering chapters',
    code: '# 06',
    title: 'Robotics & Hardware Guilds',
    subtitle: 'Maker Expos & Autonomous Arena Challenges',
    detail:
      'Hardware demo zones, maker expos, component giveaways, and robotics arena challenges.',
    tierOrReach: '5,500+ Maker Expo Participants',
    gradientStyle: PANEL_GRADIENTS.royal,
    accentColor: '#FCE7F3',
    iconName: 'cpu',
  },
]
