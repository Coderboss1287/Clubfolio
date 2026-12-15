export type CollegeCity = 'Navi Mumbai' | 'Mumbai' | 'Pune'

export type CollegePaletteKey =
  | 'crimson'
  | 'slate'
  | 'emerald'
  | 'amber'
  | 'cobalt'
  | 'maroonPurple'

export const COLLEGE_CITIES: readonly CollegeCity[] = [
  'Navi Mumbai',
  'Mumbai',
  'Pune',
]

export const COLLEGE_STREAMS = [
  'All Streams',
  'Engineering & Tech',
  'Management & Business',
  'Arts, Culture & Media',
  'Multidisciplinary',
  'Science & Commerce',
  'Medical & Pharmacy',
  'Law & Design',
] as const

export type CollegeStreamOption = (typeof COLLEGE_STREAMS)[number]
export type CollegeStreamTag = Exclude<CollegeStreamOption, 'All Streams'>

export interface CollegeItem {
  id: string
  code: string
  name: string
  shortName: string
  city: CollegeCity
  area: string
  location: string
  category: string
  streams: readonly CollegeStreamTag[]
  students: string
  description: string
  domain: string
  allowedEmailDomains: string[]
  logoUrl: string
  paletteKey: CollegePaletteKey
  gradientStyle: string
  accentColor: string
  textTone: 'light' | 'dark'
}

export const COLLEGE_PALETTES: Record<
  CollegePaletteKey,
  {
    gradientStyle: string
    accentColor: string
    textTone: 'light' | 'dark'
  }
> = {
  crimson: {
    gradientStyle:
      'linear-gradient(180deg, #B91C1C 0%, #B91C1C 22%, #991B1B 22%, #991B1B 50%, #7F1D1D 50%, #7F1D1D 76%, #651414 76%, #651414 100%)',
    accentColor: '#FFE5E5',
    textTone: 'light',
  },
  slate: {
    gradientStyle:
      'linear-gradient(180deg, #4E5273 0%, #4E5273 22%, #3D405B 22%, #3D405B 50%, #32354C 50%, #32354C 76%, #2B2D42 76%, #2B2D42 100%)',
    accentColor: '#E8EAF6',
    textTone: 'light',
  },
  emerald: {
    gradientStyle:
      'linear-gradient(180deg, #15803D 0%, #15803D 22%, #166534 22%, #166534 50%, #14532D 50%, #14532D 76%, #0D3B1E 76%, #0D3B1E 100%)',
    accentColor: '#E9FCE4',
    textTone: 'light',
  },
  amber: {
    gradientStyle:
      'linear-gradient(180deg, #FFA600 0%, #FFA600 22%, #F98902 22%, #F98902 50%, #F25C05 50%, #F25C05 76%, #D64904 76%, #D64904 100%)',
    accentColor: '#141414',
    textTone: 'dark',
  },
  cobalt: {
    gradientStyle:
      'linear-gradient(180deg, #00B4D8 0%, #00B4D8 22%, #008EC4 22%, #008EC4 50%, #005B9E 50%, #005B9E 76%, #023E8A 76%, #023E8A 100%)',
    accentColor: '#E0F7FF',
    textTone: 'light',
  },
  maroonPurple: {
    gradientStyle:
      'linear-gradient(180deg, #7B2CBF 0%, #7B2CBF 22%, #921B6B 22%, #921B6B 50%, #A4133C 50%, #A4133C 76%, #590D22 76%, #590D22 100%)',
    accentColor: '#FDE8EF',
    textTone: 'light',
  },
}

export const PALETTE_ROTATION: readonly CollegePaletteKey[] = [
  'crimson',
  'slate',
  'emerald',
  'amber',
  'cobalt',
  'maroonPurple',
]

export function slugifyClubName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'student-club'
}

interface RawCollegeSeed {
  id: string
  name: string
  shortName: string
  city: CollegeCity
  area: string
  category: string
  streams: readonly CollegeStreamTag[]
  students: string
  description: string
  domain: string
  allowedEmailDomains: string[]
}

const STREAM_CATEGORY_PATTERNS: Record<CollegeStreamTag, RegExp> = {
  'Engineering & Tech': /engineer|tech|computer|robotics|motorsports|software/i,
  'Management & Business': /management|business|entrepreneur|finance|mba|bba/i,
  'Arts, Culture & Media': /arts|cultur|media|film|youth/i,
  Multidisciplinary: /multidisciplinary|university/i,
  'Science & Commerce': /science|commerce/i,
  'Medical & Pharmacy': /medical|pharma|health|dental/i,
  'Law & Design': /law|design|legal/i,
}

export function collegeMatchesStream(
  college: Pick<CollegeItem, 'category'> & {
    streams?: readonly CollegeStreamTag[]
    stream?: string
  },
  stream: CollegeStreamOption,
): boolean {
  if (stream === 'All Streams') return true
  if (college.stream && college.stream.toLowerCase() === stream.toLowerCase()) {
    return true
  }
  if (Array.isArray(college.streams) && college.streams.includes(stream)) {
    return true
  }
  const normalizedCategory = college.category.trim()
  return STREAM_CATEGORY_PATTERNS[stream].test(normalizedCategory)
}

const RAW_COLLEGES: readonly RawCollegeSeed[] = [
  // Navi Mumbai (8)
  {
    id: 'sies-gst',
    name: 'SIES Graduate School of Technology (SIES GST)',
    shortName: 'SIES GST',
    city: 'Navi Mumbai',
    area: 'Nerul, Navi Mumbai',
    category: 'Engineering & Tech Campus',
    streams: ['Engineering & Tech'],
    students: '4,500+ Students',
    description:
      'Engineering campus known for annual tech fests, IEEE & CSI chapters, and 24-hour collegiate hackathons.',
    domain: 'siesgst.edu.in',
    allowedEmailDomains: [
      'gst.sies.edu.in',
      'sies.edu.in',
      'siesgst.edu.in',
      'siesgst.ac.in',
    ],
  },
  {
    id: 'dyp-rait',
    name: 'Ramrao Adik Institute of Technology (DY Patil University)',
    shortName: 'DY Patil (RAIT)',
    city: 'Navi Mumbai',
    area: 'Nerul, Navi Mumbai',
    category: 'Multidisciplinary & Engineering Hub',
    streams: [
      'Multidisciplinary',
      'Engineering & Tech',
      'Medical & Pharmacy',
      'Management & Business',
      'Law & Design',
    ],
    students: '15,000+ Students',
    description:
      'Large Navi Mumbai university campus hosting Horizons fest, sports leagues, and creator-led student summits.',
    domain: 'dypatil.edu',
    allowedEmailDomains: ['dypatil.edu', 'rait.ac.in', 'students.dypatil.edu'],
  },
  {
    id: 'pillai-pce',
    name: 'Pillai College of Engineering (PCE)',
    shortName: 'Pillai College',
    city: 'Navi Mumbai',
    area: 'New Panvel, Navi Mumbai',
    category: 'Arts, Commerce & Engineering Campus',
    streams: [
      'Engineering & Tech',
      'Arts, Culture & Media',
      'Science & Commerce',
      'Management & Business',
    ],
    students: '12,000+ Students',
    description:
      'Vibrant Panvel campus flagship home to Alegria festival, design communities, and inter-college competitions.',
    domain: 'pce.ac.in',
    allowedEmailDomains: ['pce.ac.in', 'student.mes.ac.in', 'mes.ac.in'],
  },
  {
    id: 'bvcoe-nm',
    name: 'Bharati Vidyapeeth College of Engineering (BVCOE)',
    shortName: 'Bharati Vidyapeeth',
    city: 'Navi Mumbai',
    area: 'Kharghar, Navi Mumbai',
    category: 'Engineering & Management Institute',
    streams: ['Engineering & Tech', 'Management & Business'],
    students: '8,000+ Students',
    description:
      'Established Kharghar institute running robotics guilds, coding clubs, and multi-day management symposia.',
    domain: 'bvcoenm.edu.in',
    allowedEmailDomains: ['bvcoenm.edu.in', 'bharatividyapeeth.edu'],
  },
  {
    id: 'fcrit-vashi',
    name: 'Fr. C. Rodrigues Institute of Technology (FCRIT)',
    shortName: 'FCRIT Vashi',
    city: 'Navi Mumbai',
    area: 'Vashi, Navi Mumbai',
    category: 'Engineering & Robotics Campus',
    streams: ['Engineering & Tech'],
    students: '3,800+ Students',
    description:
      'Top Navi Mumbai engineering campus featuring active IEEE, CSI, Etamax cultural fest, and hardware teams.',
    domain: 'fcrit.ac.in',
    allowedEmailDomains: ['fcrit.ac.in'],
  },
  {
    id: 'terna-nerul',
    name: 'Terna Engineering College',
    shortName: 'Terna Nerul',
    city: 'Navi Mumbai',
    area: 'Nerul, Navi Mumbai',
    category: 'Engineering & Innovation Campus',
    streams: ['Engineering & Tech', 'Medical & Pharmacy'],
    students: '5,200+ Students',
    description:
      'Active technical & cultural campus hosting Revive fest, E-Cell startup conclaves, and coding marathons.',
    domain: 'ternaengg.ac.in',
    allowedEmailDomains: ['ternaengg.ac.in', 'terna.org'],
  },
  {
    id: 'mgm-kamothe',
    name: "MGM's College of Engineering and Technology",
    shortName: 'MGM Kamothe',
    city: 'Navi Mumbai',
    area: 'Kamothe, Navi Mumbai',
    category: 'Engineering & Technology Campus',
    streams: ['Engineering & Tech', 'Multidisciplinary', 'Medical & Pharmacy'],
    students: '4,200+ Students',
    description:
      'Multidisciplinary Navi Mumbai campus with vibrant sports boards, SAE motor teams, and annual technical fests.',
    domain: 'mgmcet.ac.in',
    allowedEmailDomains: ['mgmcet.ac.in', 'mgmu.ac.in'],
  },
  {
    id: 'dmce-airoli',
    name: 'Datta Meghe College of Engineering (DMCE)',
    shortName: 'DMCE Airoli',
    city: 'Navi Mumbai',
    area: 'Airoli, Navi Mumbai',
    category: 'Engineering & Tech Societies Hub',
    streams: ['Engineering & Tech'],
    students: '4,800+ Students',
    description:
      'Airoli engineering hub known for Technitude, GDSC chapters, cultural boards, and hackathon teams.',
    domain: 'dmce.ac.in',
    allowedEmailDomains: ['dmce.ac.in'],
  },

  // Mumbai (8)
  {
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay (IIT Bombay)',
    shortName: 'IIT Bombay',
    city: 'Mumbai',
    area: 'Powai, Mumbai',
    category: 'Premier Research & Festival Campus',
    streams: [
      'Engineering & Tech',
      'Multidisciplinary',
      'Science & Commerce',
      'Management & Business',
      'Law & Design',
    ],
    students: '150,000+ Fest Footfall',
    description:
      'Home to Mood Indigo, Techfest, E-Summit, and India’s largest student-run innovation & cultural ecosystems.',
    domain: 'iitb.ac.in',
    allowedEmailDomains: ['iitb.ac.in'],
  },
  {
    id: 'vjti-matunga',
    name: 'Veermata Jijabai Technological Institute (VJTI)',
    shortName: 'VJTI Mumbai',
    city: 'Mumbai',
    area: 'Matunga, Mumbai',
    category: 'Premier Technical & Robotics Institute',
    streams: ['Engineering & Tech'],
    students: '25,000+ Fest Footfall',
    description:
      'Historic Mumbai technical institute anchoring Technovanza, Pratibimb, and national robotics leagues.',
    domain: 'vjti.ac.in',
    allowedEmailDomains: [
      'vjti.ac.in',
      'ce.vjti.ac.in',
      'el.vjti.ac.in',
      'it.vjti.ac.in',
      'me.vjti.ac.in',
    ],
  },
  {
    id: 'nmims-vileparle',
    name: "SVKM's NMIMS Mukesh Patel School of Technology",
    shortName: 'NMIMS Mumbai',
    city: 'Mumbai',
    area: 'Vile Parle, Mumbai',
    category: 'Business, Tech & Innovation Campus',
    streams: [
      'Management & Business',
      'Engineering & Tech',
      'Multidisciplinary',
      'Science & Commerce',
      'Medical & Pharmacy',
      'Law & Design',
    ],
    students: '20,000+ Students',
    description:
      'Flagship Mumbai campus uniting engineering, management, design studios, and E-Cell venture summits.',
    domain: 'nmims.edu',
    allowedEmailDomains: ['nmims.edu', 'nmims.edu.in', 'nmims.in'],
  },
  {
    id: 'djsce-vileparle',
    name: 'Dwarkadas J. Sanghvi College of Engineering (DJSCE)',
    shortName: 'DJSCE',
    city: 'Mumbai',
    area: 'Vile Parle, Mumbai',
    category: 'Engineering & Formula Student Hub',
    streams: ['Engineering & Tech'],
    students: '6,500+ Students',
    description:
      'Renowned Mumbai engineering institute behind Trinity fest, DJS Racing, DJS Skylark, and ACM student chapters.',
    domain: 'djsce.ac.in',
    allowedEmailDomains: ['djsce.ac.in', 'svkm.ac.in'],
  },
  {
    id: 'spit-andheri',
    name: 'Sardar Patel Institute of Technology (SPIT)',
    shortName: 'SPIT',
    city: 'Mumbai',
    area: 'Andheri, Mumbai',
    category: 'Autonomous Engineering Institute',
    streams: ['Engineering & Tech'],
    students: '4,500+ Students',
    description:
      'Autonomous Mumbai tech campus hosting Oculus, Space & Robotics clubs, and national coding hackathons.',
    domain: 'spit.ac.in',
    allowedEmailDomains: ['spit.ac.in'],
  },
  {
    id: 'kjsce-vidyavihar',
    name: 'K. J. Somaiya College of Engineering (KJSCE)',
    shortName: 'KJSCE',
    city: 'Mumbai',
    area: 'Vidyavihar, Mumbai',
    category: 'Multidisciplinary University Campus',
    streams: [
      'Multidisciplinary',
      'Engineering & Tech',
      'Science & Commerce',
      'Management & Business',
      'Arts, Culture & Media',
    ],
    students: '22,000+ Students',
    description:
      'Sprawling Vidyavihar campus organizing Symphony, Abhiyantriki, Maker Mela, and national sports meets.',
    domain: 'somaiya.edu',
    allowedEmailDomains: ['somaiya.edu'],
  },
  {
    id: 'tsec-bandra',
    name: 'Thadomal Shahani Engineering College (TSEC)',
    shortName: 'TSEC',
    city: 'Mumbai',
    area: 'Bandra, Mumbai',
    category: 'Tech & Cultural Youth Campus',
    streams: ['Engineering & Tech', 'Arts, Culture & Media'],
    students: '4,200+ Students',
    description:
      'Bandra engineering hub celebrated for Trifles cultural fest, TSEC Hacks, and CodeCell developer initiatives.',
    domain: 'tsec.edu',
    allowedEmailDomains: ['tsec.edu'],
  },
  {
    id: 'xaviers-mumbai',
    name: "St. Xavier's College",
    shortName: "St. Xavier's",
    city: 'Mumbai',
    area: 'Fort, Mumbai',
    category: 'Arts, Media & Cultural Flagship',
    streams: [
      'Arts, Culture & Media',
      'Science & Commerce',
      'Management & Business',
    ],
    students: '30,000+ Fest Footfall',
    description:
      'Iconic South Mumbai college hosting Malhar festival, media collectives, finance forums, and creator clubs.',
    domain: 'xaviers.edu',
    allowedEmailDomains: ['xaviers.edu', 'xaviers.edu.in'],
  },

  // Pune (8)
  {
    id: 'coep-pune',
    name: 'COEP Technological University',
    shortName: 'COEP Tech',
    city: 'Pune',
    area: 'Shivajinagar, Pune',
    category: 'Premier Engineering University',
    streams: ['Engineering & Tech'],
    students: '35,000+ Fest Footfall',
    description:
      'Heritage Pune engineering university hosting MindSpark, Regatta, Zest sports meet, and robotics clubs.',
    domain: 'coeptech.ac.in',
    allowedEmailDomains: ['coeptech.ac.in', 'coep.ac.in', 'coep.org.in'],
  },
  {
    id: 'pict-pune',
    name: 'Pune Institute of Computer Technology (PICT)',
    shortName: 'PICT Pune',
    city: 'Pune',
    area: 'Dhankawadi, Pune',
    category: 'Computer Science & Coding Hub',
    streams: ['Engineering & Tech'],
    students: '4,500+ Students',
    description:
      'Premier Pune software engineering campus famous for Impetus & Concepts (InC), Pulzion, and PICT IEEE.',
    domain: 'pict.edu',
    allowedEmailDomains: ['pict.edu', 'ms.pict.edu'],
  },
  {
    id: 'vit-pune',
    name: 'Vishwakarma Institute of Technology (VIT)',
    shortName: 'VIT Pune',
    city: 'Pune',
    area: 'Bibwewadi, Pune',
    category: 'Autonomous Engineering & Entrepreneurship Campus',
    streams: ['Engineering & Tech', 'Management & Business'],
    students: '6,500+ Students',
    description:
      'Autonomous Pune institute driving Vishwakarandak, Melange, E-Cell summits, and robotics build clubs.',
    domain: 'vit.edu',
    allowedEmailDomains: ['vit.edu'],
  },
  {
    id: 'mit-wpu',
    name: 'MIT World Peace University (MIT-WPU)',
    shortName: 'MIT-WPU',
    city: 'Pune',
    area: 'Kothrud, Pune',
    category: 'Multidisciplinary University Hub',
    streams: [
      'Multidisciplinary',
      'Engineering & Tech',
      'Management & Business',
      'Medical & Pharmacy',
      'Law & Design',
      'Arts, Culture & Media',
      'Science & Commerce',
    ],
    students: '25,000+ Students',
    description:
      'Major Pune private university hosting Aarohan, Summit national sports fest, and Robocon championship teams.',
    domain: 'mitwpu.edu.in',
    allowedEmailDomains: ['mitwpu.edu.in'],
  },
  {
    id: 'sit-pune',
    name: 'Symbiosis Institute of Technology (SIT)',
    shortName: 'SIT Pune',
    city: 'Pune',
    area: 'Lavale, Pune',
    category: 'Design, Tech & Global Campus',
    streams: [
      'Engineering & Tech',
      'Law & Design',
      'Multidisciplinary',
      'Management & Business',
    ],
    students: '8,000+ Students',
    description:
      'Hilltop Symbiosis campus running Techfest, Prota, AI/ML research groups, and student creator clubs.',
    domain: 'sitpune.edu.in',
    allowedEmailDomains: ['sitpune.edu.in', 'siu.edu.in'],
  },
  {
    id: 'pccoe-pune',
    name: 'Pimpri Chinchwad College of Engineering (PCCOE)',
    shortName: 'PCCOE Pune',
    city: 'Pune',
    area: 'Nigdi, Pune',
    category: 'Engineering, Motorsports & Tech Campus',
    streams: ['Engineering & Tech'],
    students: '7,000+ Students',
    description:
      'PCMC engineering hub renowned for Anantam, Technovate, Baja SAE teams, and active developer clubs.',
    domain: 'pccoepune.com',
    allowedEmailDomains: ['pccoepune.com', 'pccoepune.org'],
  },
  {
    id: 'cummins-pune',
    name: "MKSSS's Cummins College of Engineering for Women",
    shortName: 'Cummins Pune',
    city: 'Pune',
    area: 'Karvenagar, Pune',
    category: 'Women in Engineering Campus',
    streams: ['Engineering & Tech'],
    students: '4,000+ Students',
    description:
      'Leading women engineering institute hosting Innovation tech fest, Gandhaar, and developer community chapters.',
    domain: 'cumminscollege.org',
    allowedEmailDomains: ['cumminscollege.in', 'cumminscollege.org'],
  },
  {
    id: 'fergusson-pune',
    name: 'Fergusson College',
    shortName: 'Fergusson',
    city: 'Pune',
    area: 'Deccan Gymkhana, Pune',
    category: 'Arts, Science & Youth Culture Campus',
    streams: ['Arts, Culture & Media', 'Science & Commerce'],
    students: '15,000+ Fest Footfall',
    description:
      'Historic Pune campus running Spandan cultural fest, media & film societies, and high-visibility youth events.',
    domain: 'fergusson.edu',
    allowedEmailDomains: ['fergusson.edu'],
  },
]

export const COLLEGES: CollegeItem[] = RAW_COLLEGES.map((seed, index) => {
  const paletteKey = PALETTE_ROTATION[index % PALETTE_ROTATION.length]
  const palette = COLLEGE_PALETTES[paletteKey]
  return {
    ...seed,
    location: seed.area,
    code: `# ${String(index + 1).padStart(2, '0')}`,
    logoUrl: `https://logo.clearbit.com/${seed.domain}`,
    paletteKey,
    gradientStyle: palette.gradientStyle,
    accentColor: palette.accentColor,
    textTone: palette.textTone,
  }
})
