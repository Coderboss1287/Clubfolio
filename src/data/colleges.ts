export const COLLEGE_CITIES = ['Mumbai', 'Navi Mumbai'] as const

export type CollegeCity = (typeof COLLEGE_CITIES)[number]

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

export const COLLEGE_FORM_STREAMS = COLLEGE_STREAMS.filter(
  (stream): stream is CollegeStreamTag => stream !== 'All Streams',
)

export type CollegePaletteKey =
  | 'crimson'
  | 'slate'
  | 'emerald'
  | 'amber'
  | 'cobalt'
  | 'maroonPurple'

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

export function normalizeCityName(raw?: string | null): CollegeCity | '' {
  const clean = (raw ?? '').trim().toLowerCase()
  if (clean === 'mumbai') return 'Mumbai'
  if (clean === 'navi mumbai' || clean === 'navimumbai') return 'Navi Mumbai'
  return ''
}
