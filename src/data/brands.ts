import type { BrandCategory } from './categories'

export interface BrandProspect {
  id: string
  name: string
  founder?: string
  monogram: string
  category: BrandCategory
  shortDescription: string
  potentialIdea: string
  collaborationIdeas: [string, string, string]
  bestSuitedEvents: string[]
}

/**
 * Editable directory entries for Clubfolio's Brand Discovery Directory.
 * Note: All entries below are illustrative prospects only. They are NOT
 * confirmed partners, sponsors, or endorsements of Clubfolio.
 */
export const BRAND_PROSPECTS: BrandProspect[] = [
  {
    id: 'boat',
    name: 'boAt',
    monogram: 'bA',
    category: 'Technology',
    shortDescription: 'Consumer audio and wearables brand.',
    potentialIdea: 'Listening zone or audio gear demo counter at a technical or cultural fest.',
    collaborationIdeas: [
      'Audio experience stall where students can test headphones and speakers between event sessions.',
      'Merchandise or accessory prizes for hackathon tracks, gaming tournaments, or design sprints.',
      'Backstage or volunteer gear support during multi-day campus festivals.',
    ],
    bestSuitedEvents: ['Technical festivals', 'Cultural festivals', 'Gaming & esports meets'],
  },
  {
    id: 'portronics',
    name: 'Portronics',
    monogram: 'Po',
    category: 'Technology',
    shortDescription: 'Portable consumer electronics, chargers, and desk accessories brand.',
    potentialIdea: 'Power-bank charging lounge or desk hardware prizes at a 24-hour hackathon.',
    collaborationIdeas: [
      'Charging station setup inside hackathon halls or auditorium foyers.',
      'Hardware accessories included in winning team kits for engineering competitions.',
      'Compact product showcase table at robotics and hardware expos.',
    ],
    bestSuitedEvents: ['Hackathons', 'Robotics expos', 'Technical symposia'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    monogram: 'Rz',
    category: 'Technology',
    shortDescription: 'Business payments and financial software company.',
    potentialIdea: 'Fintech product workshop or developer track at an entrepreneurship summit.',
    collaborationIdeas: [
      'Technical workshop on payments architecture and API integration for computer science students.',
      'Fintech problem statement track inside an annual college hackathon.',
      'Founder Q&A session hosted by a campus entrepreneurship cell.',
    ],
    bestSuitedEvents: ['Hackathons', 'Entrepreneurship summits', 'Developer meetups'],
  },
  {
    id: 'sleepy-owl',
    name: 'Sleepy Owl',
    monogram: 'SO',
    category: 'Food & Beverage',
    shortDescription: 'Cold brew and packaged coffee brand.',
    potentialIdea: 'Late-night cold brew bar during an overnight coding sprint or case marathon.',
    collaborationIdeas: [
      'Cold brew sampling counter during overnight hackathons and project showcases.',
      'Ready-to-drink coffee packs distributed in speaker and participant welcome kits.',
      'Pop-up tasting cart on the main quadrangle during festival afternoons.',
    ],
    bestSuitedEvents: ['Hackathons', 'Case competitions', 'Cultural festivals'],
  },
  {
    id: 'chaayos',
    name: 'Chaayos',
    monogram: 'Ch',
    category: 'Food & Beverage',
    shortDescription: 'Tea cafe chain and packaged chai brand.',
    potentialIdea: 'Chai and snack kiosk outside seminar halls during debate or literature fests.',
    collaborationIdeas: [
      'Fresh tea tasting booth positioned near debate halls and cultural stages.',
      'Packaged tea sachets inside welcome bags for visiting inter-college contingents.',
      'Refreshment partner setup for evening acoustic sessions and open mics.',
    ],
    bestSuitedEvents: ['Literary festivals', 'Cultural festivals', 'Debate tournaments'],
  },
  {
    id: 'wow-momo',
    name: 'Wow! Momo',
    monogram: 'WM',
    category: 'Food & Beverage',
    shortDescription: 'Quick-service snack and momo restaurant chain.',
    potentialIdea: 'Campus food court stall during a high-footfall annual festival.',
    collaborationIdeas: [
      'Dedicated food stall inside the festival bazaar or student activity lawn.',
      'Meal voucher integration with student pass bundles for three-day fests.',
      'Refreshment counter for inter-college sports tournament spectators.',
    ],
    bestSuitedEvents: ['Cultural festivals', 'Sports meets', 'Orientation fairs'],
  },
  {
    id: 'the-souled-store',
    name: 'The Souled Store',
    monogram: 'SS',
    category: 'Lifestyle',
    shortDescription: 'Pop-culture apparel and everyday merchandise brand.',
    potentialIdea: 'Pop-up apparel kiosk or festival volunteer tee collaboration.',
    collaborationIdeas: [
      'Pop-up retail booth at a college cultural fest with campus-friendly merchandise.',
      'Co-designed event apparel or tote bag series for fest organisers and attendees.',
      'Style or illustration contest hosted alongside fine arts and design clubs.',
    ],
    bestSuitedEvents: ['Cultural festivals', 'Design clubs', 'Freshers week'],
  },
  {
    id: 'wakefit',
    name: 'Wakefit',
    monogram: 'Wf',
    category: 'Lifestyle',
    shortDescription: 'Sleep and home ergonomics brand.',
    potentialIdea: 'Hostel ergonomics showcase or rest lounge at a multi-day summit.',
    collaborationIdeas: [
      'Comfortable break-out lounge inside a 36-hour hackathon or entrepreneurship conclave.',
      'Hostel setup demo stall during new-student onboarding and campus move-in week.',
      'Campus wellness survey and sleep-habit workshop with student welfare committees.',
    ],
    bestSuitedEvents: ['Orientation week', 'Hackathons', 'Student wellness drives'],
  },
  {
    id: 'bombay-shaving-company',
    name: 'Bombay Shaving Company',
    monogram: 'BS',
    category: 'Lifestyle',
    shortDescription: 'Personal care and everyday grooming brand.',
    potentialIdea: 'Sample kits for fest welcome bags or an interactive campus booth.',
    collaborationIdeas: [
      'Travel-size grooming sample distribution at cultural fests and hostel fairs.',
      'Product experience counter near main festival lawns with interactive demos.',
      'Guest talk on consumer D2C brand building for marketing and commerce clubs.',
    ],
    bestSuitedEvents: ['Cultural festivals', 'Management conclaves', 'Hostel fests'],
  },
  {
    id: 'unstop',
    name: 'Unstop',
    monogram: 'Un',
    category: 'Education',
    shortDescription: 'Platform for student competitions, hackathons, and campus hiring challenges.',
    potentialIdea: 'Registration and competition hosting support for inter-college case fests.',
    collaborationIdeas: [
      'Structured competition hosting for multi-round national case study or coding events.',
      'Placement prep workshop led with college training and placement cells.',
      'Cross-campus discovery listing for flagship technical and business fests.',
    ],
    bestSuitedEvents: ['Business & case fests', 'Hackathons', 'Entrepreneurship summits'],
  },
  {
    id: 'physics-wallah',
    name: 'Physics Wallah',
    monogram: 'PW',
    category: 'Education',
    shortDescription: 'Test preparation and STEM education company.',
    potentialIdea: 'Academic seminar or engineering career track at a technical symposium.',
    collaborationIdeas: [
      'Faculty or mentor seminar on competitive exam and technical career pathways.',
      'Quiz competition sponsorship at an inter-college science or engineering fest.',
      'Study resource booth during first-year induction programmes.',
    ],
    bestSuitedEvents: ['Technical symposia', 'Science quizzes', 'First-year inductions'],
  },
  {
    id: 'notion-press',
    name: 'Notion Press',
    monogram: 'NP',
    category: 'Education',
    shortDescription: 'Independent book publishing and author services platform.',
    potentialIdea: 'Publishing workshop or student anthology showcase at a literary festival.',
    collaborationIdeas: [
      'Workshop on manuscript publishing and self-publishing workflows for student writers.',
      'Print anthology support for winning entries from a college creative writing fest.',
      'Book showcase corner hosted with campus literary and journalism societies.',
    ],
    bestSuitedEvents: ['Literary festivals', 'Editorial club meets', 'Journalism summits'],
  },
  {
    id: 'superyou',
    name: 'SuperYou',
    monogram: 'SY',
    category: 'Fitness',
    shortDescription: 'Protein wafer and functional snacking brand.',
    potentialIdea: 'On-ground snack sampling beside courts and tracks during sports meets.',
    collaborationIdeas: [
      'Post-match protein snack sampling near basketball, football, and athletics venues.',
      'Nutrition snack packs in participant kits for morning campus runs.',
      'Small product tasting stand inside student gymkhana activity centres.',
    ],
    bestSuitedEvents: ['Sports festivals', 'Campus marathons', 'Fitness challenges'],
  },
  {
    id: 'cult-fit',
    name: 'Cult.fit',
    monogram: 'Cf',
    category: 'Fitness',
    shortDescription: 'Fitness centres, sportswear, and wellness platform.',
    potentialIdea: 'Guided morning fitness challenge or recovery zone at a sports fest.',
    collaborationIdeas: [
      'Group workout warm-up session before a college marathon or sports tournament.',
      'Endurance challenge booth on the sports complex grounds.',
      'Fitness apparel and pass prizes for athletics and indoor sports podium finishers.',
    ],
    bestSuitedEvents: ['Sports festivals', 'Athletics meets', 'Wellness weeks'],
  },
  {
    id: 'the-whole-truth',
    name: 'The Whole Truth',
    monogram: 'WT',
    category: 'Fitness',
    shortDescription: 'Clean-label protein bars and packaged food brand.',
    potentialIdea: 'Clean-snacking tasting stall at endurance sports or outdoor adventure meets.',
    collaborationIdeas: [
      'Sampling station for athletes and volunteers at multi-day sports tournaments.',
      'Candid label-reading and nutrition session with college wellness clubs.',
      'Fuel packs included in cycling, trekking, or marathon registration kits.',
    ],
    bestSuitedEvents: ['Sports festivals', 'Outdoor & trekking clubs', 'Campus runs'],
  },
]
