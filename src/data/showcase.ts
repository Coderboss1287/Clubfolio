import type { ReactNode } from 'react'
import type { ShowcaseLogoId } from '../components/showcase/ShowcaseLogos'

export interface ShowcasePanelItem {
  id: string
  src?: string
  alt: string
  code: string
  title: string
  location?: string
  subtitle: string
  detail: string
  tierOrReach: string
  ctaLabel?: string
  logoId?: ShowcaseLogoId
  textTone?: 'light' | 'dark'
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
    | 'graduation-cap'
    | 'building-2'
  customIcon?: ReactNode
}

const SHADE_PALETTES = {
  crimson: {
    gradientStyle:
      'linear-gradient(180deg, #FF4B4B 0%, #FF4B4B 22%, #DC1E1E 22%, #DC1E1E 50%, #B81414 50%, #B81414 76%, #800909 76%, #800909 100%)',
    accentColor: '#FFE5E5',
    textTone: 'light' as const,
  },
  slate: {
    gradientStyle:
      'linear-gradient(180deg, #4E5273 0%, #4E5273 22%, #3D405B 22%, #3D405B 50%, #32354C 50%, #32354C 76%, #2B2D42 76%, #2B2D42 100%)',
    accentColor: '#E8EAF6',
    textTone: 'light' as const,
  },
  emerald: {
    gradientStyle:
      'linear-gradient(180deg, #7AC74F 0%, #7AC74F 22%, #48A842 22%, #48A842 50%, #2D8A3E 50%, #2D8A3E 76%, #1D682B 76%, #1D682B 100%)',
    accentColor: '#E9FCE4',
    textTone: 'light' as const,
  },
  amber: {
    gradientStyle:
      'linear-gradient(180deg, #FFA600 0%, #FFA600 22%, #F98902 22%, #F98902 50%, #F25C05 50%, #F25C05 76%, #D64904 76%, #D64904 100%)',
    accentColor: '#141414',
    textTone: 'dark' as const,
  },
  cobalt: {
    gradientStyle:
      'linear-gradient(180deg, #00B4D8 0%, #00B4D8 22%, #008EC4 22%, #008EC4 50%, #005B9E 50%, #005B9E 76%, #023E8A 76%, #023E8A 100%)',
    accentColor: '#E0F7FF',
    textTone: 'light' as const,
  },
  maroonPurple: {
    gradientStyle:
      'linear-gradient(180deg, #7B2CBF 0%, #7B2CBF 22%, #921B6B 22%, #921B6B 50%, #A4133C 50%, #A4133C 76%, #590D22 76%, #590D22 100%)',
    accentColor: '#FDE8EF',
    textTone: 'light' as const,
  },
}

export const PARTNER_BRAND_PANELS: ShowcasePanelItem[] = [
  {
    id: 'red-bull',
    alt: 'Red Bull campus event sponsorship showcase',
    code: '# 01',
    title: 'Red Bull',
    subtitle: 'Beverages & Student Culture',
    detail: 'Product sampling vehicles, collegiate sports drops, and sound-car event support.',
    tierOrReach: 'Event Fuel & Sampling Tier',
    logoId: 'red-bull',
    iconName: 'zap',
    ...SHADE_PALETTES.crimson,
  },
  {
    id: 'notion',
    alt: 'Notion campus workspace sponsorship showcase',
    code: '# 02',
    title: 'Notion',
    subtitle: 'Productivity & Workspace Software',
    detail: 'Student club workspace grants, ambassador merch kits, and campus productivity jams.',
    tierOrReach: 'Campus Ambassador & Swag Tier',
    logoId: 'notion',
    iconName: 'file-text',
    ...SHADE_PALETTES.slate,
  },
  {
    id: 'spotify',
    alt: 'Spotify campus audio and festival showcase',
    code: '# 03',
    title: 'Spotify',
    subtitle: 'Audio & Streaming',
    detail: 'Listening booths, curated campus fest playlists, and acoustic night co-branding.',
    tierOrReach: 'Festival Stage & Sound Tier',
    logoId: 'spotify',
    iconName: 'music',
    ...SHADE_PALETTES.emerald,
  },
  {
    id: 'monster-energy',
    alt: 'Monster Energy gaming and sports sponsorship showcase',
    code: '# 04',
    title: 'Monster Energy',
    subtitle: 'Performance Beverages',
    detail: 'Collegiate esports arena support, chiller counters, and outdoor tournament hydration.',
    tierOrReach: 'Gaming & Sports Sponsorship Tier',
    logoId: 'monster-energy',
    iconName: 'flame',
    ...SHADE_PALETTES.amber,
  },
  {
    id: 'github',
    alt: 'GitHub hackathon and developer sponsorship showcase',
    code: '# 05',
    title: 'GitHub',
    subtitle: 'Developer Platform',
    detail: 'Hackathon problem tracks, campus developer swag kits, and open-source workshop grants.',
    tierOrReach: 'Hackathon & Open Source Tier',
    logoId: 'github',
    iconName: 'code',
    ...SHADE_PALETTES.cobalt,
  },
  {
    id: 'boat',
    alt: 'boAt consumer audio campus sponsorship showcase',
    code: '# 06',
    title: 'boAt',
    subtitle: 'Consumer Audio & Wearables',
    detail: 'Audio demo zones, hackathon winner hardware prizes, and festival volunteer gear.',
    tierOrReach: 'Tech & Cultural Merch Tier',
    logoId: 'boat',
    iconName: 'headphones',
    ...SHADE_PALETTES.maroonPurple,
  },
]

export const TIED_UP_CLUB_PANELS: ShowcasePanelItem[] = [
  {
    id: 'tech-societies',
    alt: 'Tech and Coding Societies across engineering campuses',
    code: '# 01',
    title: 'Tech & Coding Societies',
    subtitle: 'IITs, NITs & Top Engineering Campuses',
    detail: '24-to-48 hour hackathons, engineering sprints, and hands-on product workshops.',
    tierOrReach: '12,000+ Annual Hackathon Attendees',
    iconName: 'terminal',
    ...SHADE_PALETTES.crimson,
  },
  {
    id: 'cultural-committees',
    alt: 'Cultural Fest Committees at residential and metro universities',
    code: '# 02',
    title: 'Cultural Fest Committees',
    subtitle: 'Tier-1 Metro & Residential Universities',
    detail: 'Multi-day college festivals with experiential stalls, main-stage branding, and sampling.',
    tierOrReach: '25,000+ Multi-Day Festival Footfall',
    iconName: 'ticket',
    ...SHADE_PALETTES.slate,
  },
  {
    id: 'e-cells',
    alt: 'Entrepreneurship Cells across management and tech institutes',
    code: '# 03',
    title: 'Entrepreneurship Cells',
    subtitle: 'Leading Business & Tech Institutes',
    detail: 'E-Summits, startup expos, pitch juries, and student founder case competitions.',
    tierOrReach: '8,500+ Student Founders & Delegates',
    iconName: 'rocket',
    ...SHADE_PALETTES.emerald,
  },
  {
    id: 'design-media-clubs',
    alt: 'Design and Media Clubs at architecture and creative campuses',
    code: '# 04',
    title: 'Design & Media Clubs',
    subtitle: 'Design, Architecture & Liberal Arts Campuses',
    detail: 'Designathons, creative merchandise drops, studio critiques, and media showcases.',
    tierOrReach: '6,000+ Creative Showcase Visitors',
    iconName: 'pen-tool',
    ...SHADE_PALETTES.amber,
  },
  {
    id: 'sports-boards',
    alt: 'Sports and Athletics Boards hosting inter-college meets',
    code: '# 05',
    title: 'Sports & Athletics Boards',
    subtitle: 'Inter-University & Gymkhana Leagues',
    detail: 'Courtside hydration booths, marathon kits, jersey visibility, and athlete recovery lounges.',
    tierOrReach: '15,000+ Tournament Athletes & Fans',
    iconName: 'trophy',
    ...SHADE_PALETTES.cobalt,
  },
  {
    id: 'robotics-guilds',
    alt: 'Robotics and Hardware Guilds across engineering chapters',
    code: '# 06',
    title: 'Robotics & Hardware Guilds',
    subtitle: 'Engineering & Applied Science Chapters',
    detail: 'Hardware demo zones, maker expos, component giveaways, and robotics arena challenges.',
    tierOrReach: '5,500+ Maker Expo Participants',
    iconName: 'cpu',
    ...SHADE_PALETTES.maroonPurple,
  },
]

export const PARTNER_COLLEGE_PANELS: ShowcasePanelItem[] = [
  {
    id: 'sies-gst',
    alt: 'SIES GST campus in Nerul, Navi Mumbai',
    code: '# 01',
    title: 'SIES GST',
    location: 'Nerul, Navi Mumbai',
    subtitle: 'Engineering & Tech Campus',
    detail: 'Flagship engineering campus known for annual tech fests, IEEE & CSI chapters, and 24-hour collegiate hackathons.',
    tierOrReach: '4,500+ Students · 14 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'sies-gst',
    iconName: 'terminal',
    ...SHADE_PALETTES.crimson,
  },
  {
    id: 'dy-patil',
    alt: 'DY Patil University campus in Navi Mumbai',
    code: '# 02',
    title: 'DY Patil University',
    location: 'Navi Mumbai',
    subtitle: 'Multidisciplinary & Cultural Hub',
    detail: 'Sprawling university hub hosting high-footfall cultural festivals, stadium sports leagues, and lifestyle activations.',
    tierOrReach: '18,000+ Footfall · 28 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'dy-patil',
    iconName: 'ticket',
    ...SHADE_PALETTES.slate,
  },
  {
    id: 'pillai-college',
    alt: 'Pillai College campus in Panvel',
    code: '# 03',
    title: 'Pillai College',
    location: 'Panvel',
    subtitle: 'Arts, Commerce & Engineering Campus',
    detail: 'Vibrant multidisciplinary campus home to Alegria festival, student entrepreneurship cells, and active media societies.',
    tierOrReach: '12,000+ Students · 22 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'pillai-college',
    iconName: 'graduation-cap',
    ...SHADE_PALETTES.emerald,
  },
  {
    id: 'bharati-vidyapeeth',
    alt: 'Bharati Vidyapeeth institute in Kharghar',
    code: '# 04',
    title: 'Bharati Vidyapeeth',
    location: 'Kharghar',
    subtitle: 'Engineering & Management Institute',
    detail: 'Focused engineering and management campus running technical symposiums, E-Summits, and inter-college case sprints.',
    tierOrReach: '7,500+ Students · 16 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'bharati-vidyapeeth',
    iconName: 'building-2',
    ...SHADE_PALETTES.amber,
  },
  {
    id: 'vjti-mumbai',
    alt: 'VJTI Mumbai campus in Matunga',
    code: '# 05',
    title: 'VJTI Mumbai',
    location: 'Matunga',
    subtitle: 'Premier Technical & Robotics Institute',
    detail: 'Historic premier engineering institute behind Technovanza & Pratibimb, drawing top student builders and robotics teams.',
    tierOrReach: '20,000+ Fest Footfall · 24 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'vjti-mumbai',
    iconName: 'cpu',
    ...SHADE_PALETTES.cobalt,
  },
  {
    id: 'nmims-mumbai',
    alt: 'NMIMS Mumbai campus in Vile Parle',
    code: '# 06',
    title: 'NMIMS Mumbai',
    location: 'Vile Parle',
    subtitle: 'Business, Design & Innovation Campus',
    detail: 'Premier metro business, tech, and design campus driving brand case challenges, startup expos, and creator showcases.',
    tierOrReach: '15,000+ Students · 30 Active Clubs',
    ctaLabel: 'Explore Campus Clubs',
    logoId: 'nmims-mumbai',
    iconName: 'rocket',
    ...SHADE_PALETTES.maroonPurple,
  },
]
