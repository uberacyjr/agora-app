import classroomRamps from '../../assets/causes/classroom-ramps.jpg'
import cookingOnABudget from '../../assets/causes/cooking-on-a-budget.jpg'
import footballBoots from '../../assets/causes/football-boots.jpg'
import kitchenReopened from '../../assets/causes/kitchen-reopened.jpg'
import sleepingBags from '../../assets/causes/sleeping-bags.jpg'
import taxHelp from '../../assets/causes/tax-help.jpg'
import videoCallLessons from '../../assets/causes/video-call-lessons.jpg'
import welcomeKits from '../../assets/causes/welcome-kits.jpg'
import type { Cause, CauseState, HelpedId, HelpKind, Institution, Verification } from '../types'

// Names are invented, so the app never implies a partnership that does not exist.
type InstitutionRow = [id: string, name: string, helps: HelpedId, cityId: string, does: string, story: string]

// prettier-ignore
const INSTITUTION_ROWS: InstitutionRow[] = [
  ['farolim', 'Farolim Homework Club', 'children', 'lisbon',
    'After-school tutoring, meals, and creative workshops for underprivileged youth.',
    'Started by two retired teachers in a borrowed parish hall, the club now opens five afternoons a week for 60 children, and most of them pass the year they were about to repeat.'],
  ['silverbirch', 'Silverbirch Afternoons', 'older-people', 'stockholm',
    'Combating loneliness through community gatherings, shared meals, and digital literacy.',
    'A volunteer noticed her neighbour had not spoken to anyone for a week. Ten years later, 200 people over 80 have someone who knocks on their door every week.'],
  ['open-ramp', 'Open Ramp Workshop', 'disabilities', 'nairobi',
    'Vocational training, accessibility modifications, and mobility aid repair.',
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
  ['bem-te-vi', 'Lar Bem-te-vi', 'older-people', 'sao-paulo',
    'Company, music and outings for older people in a care home that few visitors reach',
    'A nurse began bringing her guitar on Sunday afternoons. Now volunteers come every day, and the 45 residents have a choir that sings at the neighbourhood fair.'],
  ['ponte-aberta', 'Ponte Aberta', 'refugees', 'rio-de-janeiro',
    'Portuguese classes, help finding work and a first home for refugees and migrants new to the city',
    'Three families who had arrived from Venezuela, Haiti and Angola opened their living room to the next newcomers. Today the house welcomes 250 people a year, and most find work within six months.'],
  ['mate-y-abrigo', 'Mate y Abrigo', 'homeless', 'buenos-aires',
    'Night walks with hot mate, food and blankets for people sleeping on the streets',
    'A few friends started walking the avenues at night with a thermos of mate. Now 80 volunteers go out four nights a week and know 300 people by name.'],
  ['patio-abierto', 'Patio Abierto', 'children', 'buenos-aires',
    'An after-school club with homework help, football and a hot snack for children of a low-income neighbourhood',
    'A school caretaker kept the playground open after hours for children with nowhere else to go. Today 90 of them do their homework there and play in the club’s own league.'],
  ['comedor-las-lomas', 'Comedor Las Lomas', 'hungry', 'lima',
    'A community kitchen run by mothers that cooks a daily lunch for families in the hillside settlements',
    'When work dried up, twelve mothers on the hillside pooled what they had and cooked together. The kitchen now serves 200 lunches a day for less than a bus fare.'],
  ['taller-huellas', 'Taller Huellas', 'disabilities', 'lima',
    'Therapy, sign language classes and a pottery workshop for young people with disabilities',
    'A physiotherapist and a deaf potter opened a small workshop together. Today 50 young people with disabilities make and sell ceramics, and their families learn sign language there.'],
  ['stoop-light', 'Stoop Light Shelter', 'homeless', 'new-york',
    'A night shelter with beds, showers and a caseworker who helps people find a home',
    'A church basement opened its doors during a blizzard and never closed them. Now 60 people sleep there every night, and last year 85 of them moved into a home of their own.'],
  ['southside-supper', 'Southside Supper Table', 'hungry', 'chicago',
    'A free dinner three nights a week and a grocery shelf for families who run short before payday',
    'A retired cook started serving dinner from a church kitchen to twenty neighbours. Ten years on, 250 people eat there every week, and nobody is asked why they came.'],
]

type Contact = Required<Pick<Institution, 'address' | 'state' | 'phone' | 'email'>>

// Sample contacts, all fictional so nobody reaches a real stranger: invented streets, emails on the reserved
// example.org domain, and phones that cannot ring anyone. Canada and the United States use the fictional 555-01xx
// range; elsewhere the country code is followed by a subscriber number of zeros ending in 1xx, which no numbering plan
// assigns.
const CONTACTS: Record<string, Contact> = {
  'farolim': { address: 'Rua do Farol Pequeno 12', state: 'Lisbon District', phone: '+351 000 000 101', email: 'hello@farolim.example.org' },
  'silverbirch': { address: 'Björkallén 7', state: 'Stockholm County', phone: '+46 000 000 102', email: 'hello@silverbirch.example.org' },
  'open-ramp': { address: '14 Fundi Lane', state: 'Nairobi County', phone: '+254 000 000 103', email: 'hello@open-ramp.example.org' },
  'kymata': { address: 'Odos Kymaton 23', state: 'Attica', phone: '+30 000 000 104', email: 'hello@kymata.example.org' },
  'night-kettle': { address: '88 Lantern Row', state: 'Ontario', phone: '+1 416-555-0105', email: 'hello@night-kettle.example.org' },
  'olla-vecina': { address: 'Calle de la Olla 45', state: 'Bogotá, Capital District', phone: '+57 000 000 106', email: 'hello@olla-vecina.example.org' },
  'bamboo-ladder': { address: '9 Kawayan Street', state: 'Metro Manila', phone: '+63 000 000 107', email: 'hello@bamboo-ladder.example.org' },
  'saffron-pantry': { address: '31 Kesar Galli', state: 'Maharashtra', phone: '+91 000 000 108', email: 'hello@saffron-pantry.example.org' },
  'bem-te-vi': { address: 'Rua do Coreto Azul 210', state: 'São Paulo State', phone: '+55 000 000 110', email: 'hello@bem-te-vi.example.org' },
  'ponte-aberta': { address: 'Travessa da Ponte Aberta 77', state: 'Rio de Janeiro State', phone: '+55 000 000 111', email: 'hello@ponte-aberta.example.org' },
  'mate-y-abrigo': { address: 'Calle del Mate Cocido 1450', state: 'Autonomous City of Buenos Aires', phone: '+54 000 000 112', email: 'hello@mate-y-abrigo.example.org' },
  'patio-abierto': { address: 'Pasaje del Patio Abierto 320', state: 'Autonomous City of Buenos Aires', phone: '+54 000 000 113', email: 'hello@patio-abierto.example.org' },
  'comedor-las-lomas': { address: 'Jirón Las Lomas Altas 88', state: 'Lima Province', phone: '+51 000 000 114', email: 'hello@comedor-las-lomas.example.org' },
  'taller-huellas': { address: 'Calle Huellas de Barro 12', state: 'Lima Province', phone: '+51 000 000 115', email: 'hello@taller-huellas.example.org' },
  'stoop-light': { address: '47 Hollow Pine Street', state: 'New York', phone: '+1 212-555-0116', email: 'hello@stoop-light.example.org' },
  'southside-supper': { address: '812 Larkspur Avenue', state: 'Illinois', phone: '+1 312-555-0117', email: 'hello@southside-supper.example.org' },
}

const CHECKED_AT = '2026-12-01T10:00:00Z'

/** Every check passed; the found values below are as fictional as the contacts. */
const VERIFIED: Verification = {
  status: 'verified',
  checkedAt: CHECKED_AT,
  checks: [
    { what: 'existence', result: 'ok', reason: 'Found in the registry of nonprofits, active.' },
    { what: 'address', result: 'ok', reason: 'The registry lists the same address.' },
    { what: 'phone', result: 'ok', reason: 'The number answers with the institution’s name.' },
    { what: 'email', result: 'ok', reason: 'The domain is the institution’s own and accepts mail.' },
  ],
}

// Sample results of the simulated check, so every status can be seen; institutions not listed are verified.
const VERIFICATIONS: Record<string, Verification> = {
  'saffron-pantry': {
    status: 'needs-fixes',
    checkedAt: CHECKED_AT,
    checks: [
      VERIFIED.checks[0],
      VERIFIED.checks[1],
      { what: 'phone', result: 'wrong', reason: 'The registry lists another number; this one looks mistyped.', found: '+91 000 000 109' },
      VERIFIED.checks[3],
    ],
  },
  'southside-supper': {
    status: 'unconfirmed',
    checkedAt: CHECKED_AT,
    checks: [
      { what: 'existence', result: 'unknown', reason: 'No registry lists a nonprofit with this name in Illinois.' },
      { what: 'address', result: 'unknown', reason: 'The address exists, but nothing links it to the institution.' },
      VERIFIED.checks[2],
      { what: 'email', result: 'unknown', reason: 'The mail server did not answer.' },
    ],
  },
}

export const INSTITUTIONS: Institution[] = INSTITUTION_ROWS.map(([id, name, helps, cityId, does, story]) => ({
  id, name, helps, cityId, does, story, ...CONTACTS[id], verification: VERIFICATIONS[id] ?? VERIFIED,
}))

type CauseRow = [
  institutionId: string, title: string, description: string, cityId: string | null, daysFromToday: number,
  kind: HelpKind, needed: number, proposedBy: number, supporters: number, state: CauseState, achieved?: string,
  photo?: Cause['photo'],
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
    'stockholm', -21, 'skills', 4, 23, 4, 'done', 'Eighteen residents now call their families every week on their own.',
    { src: videoCallLessons, alt: 'Hands tapping the screen of a tablet, held over a patterned rug' }],
  ['open-ramp', 'Timber for classroom ramps',
    'Six people to collect timber, screws and paint for portable ramps in three classrooms of a primary school.',
    'nairobi', -45, 'things', 6, 32, 6, 'done', 'Three classrooms have ramps, and 11 pupils in wheelchairs reach them without help.',
    { src: classroomRamps, alt: 'A gentle ramp with handrails under brick arches, with a wheelchair sign on the ground' }],
  ['night-kettle', 'Sleeping bag sorting evening',
    'Ten people to sort, check and pack donated sleeping bags at the shelter in one evening, before the first snow.',
    'toronto', -14, 'hands', 10, 5, 9, 'done', '410 sleeping bags were packed and handed out before the first snow.',
    { src: sleepingBags, alt: 'Rolled bedding in many colours, stacked on a wooden table' }],
  ['olla-vecina', 'Cooking on a tight budget',
    'Four people who know cooking or nutrition to run a workshop on feeding a family of five well for little money.',
    'bogota', -30, 'skills', 4, 26, 4, 'done', '35 parents went home with a month of cheap, healthy recipes.',
    { src: cookingOnABudget, alt: 'Hands slicing tomatoes and cucumber on a wooden chopping board' }],
  // Where the coworkers who vote are: Brazil, Argentina, Peru and the United States. New rows go last, so ids stay.
  ['bem-te-vi', 'A Sunday of songs and stories',
    'Ten people to spend a Sunday afternoon with the residents, singing old sambas, playing dominoes and listening to their stories, so nobody spends the day alone.',
    'sao-paulo', 11, 'hands', 10, 22, 3, 'open'],
  ['ponte-aberta', 'CV clinic for newcomers',
    'Six people who hire or work in HR to help refugees write a CV in Portuguese and practise a job interview, one afternoon at the house.',
    'rio-de-janeiro', 8, 'skills', 6, 38, 2, 'open'],
  ['ponte-aberta', 'Welcome kits for new homes',
    'Eight people to collect bedding, towels and kitchen basics for 40 families moving into their first home in the city.',
    'rio-de-janeiro', -18, 'things', 8, 12, 8, 'done', '40 families moved into their first home with everything they needed to start.',
    { src: welcomeKits, alt: 'A pile of soft folded blankets and knitted throws' }],
  ['mate-y-abrigo', 'Sleeping mats for the night walks',
    'Fifteen people to collect 150 sleeping mats and blankets, so the people met on the night walks can sleep off the cold pavement.',
    'buenos-aires', 18, 'things', 15, 44, 5, 'open'],
  ['patio-abierto', 'Reading buddies after school',
    'Eight people to read with children aged 6 to 8 twice a month, so those who struggle with reading catch up with their class.',
    'buenos-aires', 10, 'hands', 8, 9, 2, 'open'],
  ['patio-abierto', 'Football boots for the league',
    'Six people to collect 60 pairs of football boots in children’s sizes, so every player in the club’s league has their own.',
    'buenos-aires', -25, 'things', 6, 51, 6, 'done', 'All 60 players started the season in their own boots.',
    { src: footballBoots, alt: 'A player’s feet in bright blue boots beside a ball on the grass' }],
  ['comedor-las-lomas', 'Stocking the kitchen pantry',
    'Twelve people to gather rice, beans, oil and tinned fish for a month of lunches, so the kitchen never has to turn a family away.',
    'lima', 13, 'things', 12, 27, 4, 'open'],
  ['taller-huellas', 'An online shop for the ceramics',
    'Three people who know online shops or photography to photograph the workshop’s ceramics and set up a simple shop, so the young potters can sell beyond the neighbourhood.',
    'lima', 21, 'skills', 3, 36, 1, 'open'],
  ['comedor-las-lomas', 'Painting the kitchen',
    'Ten people to paint the kitchen and dining room and mend the tables in one Saturday.',
    'lima', -35, 'hands', 10, 3, 10, 'done', 'The kitchen reopened bright and clean, with 12 mended tables.',
    { src: kitchenReopened, alt: 'Sunlight across plain tables laid with plates of bread and tomatoes, beside long wooden benches' }],
  ['stoop-light', 'Interview clothes closet',
    'Ten people to collect 100 clean suits, shirts and shoes, so shelter guests can dress well for job interviews.',
    'new-york', 15, 'things', 10, 47, 3, 'open'],
  ['southside-supper', 'Serving the Thursday dinner',
    'Eight people to set tables, serve and wash up at the Thursday dinner for 90 neighbours.',
    'chicago', 9, 'hands', 8, 29, 2, 'open'],
  ['stoop-light', 'Tax help for shelter guests',
    'Four people who know taxes to help guests file their returns and claim the credits they are owed.',
    'new-york', -40, 'skills', 4, 55, 4, 'done', '32 guests filed their returns and got back $41,000 in credits.',
    { src: taxHelp, alt: 'Tax return forms, a pencil and an orange calculator on a white table' }],
]

const DAY = 24 * 60 * 60 * 1000
const PEOPLE_COUNT = 60

/** The sample causes, dated from `now` so an open cause is never out of date. Supporters are fixed coworkers. */
export function sampleCauses(now: number): Cause[] {
  return CAUSE_ROWS.map(
    ([institutionId, title, description, cityId, days, kind, needed, proposedBy, supporters, state, achieved, photo], i) => ({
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
      ...(photo && { photo }),
    }),
  )
}
