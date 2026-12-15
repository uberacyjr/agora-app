import type { Cause, CauseState, HelpedId, HelpKind, Institution } from '../types'

// Names are invented, so the app never implies a partnership that does not exist.
type InstitutionRow = [id: string, name: string, helps: HelpedId, cityId: string, does: string, story: string]

// prettier-ignore
const INSTITUTION_ROWS: InstitutionRow[] = [
  ['farolim', 'Farolim Homework Club', 'children', 'lisbon',
    'After-school homework help and a warm snack for children from low-income families',
    'Started by two retired teachers in a borrowed parish hall, the club now opens five afternoons a week for 60 children, and most of them pass the year they were about to repeat.'],
  ['silverbirch', 'Silverbirch Afternoons', 'older-people', 'stockholm',
    'Visits, walks and company for older people who live alone',
    'A volunteer noticed her neighbour had not spoken to anyone for a week. Ten years later, 200 people over 80 have someone who knocks on their door every week.'],
  ['open-ramp', 'Open Ramp Workshop', 'disabilities', 'nairobi',
    'Repairs wheelchairs and builds ramps so people with disabilities can get to school and work',
    'Founded by a mechanic who uses a wheelchair himself, the workshop fixes chairs for free and trains young people with disabilities as repairers.'],
  ['kymata', 'Kymata Welcome House', 'refugees', 'athens',
    'Language classes, legal guidance and a place to belong for refugees and migrants',
    'What began as a tea stand at the port is now a house where 400 newcomers a year learn Greek and English, find a lawyer and make their first friends.'],
  ['night-kettle', 'Night Kettle', 'homeless', 'toronto',
    'Night rounds with hot soup, blankets and a friendly word for people sleeping outside',
    'Every night of the year, two vans leave at nine with soup, socks and volunteers who know every regular by name, and who help them find a bed when one is free.'],
  ['olla-vecina', 'Olla Vecina', 'hungry', 'bogota',
    'A community kitchen that cooks for families who cannot afford enough food',
    'Five mothers pooled their rice to feed their street during a hard year. Today the kitchen serves 150 lunches every Saturday, cooked by the neighbours themselves.'],
  ['bamboo-ladder', 'Bamboo Ladder Learning', 'children', 'manila',
    'A free reading room and tutoring for children who live in informal settlements',
    'A single shelf of donated books became a reading room open every day, where 120 children come to read, do homework and borrow books to take home.'],
  ['saffron-pantry', 'Saffron Pantry', 'hungry', 'mumbai',
    'Monthly food parcels for families whose day work stops in the monsoon',
    'When the rains stop building work, families lose their income overnight. The pantry keeps 300 of them fed until work starts again.'],
]

type Contact = Required<Pick<Institution, 'address' | 'state' | 'phone' | 'email'>>

// Sample contacts, all fictional so nobody reaches a real stranger: invented streets, emails on the reserved
// example.org domain, and phones that cannot ring anyone. Canada uses the fictional 555-01xx range; elsewhere the
// country code is followed by a subscriber number of zeros ending in 1xx, which no numbering plan assigns.
const CONTACTS: Record<string, Contact> = {
  'farolim': { address: 'Rua do Farol Pequeno 12', state: 'Lisbon District', phone: '+351 000 000 101', email: 'hello@farolim.example.org' },
  'silverbirch': { address: 'Björkallén 7', state: 'Stockholm County', phone: '+46 000 000 102', email: 'hello@silverbirch.example.org' },
  'open-ramp': { address: '14 Fundi Lane', state: 'Nairobi County', phone: '+254 000 000 103', email: 'hello@open-ramp.example.org' },
  'kymata': { address: 'Odos Kymaton 23', state: 'Attica', phone: '+30 000 000 104', email: 'hello@kymata.example.org' },
  'night-kettle': { address: '88 Lantern Row', state: 'Ontario', phone: '+1 416-555-0105', email: 'hello@night-kettle.example.org' },
  'olla-vecina': { address: 'Calle de la Olla 45', state: 'Bogotá, Capital District', phone: '+57 000 000 106', email: 'hello@olla-vecina.example.org' },
  'bamboo-ladder': { address: '9 Kawayan Street', state: 'Metro Manila', phone: '+63 000 000 107', email: 'hello@bamboo-ladder.example.org' },
  'saffron-pantry': { address: '31 Kesar Galli', state: 'Maharashtra', phone: '+91 000 000 108', email: 'hello@saffron-pantry.example.org' },
}

export const INSTITUTIONS: Institution[] = INSTITUTION_ROWS.map(([id, name, helps, cityId, does, story]) => ({
  id, name, helps, cityId, does, story, ...CONTACTS[id],
}))

type CauseRow = [
  institutionId: string, title: string, description: string, cityId: string | null, daysFromToday: number,
  kind: HelpKind, needed: number, proposedBy: number, supporters: number, state: CauseState, achieved?: string,
]

// prettier-ignore
const CAUSE_ROWS: CauseRow[] = [
  // Open
  ['farolim', 'Maths homework afternoons',
    'Six people to sit with children aged 9 to 12 for two hours after school and help with maths homework, so nobody falls behind before the end-of-year exams.',
    'lisbon', 9, 'skills', 6, 16, 2, 'open'],
  ['silverbirch', 'A winter walk and fika',
    'Eight people to walk arm in arm along the waterfront with residents who rarely leave home, then share warm drinks and cinnamon buns. One afternoon out breaks weeks of loneliness.',
    'stockholm', 12, 'hands', 8, 7, 3, 'open'],
  ['open-ramp', 'Wheelchair repair day',
    'Five people handy with tools to fix brakes, tyres and cushions on 30 wheelchairs, so their owners can get to school, work and the market again.',
    'nairobi', 16, 'skills', 5, 18, 1, 'open'],
  ['kymata', 'English conversation by video',
    'Twenty people to hold a weekly 45-minute video call with an adult who arrived in Greece this year, to practise English for job interviews.',
    null, 7, 'skills', 20, 4, 6, 'open'],
  ['night-kettle', 'Warm socks and gloves for the night rounds',
    'Twenty-five people to collect 200 pairs of new wool socks and gloves from friends and neighbours, handed out on the night rounds when it falls below −15 °C.',
    'toronto', 20, 'things', 25, 17, 8, 'open'],
  ['olla-vecina', 'Saturday community kitchen',
    'Twelve people to chop, cook and serve lunch for 150 neighbours, the one hot meal many families can count on that week.',
    'bogota', 5, 'hands', 12, 34, 4, 'open'],
  ['bamboo-ladder', 'A website for the reading room',
    'Three people who know web design to build a one-page site with opening hours and a way to donate books, so more families find the free reading room.',
    null, 25, 'skills', 3, 20, 1, 'open'],
  ['saffron-pantry', 'Food parcels for the monsoon',
    'Thirty people to gather rice, lentils and oil for 300 parcels, enough for 300 families to get through the first month of the monsoon.',
    'mumbai', 14, 'things', 30, 41, 10, 'open'],
  // Full
  ['farolim', 'A morning at the science museum',
    'Six people to take 20 children by train to the science museum and back, a first visit for most of them.',
    'lisbon', 30, 'hands', 6, 50, 6, 'full'],
  ['kymata', 'Winter coats for families',
    'Eight people to collect 120 warm coats in children’s and adult sizes, for the families staying at the house this winter.',
    'athens', 6, 'things', 8, 11, 8, 'full'],
  // Done
  ['silverbirch', 'Video-call lessons',
    'Four people to teach residents how to video-call their grandchildren on a tablet, one resident at a time.',
    'stockholm', -21, 'skills', 4, 23, 4, 'done', 'Eighteen residents now call their families every week on their own.'],
  ['open-ramp', 'Timber for classroom ramps',
    'Six people to collect timber, screws and paint for portable ramps in three classrooms of a primary school.',
    'nairobi', -45, 'things', 6, 32, 6, 'done', 'Three classrooms have ramps, and 11 pupils in wheelchairs reach them without help.'],
  ['night-kettle', 'Sleeping bag sorting evening',
    'Ten people to sort, check and pack donated sleeping bags at the shelter in one evening, before the first snow.',
    'toronto', -14, 'hands', 10, 5, 9, 'done', '410 sleeping bags were packed and handed out before the first snow.'],
  ['olla-vecina', 'Cooking on a tight budget',
    'Four people who know cooking or nutrition to run a workshop on feeding a family of five well for little money.',
    'bogota', -30, 'skills', 4, 26, 4, 'done', '35 parents went home with a month of cheap, healthy recipes.'],
]

const DAY = 24 * 60 * 60 * 1000
const PEOPLE_COUNT = 60

/** The sample causes, dated from `now` so an open cause is never out of date. Supporters are fixed coworkers. */
export function sampleCauses(now: number): Cause[] {
  return CAUSE_ROWS.map(
    ([institutionId, title, description, cityId, days, kind, needed, proposedBy, supporters, state, achieved], i) => ({
      id: `c${i + 1}`,
      institutionId,
      title,
      description,
      cityId,
      date: new Date(now + days * DAY).toISOString().slice(0, 10),
      kind,
      needed,
      proposedBy: `p${proposedBy}`,
      // 7 is coprime with PEOPLE_COUNT, so nobody appears twice.
      supporters: Array.from({ length: supporters }, (_, j) => `p${((i * 13 + j * 7) % PEOPLE_COUNT) + 1}`),
      state,
      ...(achieved && { achieved }),
    }),
  )
}
