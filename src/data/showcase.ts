import type { ReactNode } from 'react'
import type { ShowcaseLogoId } from '../components/showcase/ShowcaseLogos'
import { COLLEGES, COLLEGE_PALETTES } from './colleges'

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

const SHADE_PALETTES = COLLEGE_PALETTES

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

export const PARTNER_COLLEGE_PANELS: ShowcasePanelItem[] = COLLEGES.map(
  (college) => ({
    id: college.id,
    alt: `${college.name} in ${college.location}`,
    code: college.code,
    title: college.shortName,
    location: college.location,
    subtitle: college.category,
    detail: college.description,
    tierOrReach: `${college.students} · ${college.activeClubs} Active Clubs`,
    ctaLabel: 'Explore Campus Clubs',
    iconName: 'graduation-cap',
    gradientStyle: college.gradientStyle,
    accentColor: college.accentColor,
    textTone: college.textTone,
  }),
)
