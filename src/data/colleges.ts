export type CollegeCity = 'Navi Mumbai' | 'Mumbai' | 'Pune'

export type CollegePaletteKey =
  | 'crimson'
  | 'slate'
  | 'emerald'
  | 'amber'
  | 'cobalt'
  | 'maroonPurple'

export interface CollegeItem {
  id: string
  code: string
  name: string
  shortName: string
  city: CollegeCity
  location: string
  category: string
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

export const COLLEGE_CITIES: readonly CollegeCity[] = [
  'Navi Mumbai',
  'Mumbai',
  'Pune',
]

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
      'linear-gradient(180deg, #FF4B4B 0%, #FF4B4B 22%, #DC1E1E 22%, #DC1E1E 50%, #B81414 50%, #B81414 76%, #800909 76%, #800909 100%)',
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
      'linear-gradient(180deg, #7AC74F 0%, #7AC74F 22%, #48A842 22%, #48A842 50%, #2D8A3E 50%, #2D8A3E 76%, #1D682B 76%, #1D682B 100%)',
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
  location: string
  category: string
  students: string
  description: string
  domain: string
  allowedEmailDomains: string[]
}

const RAW_COLLEGES: readonly RawCollegeSeed[] = [
  // Navi Mumbai (8)
  {
    id: 'sies-gst',
    name: 'SIES Graduate School of Technology (SIES GST)',
    shortName: 'SIES GST',
    city: 'Navi Mumbai',
    location: 'Nerul, Navi Mumbai',
    category: 'Engineering & Tech Campus',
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
    id: 'dy-patil',
    name: 'DY Patil University (RAIT / DYP)',
    shortName: 'RAIT / DYP',
    city: 'Navi Mumbai',
    location: 'Nerul, Navi Mumbai',
    category: 'Multidisciplinary & Cultural Hub',
    students: '18,000+ Footfall',
    description:
      'University hub hosting high-footfall cultural festivals, stadium sports leagues, and lifestyle activations.',
    domain: 'dypatil.edu',
    allowedEmailDomains: ['dypatil.edu', 'rait.ac.in', 'students.dypatil.edu'],
  },
  {
    id: 'pillai-college',
    name: 'Pillai College of Engineering (PCE)',
    shortName: 'Pillai (PCE)',
    city: 'Navi Mumbai',
    location: 'New Panvel, Navi Mumbai',
    category: 'Engineering & Arts Campus',
    students: '12,000+ Students',
    description:
      'Home to Alegria festival, student entrepreneurship cells, and active media and developer societies.',
    domain: 'pce.ac.in',
    allowedEmailDomains: ['pce.ac.in', 'student.mes.ac.in', 'mes.ac.in'],
  },
  {
    id: 'bharati-vidyapeeth',
    name: 'Bharati Vidyapeeth College of Engineering (BVCOE)',
    shortName: 'BVCOE',
    city: 'Navi Mumbai',
    location: 'Kharghar, Navi Mumbai',
    category: 'Engineering & Management Institute',
    students: '7,500+ Students',
    description:
      'Focused engineering and management campus running technical symposiums, E-Summits, and case sprints.',
    domain: 'bvcoenm.edu.in',
    allowedEmailDomains: ['bvcoenm.edu.in', 'bharatividyapeeth.edu'],
  },
  {
    id: 'fcrit-vashi',
    name: 'Fr. C. Rodrigues Institute of Technology (FCRIT)',
    shortName: 'FCRIT Vashi',
    city: 'Navi Mumbai',
    location: 'Vashi, Navi Mumbai',
    category: 'Engineering & Robotics Campus',
    students: '4,200+ Students',
    description:
      'Technical campus hosting EtaMax festival, national robotics competitions, and coding workshops.',
    domain: 'fcrit.ac.in',
    allowedEmailDomains: ['fcrit.ac.in'],
  },
  {
    id: 'terna-nerul',
    name: 'Terna Engineering College',
    shortName: 'Terna',
    city: 'Navi Mumbai',
    location: 'Nerul, Navi Mumbai',
    category: 'Engineering & Innovation Campus',
    students: '6,000+ Students',
    description:
      'Active engineering community organizing Revive cultural nights, hackathons, and campus gaming events.',
    domain: 'ternaengg.ac.in',
    allowedEmailDomains: ['ternaengg.ac.in', 'terna.org'],
  },
  {
    id: 'mgm-kamothe',
    name: "MGM's College of Engineering & Technology",
    shortName: 'MGM CET',
    city: 'Navi Mumbai',
    location: 'Kamothe, Navi Mumbai',
    category: 'Engineering & Technical Campus',
    students: '5,000+ Students',
    description:
      'Engineering and applied science campus driving student startup summits, hardware builds, and sports meets.',
    domain: 'mgmcet.ac.in',
    allowedEmailDomains: ['mgmcet.ac.in', 'mgmu.ac.in'],
  },
  {
    id: 'dmce-airoli',
    name: 'Datta Meghe College of Engineering (DMCE)',
    shortName: 'DMCE Airoli',
    city: 'Navi Mumbai',
    location: 'Airoli, Navi Mumbai',
    category: 'Engineering & Cultural Campus',
    students: '5,500+ Students',
    description:
      'Airoli engineering hub hosting Technitude, GDSC workshops, and annual inter-college cultural programs.',
    domain: 'dmce.ac.in',
    allowedEmailDomains: ['dmce.ac.in'],
  },

  // Mumbai (8)
  {
    id: 'iit-bombay',
    name: 'IIT Bombay',
    shortName: 'IIT Bombay',
    city: 'Mumbai',
    location: 'Powai, Mumbai',
    category: 'Premier Institute of Technology',
    students: '150,000+ Fest Footfall',
    description:
      'Host of Mood Indigo, Techfest, and E-Summit with nationwide student participation and brand showcases.',
    domain: 'iitb.ac.in',
    allowedEmailDomains: ['iitb.ac.in'],
  },
  {
    id: 'vjti-mumbai',
    name: 'Veermata Jijabai Technological Institute (VJTI)',
    shortName: 'VJTI Mumbai',
    city: 'Mumbai',
    location: 'Matunga, Mumbai',
    category: 'Premier Technical & Robotics Institute',
    students: '20,000+ Fest Footfall',
    description:
      'Historic engineering institute behind Technovanza & Pratibimb, drawing student builders and robotics teams.',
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
    id: 'nmims-mumbai',
    name: "SVKM's NMIMS",
    shortName: 'NMIMS',
    city: 'Mumbai',
    location: 'Vile Parle, Mumbai',
    category: 'Business, Tech & Design University',
    students: '15,000+ Students',
    description:
      'Metro business, engineering, and design campus running case competitions, startup expos, and brand fests.',
    domain: 'nmims.edu',
    allowedEmailDomains: ['nmims.edu', 'nmims.edu.in', 'nmims.in'],
  },
  {
    id: 'djsce-mumbai',
    name: 'Dwarkadas J. Sanghvi College of Engineering (DJSCE)',
    shortName: 'DJ Sanghvi',
    city: 'Mumbai',
    location: 'Vile Parle, Mumbai',
    category: 'Engineering & Coding Hub',
    students: '6,500+ Students',
    description:
      'Autonomous engineering institute celebrated for Trinity fest, formula student racing, and 24-hour hackathons.',
    domain: 'djsce.ac.in',
    allowedEmailDomains: ['djsce.ac.in', 'svkm.ac.in'],
  },
  {
    id: 'spit-mumbai',
    name: 'Sardar Patel Institute of Technology (SPIT)',
    shortName: 'SPIT Mumbai',
    city: 'Mumbai',
    location: 'Andheri, Mumbai',
    category: 'Autonomous Engineering Institute',
    students: '5,000+ Students',
    description:
      'Tech-driven campus running Oculus fest, competitive programming leagues, and entrepreneurship incubation events.',
    domain: 'spit.ac.in',
    allowedEmailDomains: ['spit.ac.in'],
  },
  {
    id: 'kjsce-mumbai',
    name: 'KJ Somaiya College of Engineering (KJSCE)',
    shortName: 'KJ Somaiya',
    city: 'Mumbai',
    location: 'Vidyavihar, Mumbai',
    category: 'Engineering & Athletics Campus',
    students: '14,000+ Campus Footfall',
    description:
      'Expansive Vidyavihar campus hosting Symphony, Abhiyantriki, and inter-university sports tournaments.',
    domain: 'somaiya.edu',
    allowedEmailDomains: ['somaiya.edu'],
  },
  {
    id: 'tsec-mumbai',
    name: 'Thadomal Shahani Engineering College (TSEC)',
    shortName: 'TSEC Bandra',
    city: 'Mumbai',
    location: 'Bandra, Mumbai',
    category: 'Engineering & Student Media Hub',
    students: '4,800+ Students',
    description:
      'Bandra engineering campus recognized for TSEC Hacks, Trifles cultural nights, and student developer clubs.',
    domain: 'tsec.edu',
    allowedEmailDomains: ['tsec.edu'],
  },
  {
    id: 'st-xaviers-mumbai',
    name: "St. Xavier's College",
    shortName: "St. Xavier's",
    city: 'Mumbai',
    location: 'Fort, Mumbai',
    category: 'Arts, Science & Commerce Campus',
    students: '25,000+ Fest Footfall',
    description:
      'Iconic South Mumbai college hosting Malhar festival, media workshops, and youth brand activations.',
    domain: 'xaviers.edu',
    allowedEmailDomains: ['xaviers.edu', 'xaviers.edu.in'],
  },

  // Pune (8)
  {
    id: 'coep-pune',
    name: 'COEP Technological University',
    shortName: 'COEP Tech',
    city: 'Pune',
    location: 'Shivajinagar, Pune',
    category: 'Premier Technological University',
    students: '30,000+ Fest Footfall',
    description:
      'Flagship Pune engineering university home to MindSpark, Regatta boat club, and student startup guilds.',
    domain: 'coeptech.ac.in',
    allowedEmailDomains: ['coeptech.ac.in', 'coep.ac.in', 'coep.org.in'],
  },
  {
    id: 'pict-pune',
    name: 'Pune Institute of Computer Technology (PICT)',
    shortName: 'PICT Pune',
    city: 'Pune',
    location: 'Dhankawadi, Pune',
    category: 'Computing & Software Campus',
    students: '4,500+ Students',
    description:
      'Premier software engineering institute powering Impetus & Concepts (InC), ACM chapters, and coding hackathons.',
    domain: 'pict.edu',
    allowedEmailDomains: ['pict.edu', 'ms.pict.edu'],
  },
  {
    id: 'vit-pune',
    name: 'Vishwakarma Institute of Technology (VIT Pune)',
    shortName: 'VIT Pune',
    city: 'Pune',
    location: 'Bibwewadi, Pune',
    category: 'Engineering & Robotics Hub',
    students: '9,000+ Students',
    description:
      'Known for Vishwakarandak, Melange cultural fest, and high-participation robotics and software societies.',
    domain: 'vit.edu',
    allowedEmailDomains: ['vit.edu'],
  },
  {
    id: 'mit-wpu-pune',
    name: 'MIT World Peace University (MIT-WPU)',
    shortName: 'MIT-WPU',
    city: 'Pune',
    location: 'Kothrud, Pune',
    category: 'Multidisciplinary Research University',
    students: '22,000+ Students',
    description:
      'Large multidisciplinary Pune campus hosting Aarohan fest, summit sports leagues, and product design showcases.',
    domain: 'mitwpu.edu.in',
    allowedEmailDomains: ['mitwpu.edu.in'],
  },
  {
    id: 'sit-pune',
    name: 'Symbiosis Institute of Technology (SIT)',
    shortName: 'SIT Pune',
    city: 'Pune',
    location: 'Lavale, Pune',
    category: 'Engineering & Hilltop Campus',
    students: '8,500+ Students',
    description:
      'Hilltop engineering campus running TechFest, Reverb cultural festival, and national motorsport student teams.',
    domain: 'sitpune.edu.in',
    allowedEmailDomains: ['sitpune.edu.in', 'siu.edu.in'],
  },
  {
    id: 'pccoe-pune',
    name: 'Pimpri Chinchwad College of Engineering (PCCOE)',
    shortName: 'PCCOE',
    city: 'Pune',
    location: 'Nigdi, Pune',
    category: 'Engineering & Innovation Campus',
    students: '7,000+ Students',
    description:
      'PCMC engineering hub organizing Techlligent, automotive design challenges, and campus startup fairs.',
    domain: 'pccoepune.com',
    allowedEmailDomains: ['pccoepune.com', 'pccoepune.org'],
  },
  {
    id: 'cummins-pune',
    name: 'Cummins College of Engineering for Women',
    shortName: 'Cummins',
    city: 'Pune',
    location: 'Karvenagar, Pune',
    category: 'Women in Engineering Campus',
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
    location: 'FC Road, Pune',
    category: 'Arts, Science & Youth Culture Campus',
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
    code: `# ${String(index + 1).padStart(2, '0')}`,
    logoUrl: `https://logo.clearbit.com/${seed.domain}`,
    paletteKey,
    gradientStyle: palette.gradientStyle,
    accentColor: palette.accentColor,
    textTone: palette.textTone,
  }
})
