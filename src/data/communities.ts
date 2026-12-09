export interface ExampleCommunityType {
  id: string
  index: string
  name: string
  focus: string
  typicalEvents: string
}

export const CAMPUS_NETWORK_NOTE =
  'These are examples of the kinds of communities we aim to work with. They are not confirmed Clubfolio members.'

export const EXAMPLE_COMMUNITY_TYPES: ExampleCommunityType[] = [
  {
    id: 'ieee-branches',
    index: '01',
    name: 'IEEE Student Branches',
    focus: 'Engineering, hardware prototyping, and applied electronics societies.',
    typicalEvents: 'Technical paper symposia, hardware hackathons, and robotics workshops.',
  },
  {
    id: 'gdg-campus',
    index: '02',
    name: 'Google Developer Groups on Campus',
    focus: 'Student developer chapters focused on software, cloud, and product engineering.',
    typicalEvents: 'Coding study jams, app-building sprints, and developer speaker sessions.',
  },
  {
    id: 'e-cells',
    index: '03',
    name: 'Entrepreneurship Cells',
    focus: 'Campus organisations nurturing student startups and business case teams.',
    typicalEvents: 'E-Summits, startup expos, pitch competitions, and founder fireside chats.',
  },
  {
    id: 'cultural-committees',
    index: '04',
    name: 'Cultural Committees',
    focus: 'Student boards directing music, theatre, design, and annual college festivals.',
    typicalEvents: 'Multi-day college fests, showcase nights, and campus-wide experiential fairs.',
  },
  {
    id: 'technical-clubs',
    index: '05',
    name: 'Technical Clubs',
    focus: 'Specialised student groups across AI, cybersecurity, aerospace, and design.',
    typicalEvents: '24-hour hackathons, designathons, CTF contests, and lab workshops.',
  },
]
