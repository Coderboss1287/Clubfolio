import type { ReactNode } from 'react'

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
  patternVariant: 'arcs' | 'grid' | 'waves' | 'diagonal' | 'nodes' | 'rings'
  customIcon?: ReactNode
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
    gradientStyle:
      'linear-gradient(155deg, #101426 0%, #2A1633 52%, #7A1C2E 100%)',
    accentColor: '#E8553D',
    iconName: 'zap',
    patternVariant: 'diagonal',
  },
  {
    id: 'notion',
    alt: 'Notion campus workspace sponsorship showcase',
    code: '# 02',
    title: 'Notion',
    subtitle: 'Productivity & Workspace Software',
    detail: 'Student club workspace grants, ambassador merch kits, and campus productivity jams.',
    tierOrReach: 'Campus Ambassador & Swag Tier',
    gradientStyle:
      'linear-gradient(155deg, #1B1D2A 0%, #272A3C 55%, #3D3B4D 100%)',
    accentColor: '#F6F4EF',
    iconName: 'file-text',
    patternVariant: 'grid',
  },
  {
    id: 'spotify',
    alt: 'Spotify campus audio and festival showcase',
    code: '# 03',
    title: 'Spotify',
    subtitle: 'Audio & Streaming',
    detail: 'Listening booths, curated campus fest playlists, and acoustic night co-branding.',
    tierOrReach: 'Festival Stage & Sound Tier',
    gradientStyle:
      'linear-gradient(155deg, #0D1B1A 0%, #14362B 55%, #1E5A3E 100%)',
    accentColor: '#57D38C',
    iconName: 'music',
    patternVariant: 'waves',
  },
  {
    id: 'monster-energy',
    alt: 'Monster Energy gaming and sports sponsorship showcase',
    code: '# 04',
    title: 'Monster Energy',
    subtitle: 'Performance Beverages',
    detail: 'Collegiate esports arena support, chiller counters, and outdoor tournament hydration.',
    tierOrReach: 'Gaming & Sports Sponsorship Tier',
    gradientStyle:
      'linear-gradient(155deg, #0E1218 0%, #17271E 56%, #244726 100%)',
    accentColor: '#9FE870',
    iconName: 'flame',
    patternVariant: 'arcs',
  },
  {
    id: 'github',
    alt: 'GitHub hackathon and developer sponsorship showcase',
    code: '# 05',
    title: 'GitHub',
    subtitle: 'Developer Platform',
    detail: 'Hackathon problem tracks, campus developer swag kits, and open-source workshop grants.',
    tierOrReach: 'Hackathon & Open Source Tier',
    gradientStyle:
      'linear-gradient(155deg, #101426 0%, #1C2344 55%, #373276 100%)',
    accentColor: '#B7ACFF',
    iconName: 'code',
    patternVariant: 'nodes',
  },
  {
    id: 'boat',
    alt: 'boAt consumer audio campus sponsorship showcase',
    code: '# 06',
    title: 'boAt',
    subtitle: 'Consumer Audio & Wearables',
    detail: 'Audio demo zones, hackathon winner hardware prizes, and festival volunteer gear.',
    tierOrReach: 'Tech & Cultural Merch Tier',
    gradientStyle:
      'linear-gradient(155deg, #161826 0%, #34212C 55%, #823128 100%)',
    accentColor: '#E8553D',
    iconName: 'headphones',
    patternVariant: 'rings',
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
    gradientStyle:
      'linear-gradient(155deg, #101426 0%, #1B2748 56%, #2C3F72 100%)',
    accentColor: '#F2B84B',
    iconName: 'terminal',
    patternVariant: 'nodes',
  },
  {
    id: 'cultural-committees',
    alt: 'Cultural Fest Committees at residential and metro universities',
    code: '# 02',
    title: 'Cultural Fest Committees',
    subtitle: 'Tier-1 Metro & Residential Universities',
    detail: 'Multi-day college festivals with experiential stalls, main-stage branding, and sampling.',
    tierOrReach: '25,000+ Multi-Day Festival Footfall',
    gradientStyle:
      'linear-gradient(155deg, #1B152B 0%, #3A223B 55%, #753D2C 100%)',
    accentColor: '#F2B84B',
    iconName: 'ticket',
    patternVariant: 'arcs',
  },
  {
    id: 'e-cells',
    alt: 'Entrepreneurship Cells across management and tech institutes',
    code: '# 03',
    title: 'Entrepreneurship Cells',
    subtitle: 'Leading Business & Tech Institutes',
    detail: 'E-Summits, startup expos, pitch juries, and student founder case competitions.',
    tierOrReach: '8,500+ Student Founders & Delegates',
    gradientStyle:
      'linear-gradient(155deg, #121828 0%, #242B3E 55%, #554829 100%)',
    accentColor: '#F2B84B',
    iconName: 'rocket',
    patternVariant: 'diagonal',
  },
  {
    id: 'design-media-clubs',
    alt: 'Design and Media Clubs at architecture and creative campuses',
    code: '# 04',
    title: 'Design & Media Clubs',
    subtitle: 'Design, Architecture & Liberal Arts Campuses',
    detail: 'Designathons, creative merchandise drops, studio critiques, and media showcases.',
    tierOrReach: '6,000+ Creative Showcase Visitors',
    gradientStyle:
      'linear-gradient(155deg, #1E1721 0%, #3C242B 55%, #6A3A30 100%)',
    accentColor: '#F2B84B',
    iconName: 'pen-tool',
    patternVariant: 'grid',
  },
  {
    id: 'sports-boards',
    alt: 'Sports and Athletics Boards hosting inter-college meets',
    code: '# 05',
    title: 'Sports & Athletics Boards',
    subtitle: 'Inter-University & Gymkhana Leagues',
    detail: 'Courtside hydration booths, marathon kits, jersey visibility, and athlete recovery lounges.',
    tierOrReach: '15,000+ Tournament Athletes & Fans',
    gradientStyle:
      'linear-gradient(155deg, #0E1A26 0%, #183640 55%, #2B524C 100%)',
    accentColor: '#F2B84B',
    iconName: 'trophy',
    patternVariant: 'rings',
  },
  {
    id: 'robotics-guilds',
    alt: 'Robotics and Hardware Guilds across engineering chapters',
    code: '# 06',
    title: 'Robotics & Hardware Guilds',
    subtitle: 'Engineering & Applied Science Chapters',
    detail: 'Hardware demo zones, maker expos, component giveaways, and robotics arena challenges.',
    tierOrReach: '5,500+ Maker Expo Participants',
    gradientStyle:
      'linear-gradient(155deg, #141724 0%, #262A3C 55%, #493829 100%)',
    accentColor: '#F2B84B',
    iconName: 'cpu',
    patternVariant: 'waves',
  },
]
