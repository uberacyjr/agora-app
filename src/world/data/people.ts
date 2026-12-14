import { AVATAR_COLORS, AVATAR_FACES } from '../catalog'
import { monthsAgo } from '../tenure'
import type { HobbyId, MoodId, Person } from '../types'

type PersonRow = [
  name: string, face: number, color: number, cityId: string, inMySquare: boolean,
  mood: MoodId, task: string, hobbies: HobbyId[], joinedMonthsAgo: number,
]

// Join dates are stored as "months ago" so newcomers stay newcomers whenever the demo runs.
// prettier-ignore
const ROWS: PersonRow[] = [
  // My square (24 people)
  ['Amara Okafor', 4, 0, 'lagos', true, 'happy', 'Polishing the onboarding emails', ['hiking', 'cooking', 'dancing'], 14],
  ['Mateus Ribeiro', 6, 1, 'sao-paulo', true, 'focused', 'Refactoring the billing service', ['cooking', 'guitar', 'coffee', 'gym'], 40],
  ['Yuki Tanaka', 0, 3, 'tokyo', true, 'calm', 'Reading through the design docs', ['guitar', 'reading', 'cats'], 2],
  ['Leila Haddad', 15, 2, 'casablanca', true, 'chatty', 'Interviewing two candidates', ['reading', 'yoga', 'travel', 'languages'], 75],
  ['Sofía Marín', 10, 5, 'madrid', true, 'happy', 'Planning the spring offsite', ['yoga', 'gardening', 'baking'], 28],
  ['Kwame Mensah', 7, 4, 'accra', true, 'focused', 'Fixing flaky end-to-end tests', ['gardening', 'board-games', 'chess'], 52],
  ['Ingrid Lindqvist', 17, 3, 'stockholm', true, 'calm', 'Reviewing the security audit', ['board-games', 'photography', 'knitting'], 130],
  ['Ravi Iyer', 6, 2, 'bangalore', true, 'stretched', 'Shipping the search filters', ['photography', 'running', 'podcasts', 'crossfit', 'hyrox'], 19],
  ['Chloé Martin', 3, 0, 'paris', true, 'happy', 'Sketching the new illustrations', ['running', 'painting', 'film', 'coffee'], 8],
  ['Tomasz Nowak', 5, 1, 'warsaw', true, 'focused', 'Migrating the database', ['painting', 'video-games', 'chess'], 66],
  ['Hana Kim', 8, 5, 'seoul', true, 'chatty', 'Setting up her laptop, day three', ['video-games', 'baking', 'cats'], 4],
  ['Diego Fernández', 13, 2, 'buenos-aires', true, 'calm', 'Writing the release notes', ['baking', 'cycling', 'dogs'], 33],
  ['Priya Nair', 9, 4, 'mumbai', true, 'stretched', 'Preparing the board deck', ['cycling', 'languages', 'yoga'], 90],
  ['Eleni Papadopoulos', 11, 0, 'athens', true, 'happy', 'Answering customer tickets', ['knitting', 'climbing', 'travel', 'crossfit'], 23],
  ['Jamal Williams', 19, 3, 'chicago', true, 'focused', 'Tuning the recommendation model', ['climbing', 'hiking', 'podcasts', 'gym'], 47],
  ['Aiyana Redcloud', 12, 1, 'denver', true, 'tired', 'Closing out the sprint', ['travel', 'photography', 'dogs', 'hiking'], 104],
  ['Lucas Dubois', 18, 5, 'toronto', true, 'chatty', 'Pairing on the mobile app', ['languages', 'dancing', 'film', 'gym'], 11],
  ['Nkechi Adeyemi', 1, 2, 'nairobi', true, 'happy', 'Running the team retro', ['dancing', 'film', 'podcasts', 'cooking'], 30],
  ['Arjun Mehta', 14, 4, 'singapore', true, 'stretched', 'Load-testing the new API', ['podcasts', 'running', 'board-games', 'hyrox'], 58],
  ['Mei Lin', 0, 0, 'ho-chi-minh', true, 'calm', 'Translating the help centre', ['dogs', 'cats', 'languages', 'reading'], 1],
  ['Oliver Bennett', 18, 1, 'london', true, 'focused', 'Drafting the accessibility plan', ['cats', 'coffee', 'chess', 'guitar'], 72],
  ['Valentina Rossi', 10, 3, 'barcelona', true, 'happy', 'Designing the welcome screens', ['coffee', 'painting', 'gardening'], 15],
  ['Tane Parata', 2, 5, 'auckland', true, 'tired', 'Wrapping up for the evening', ['knitting', 'climbing', 'video-games', 'cycling'], 122],
  ['Grace Mwangi', 4, 4, 'cape-town', true, 'chatty', 'Hosting the coffee roulette', ['baking', 'yoga', 'hiking'], 38],
  // Around the world (36 people)
  ['Henrik Sørensen', 18, 3, 'amsterdam', false, 'focused', 'Profiling slow queries', ['cycling', 'chess', 'coffee'], 61],
  ['Fatima Al-Sayed', 15, 2, 'dubai', false, 'calm', 'Updating the travel policy', ['travel', 'reading', 'cooking'], 26],
  ['Carlos Mendoza', 6, 0, 'mexico-city', false, 'happy', 'Demoing the new dashboard', ['guitar', 'dancing', 'film', 'gym'], 44],
  ['Aoife Byrne', 17, 1, 'dublin', false, 'chatty', 'Hiring for the support team', ['running', 'dogs', 'podcasts', 'hyrox'], 9],
  ['Kenji Watanabe', 13, 4, 'tokyo', false, 'focused', 'Writing the caching layer', ['photography', 'climbing', 'crossfit'], 83],
  ['Zainab Bello', 9, 5, 'lagos', false, 'stretched', 'Negotiating a partner contract', ['board-games', 'cooking', 'languages'], 37],
  ['Mohammed Khalil', 16, 2, 'cairo', false, 'calm', 'Reviewing pull requests', ['chess', 'reading'], 20],
  ['Isabela Costa', 12, 3, 'sao-paulo', false, 'happy', 'Testing the payments flow', ['yoga', 'baking', 'cats', 'travel'], 5],
  ['Wiktor Zielinski', 7, 0, 'warsaw', false, 'tired', 'On call this week', ['video-games', 'cycling'], 54],
  ['Ana Gutiérrez', 1, 1, 'bogota', false, 'chatty', 'Organising the book club', ['reading', 'knitting', 'coffee'], 31],
  ['Samuel Osei', 19, 4, 'accra', false, 'focused', 'Building the analytics export', ['running', 'guitar', 'gym', 'hyrox'], 12],
  ['Lucía Pérez', 10, 5, 'lima', false, 'happy', 'Writing onboarding guides', ['hiking', 'photography', 'travel'], 69],
  ['Ethan Clarke', 5, 2, 'sydney', false, 'calm', 'Planning next quarter', ['cycling', 'coffee', 'dogs'], 140],
  ['Ruby Thompson', 11, 3, 'melbourne', false, 'chatty', 'Hosting the design critique', ['painting', 'film', 'knitting'], 22],
  ['Arash Karimi', 14, 0, 'istanbul', false, 'focused', 'Hardening the login service', ['chess', 'climbing', 'podcasts'], 48],
  ['Noor Rahman', 15, 1, 'singapore', false, 'stretched', 'Closing the monthly books', ['baking', 'gardening'], 95],
  ['Daniel Cohen', 5, 4, 'new-york', false, 'happy', 'Pitching the new pricing', ['podcasts', 'running', 'film'], 17],
  ['Maya Patel', 3, 5, 'san-francisco', false, 'focused', 'Prototyping the voice notes', ['yoga', 'hiking', 'photography'], 3],
  ['Jean-Baptiste Kouassi', 7, 2, 'paris', false, 'calm', 'Preparing the all-hands', ['guitar', 'cooking'], 64],
  ['Siobhan Walsh', 4, 3, 'london', false, 'tired', 'Clearing the support backlog', ['cats', 'reading', 'knitting'], 29],
  ['Tariq Hussain', 16, 0, 'mumbai', false, 'chatty', 'Mentoring the interns', ['board-games', 'video-games'], 42],
  ['Camila Torres', 8, 1, 'buenos-aires', false, 'happy', 'Recording a product video', ['dancing', 'photography', 'travel'], 7],
  ['Lars Eriksen', 19, 4, 'stockholm', false, 'calm', 'Rewriting the style guide', ['hiking', 'cycling', 'coffee'], 110],
  ['Ngozi Eze', 12, 5, 'nairobi', false, 'focused', 'Running user interviews', ['languages', 'gardening'], 25],
  ['Kai Nakamura', 0, 2, 'vancouver', false, 'chatty', 'Scoping the mobile offline mode', ['climbing', 'video-games', 'dogs', 'crossfit'], 35],
  ['Ayesha Siddiqui', 15, 3, 'dubai', false, 'stretched', 'Auditing vendor access', ['reading', 'yoga'], 77],
  ['Benjamin Wright', 6, 0, 'denver', false, 'happy', 'Building the status page', ['board-games', 'cooking', 'guitar'], 13],
  ['Elif Yılmaz', 2, 1, 'istanbul', false, 'calm', 'Localising the app into Turkish', ['languages', 'cats', 'baking'], 50],
  ['Rafael Silva', 13, 4, 'lisbon', false, 'focused', 'Upgrading the build pipeline', ['running', 'coffee', 'crossfit', 'hyrox'], 18],
  ['Hyejin Park', 8, 5, 'seoul', false, 'tired', 'Finishing the quarterly report', ['painting', 'film'], 63],
  ['Olumide Ajayi', 7, 2, 'berlin', false, 'happy', 'Planning the hack week', ['video-games', 'chess', 'podcasts', 'gym'], 27],
  ['Clara Hoffmann', 17, 3, 'berlin', false, 'focused', 'Reviewing the GDPR checklist', ['hiking', 'gardening', 'reading'], 99],
  ['Nikolai Petrov', 5, 0, 'amsterdam', false, 'calm', 'Tidying the component library', ['chess', 'photography'], 46],
  ['Paloma Reyes', 10, 1, 'mexico-city', false, 'chatty', 'Hosting the Friday social', ['dancing', 'cooking', 'dogs'], 10],
  ['Erin Fowler', 11, 4, 'mcmurdo', false, 'calm', 'Syncing field data over a slow uplink', ['photography', 'knitting', 'travel'], 56],
  ['Rohan Gupta', 14, 5, 'bangalore', false, 'stretched', 'Debugging the push notifications', ['cycling', 'board-games'], 6],
]

export const PEOPLE: Omit<Person, 'status' | 'zone' | 'zoneSince'>[] = ROWS.map(
  ([name, face, color, cityId, inMySquare, mood, task, hobbies, joinedMonthsAgo], i) => ({
    id: `p${i + 1}`,
    name,
    avatar: { face: AVATAR_FACES[face], color: AVATAR_COLORS[color] },
    cityId,
    inMySquare,
    mood,
    task,
    hobbies,
    joined: monthsAgo(joinedMonthsAgo),
  }),
)
