# agora-app

Agora is where a company supports ONGs and nonprofits that help vulnerable people. Anyone in the company finds a cause an institution needs help with and supports it, proposes a new one, marks it as done when it has happened, and sees on the World Map where the company gives back. Everyone is shown with just a name, an avatar and a city.

This is a preview, front-end only: the institutions, causes and people are samples, and what you do stays in your browser. The app says so in its footer.

## Run it

Needs Node 20+.

```sh
npm install
npm run dev        # http://localhost:5173/agora-app/
npm run build      # production build in dist/ (also writes dist/404.html, see below)
npm run preview    # serves dist/ at http://localhost:4173/agora-app/
npm run typecheck
npm run lint
npm test           # unit tests (mock data, simulation, causes, saving)
```

`/styleguide` shows the palette, type, primitives, who institutions help, the kinds of help, and a debug panel for the simulation (pause, 1x/10x, seed, reset profile).

### Demo mode

Add `?demo` to any address to record a video where every take is the same: https://uberacyjr.github.io/agora-app/?demo (or http://localhost:5173/agora-app/?demo). It uses a fixed seed and hour and runs at 5x. Coworkers do not follow the clock in the demo but the presenter: a few seconds after you join, two of them support causes on the board (one in Rio de Janeiro, one remote), and a few seconds after you support or propose a cause, one more joins it. If you take your next step before they do, they do it at once, first. So a slower take shows the same causes, people and events in the same order. Keep the tab in front: browsers slow down the timers of hidden tabs. The settings are in `src/touches/demo.ts`.

### Demo script (about 90 seconds)

Open https://uberacyjr.github.io/agora-app/?demo in a fresh private window at 1920×1080. Before each new take, press "Start over" at the top right.

1. **Join** (about 20 s). The first screen says what Agora is. Press "Find a cause", type a name, pick an avatar, type "São Paulo" and choose it, and press "See the causes". Pick São Paulo: the board opens on the causes of your country, and the story's causes are in Brazil.
2. **The board** (about 15 s). Agora opens on Causes, in "In Brazil": the causes in São Paulo and Rio de Janeiro, and the remote ones. Within a few seconds, two coworkers support causes in the "Happening now" line. Choose "A Sunday of songs and stories" (Lar Bem-te-vi, São Paulo).
3. **Support it** (about 10 s). Press "I’ll support it": a burst of hearts, and a few seconds later a coworker joins you.
4. **Its institution** (about 15 s). Press "More about Lar Bem-te-vi": its story, its causes in progress, and who has supported it. Press "Propose a cause for this institution".
5. **Propose a cause** (about 15 s). Press "Fill in an example": the form fills in for Lar Bem-te-vi, in São Paulo, for 4 people. Press "Propose it to everyone". (Had you chosen "A new institution", the form would first check it: a few steps of what an AI would look up, then its result, in about a second in demo mode.) The cause opens with you as its first supporter, and a few seconds later a coworker joins it.
6. **Mark it as done** (about 10 s). In the same drawer, write a line such as "Twelve residents sang with us all afternoon" and press "Mark as done".
7. **The World Map** (about 10 s). Press "World" in the menu. São Paulo, which had only causes in progress, lights up its star for the cause you finished, and "Causes done" and "Cities reached" each go up by one.

The whole story works with the keyboard alone: Tab to move, Enter or Space to press, Escape to close a drawer or the city panel.

### What would make it real

The preview runs in one browser. To make it the company’s tool:

- **A shared database** behind a small API, so everyone sees the same institutions and causes, and new institutions, supports, proposals and done marks are saved for everyone instead of in one browser. The five actions in the store (below) are the calls it needs.
- **Approval of causes and institutions**: someone in the company checks a new institution (that it is a real nonprofit that helps vulnerable people) and a new cause before it is on the board, and can take one down.
- **A real verifier**: an AI that uses public registries and APIs to confirm each institution exists and its details are right, plugged in behind the same entry point as the simulated one (`verifyInstitution` in `src/world/verify.ts`).
- **Sign-in** with the company’s accounts, so each person is who they say they are, and only the person who proposed a cause can mark it as done.

### Deploy to GitHub Pages

1. Once, in the repository on GitHub: Settings → Pages → Build and deployment → Source: "GitHub Actions".
2. Push or merge to `main`. `.github/workflows/deploy.yml` builds and deploys; follow it in the Actions tab (it can also be started there by hand with "Run workflow").
3. Open https://uberacyjr.github.io/agora-app/.

The app is served as the project site under `/agora-app/` (`base` in `vite.config.ts`, router `basename` from `import.meta.env.BASE_URL`). Pages has no SPA fallback, so the build copies `index.html` to `welcome.html`, `causes.html`, `institutions.html`, `world.html` and a few older addresses, which Pages serves at `/agora-app/causes` and so on, and to `404.html` for any other address. A new route needs its copy too (`build` in `package.json`), or it opens as a not-found page.

### Deploy to Vercel

1. In Vercel: Add New → Project → import this repository.
2. Root Directory `./`, Framework Preset "Vite"; keep the default build command (`npm run build`) and output directory `dist`.
3. Deploy.

The app is then served at the domain root, not under `/agora-app/`: Vercel sets `VERCEL` during its builds, and `vite.config.ts` then uses the base `/`. `vercel.json` sends every address that is not a built file to `index.html`, so `/causes`, `/world` and the others open and reload, and an unknown address is left to the app (which sends it to `/causes`, or `/welcome` without a profile) instead of a Vercel 404.

The link preview shown by chat apps is in `index.html`, with absolute addresses; its image is `public/preview.jpg` (1200×630), a capture of the World Map.

The done sample causes each show a stock photo, in `src/assets/causes/` (1200×800, cropped and compressed), all under the [Pexels licence](https://www.pexels.com/license/) (free to use, no permission needed). They avoid clear faces, because the institutions are invented:

| File | Cause | Photographer | Source |
| --- | --- | --- | --- |
| `video-call-lessons.jpg` | Video-call lessons | Polina Tankilevitch | [pexels.com/photo/7382483](https://www.pexels.com/photo/close-up-photo-of-a-person-holding-a-tablet-7382483/) |
| `classroom-ramps.jpg` | Timber for classroom ramps | Eugene Lee | [pexels.com/photo/37043590](https://www.pexels.com/photo/37043590/) |
| `sleeping-bags.jpg` | Sleeping bag sorting evening | Melike B | [pexels.com/photo/12440893](https://www.pexels.com/photo/photo-of-folded-blankets-lying-on-the-wooden-table-12440893/) |
| `cooking-on-a-budget.jpg` | Cooking on a tight budget | Kampus Production | [pexels.com/photo/6760826](https://www.pexels.com/photo/close-up-of-person-cutting-cherry-tomatoes-on-a-wooden-cutting-board-6760826/) |
| `welcome-kits.jpg` | Welcome kits for new homes | Madison Inouye | [pexels.com/photo/1937336](https://www.pexels.com/photo/piled-of-folded-textiles-1937336/) |
| `football-boots.jpg` | Football boots for the league | Franco Monsalvo | [pexels.com/photo/27085020](https://www.pexels.com/photo/feet-of-a-soccer-player-27085020/) |
| `kitchen-reopened.jpg` | Painting the kitchen | Henry Wagner | [pexels.com/photo/34316837](https://www.pexels.com/photo/sunlit-empty-cafeteria-with-wooden-benches-34316837/) |
| `tax-help.jpg` | Tax help for shelter guests | Nataliya Vaitkevich | [pexels.com/photo/6863332](https://www.pexels.com/photo/tax-documents-on-the-table-6863332/) |

## Layout

- `src/theme/tokens.css`: design tokens (palette, fonts, type scale, spacing, radii, shadows). Use the CSS variables, not raw hex.
- `src/ui/`: shared primitives: `Button`, `Card`, `Chip`, `Avatar`, `Drawer`, `ToastContainer` + `toast()`, `TopNav`, `Footer`.
- `src/pages/<route>/`: one folder per screen (`welcome`, `causes`, `institutions`, `world`, `styleguide`). Each screen's work stays in its own folder.
- `src/touches/`: the activity ticker and the demo settings, shared by the board of causes and the World Map.
- `src/world/`: the shared world, below.

Routes: `/welcome`, `/causes`, `/world`, `/institutions` (and `/styleguide`); the menu reads Causes, World, Institutions. Without a stored profile, every route except `/styleguide` redirects to `/welcome`; with one, `/`, `/welcome` and any unknown address go to `/causes`. Onboarding asks for a name, an avatar and a city.

## Causes: the board

`/causes` is the company's one board of causes: what institutions need, and who supports each one. The top says so in a sentence and offers "Propose a cause"; the board and the form both say that institutions and causes are samples, and that what you add is visible only in your browser.

- **Board**: open causes first, closest date at the top; full and done ones apart below (full by date, then done, most recent first). Each card shows the title, the institution and who it helps, the place, the date, the kind of help, how many support it out of how many are needed, and a few supporters' faces. One **Where** row says where to look: In {my city}, In {my country}, Everywhere or Remote. The board opens on **In {my country}**: the causes in any city of my profile's country, plus every remote cause, since anyone can help with those. In {my city} shows only my city's causes, Everywhere every cause, and Remote only the causes without a city; the choice is kept while I stay on the page and combines with the other filters: kind of help and who they help. When no open cause matches, the board offers to clear the filters (keeping Where), to look wider (from my city to my country, otherwise Everywhere) or to propose one. When my country has no open cause at all, the board says so kindly and offers Everywhere, the World Map and "Propose a cause", and still shows the remote causes. A cause opened by its address (`?cause=<id>`) shows whatever its country.
- **Detail** (a drawer): the description, the institution with a link to `/institutions?institution=<id>`, everyone who supports it, and what I can do now: support it or stop supporting it; a full or done cause says why it takes no more support. Whoever proposed a cause can mark it as done with one line on what it achieved; it then shows that line and a thank-you to its supporters. Supporting and finishing play a short burst of emoji, left out when reduced motion is on.
- **Propose** (a drawer): the institution, from the list or a new one with its name, who it helps and its city, and optionally its address, state / region, phone (digits, spaces, `+`, `-`, `(` and `)`) and email, checked only when filled in; then title, what is needed, kind of help, city or remote, day and people (2 to 50). Each field says what to fix beside it, and "Fill in an example" fills it in one click. "Fill in an example" keeps the institution already chosen and uses its city; with "A new institution" chosen, it fills in a fictional one with a fictional contact. The new cause opens at once with me as its first supporter, and a simulated coworker joins it within about 10 seconds (if it has a place to spare: coworkers never take the last one). A new institution is in the list for the next proposal.

The logic (filters, order, the form's checks) is in `src/pages/causes/board.ts`, with its tests.

The address says what is open, so it survives a reload and can be shared (other parameters, like `?demo`, stay):

- `/causes?cause=<id>`: that cause's detail; an unknown id shows the board with a short notice.
- `/causes?propose`: the form; `/causes?propose=<institution id>` with that institution chosen. An unknown id shows the board.

## Institutions page

`/institutions`, last in the menu, lists institutions with who they help, their city and how many causes they have in progress (open or full, as the World Map counts them). One **Where** row offers In {my city}, In {my country} and Everywhere (every institution has a city, so none is remote); it opens on **In {my country}** (the country of my profile's city). Those with open causes come first, and chips filter by who they help. Institutions someone added while proposing a cause are in the list too. When the place has none (or none helping the chosen people), the page says so and offers a wider place (from my city to my country, from my country Everywhere), the World Map and "Propose a cause"; `?institution=<id>` opens any institution, whatever its country.

**Add an institution**, next to the heading, adds one without proposing a cause. It opens a drawer at `/institutions?add`, so a reload keeps it open (other parameters such as `?demo` stay). The form asks for the name, who it helps, its city (from the city catalogue, as in the propose form) and what it does in one line (up to 140 characters); its story (up to 600 characters) and contact (address, state / region, phone and email, checked as in the propose form only when filled in) are optional. A name already in the list, ignoring case and spaces, is refused with a link to that institution. Each field says what to fix beside it, and the focus goes to the first one; "Fill in an example" fills in a fictional institution. Once added, the drawer closes and the new institution's page opens with a thank-you, its contact, "No causes yet" and "Propose a cause for this institution". It is in the list, in the propose form's list, and in its city's panel on the World Map, with no ring or star until it has a cause. The first press of the button checks the institution, as does the propose form for a new one: a few short steps of what an AI would be doing (about 2.6 s, 1.2 s in demo mode), then its status, each doubtful field with the reason and, when a rule knows the right value, a suggested fix with "Use this", which applies it and checks again. The check says it is simulated: `checkInstitution` in `src/world/verify.ts` applies rules to the data alone, so the same data always gives the same result (the phone's country code against the city's country, phone and email format, a free-mail email, an email domain unrelated to the name, a missing address, phone and email). Whatever the result, the next press adds it, and the institution keeps that status and its checks, also after a reload. The form's checks are in `src/pages/institutions/institutionDraft.ts`, which the propose form shares for a new institution; the field pieces are in `src/ui/Field.tsx` and `src/ui/fieldProps.ts`.

`/institutions?institution=<id>` shows one institution: what it does and its story, a Contact block (address, city, state / region, country, a `tel:` phone and a `mailto:` email, or "No contact details yet" when it has none), its causes in progress (title, date, supporters out of needed; each opens at `/causes?cause=<id>`), what the company has already done with it (newest first), and everyone who has supported any of its causes, once each, with no counts. "Propose a cause for this institution" goes to `/causes?propose=<id>`. An unknown id shows the list with a notice. Both say the institutions are samples, and the contact says it is a sample too. The sample contacts are fictional so nobody reaches a real stranger: invented streets, emails on the reserved `example.org` domain, and phones that ring nobody (`555-01xx` in Canada and the United States, a subscriber number of zeros elsewhere). The sorting and grouping are in `src/pages/institutions/institutions.ts`.

## Institutions and causes

- **Institution**: a nonprofit that helps vulnerable people: `{ id, name, does, helps, cityId, story, address?, state?, phone?, email? }`. The contact fields are optional; `state` is the free-text "State / region", and city and country come from `cityId`. `does` is what it does, `story` a few lines about it; both are `''` for an institution someone added by name in the propose form (one added with "Add an institution" has `does`, and `story` if given). `helps` is one of `HELPED` in `src/world/catalog.ts`: `children`, `older-people`, `disabilities`, `refugees`, `homeless`, `hungry` (families short of food).
- **Cause**: something an institution needs, which coworkers can help with: `{ id, institutionId, title, description, cityId, date, kind, needed, proposedBy, supporters, state, achieved? }`.
  - `description` says what is needed, how many people, and what it achieves.
  - `cityId` is a catalogue city, or `null` for a remote cause.
  - `date` is the day (`YYYY-MM-DD`) it happens, or happened.
  - `kind` is one of `HELP_KINDS`: `hands` 🤝 (being there), `skills` 💡 (what you know how to do), `things` 📦 (giving goods).
  - `needed` people; `supporters` are person ids, `ME` (`'me'`) for me. `proposedBy` is a person id or `ME`.
  - `state`: `open` takes supporters; `full` has `needed` of them; `done` happened, and `achieved` says in a line what it achieved.

### The actions

All five are in the store, and are the only way to change institutions and causes:

| Action | | Rule |
| --- | --- | --- |
| Propose | `proposeCause(cause, institution)` | `institution` is an existing institution's id, or a new one given by `{ name, helps, cityId }` (a catalogue city). Returns the new cause's id; I am its proposer and it starts open with no supporters (the propose form then supports it for me). |
| Add an institution | `addInstitution(institution)` | `{ name, helps, cityId }` and, optionally, `does`, `story`, `address`, `state`, `phone`, `email`. Returns the new id (`my-institution-<n>`, the first one free); it starts with no causes. Proposing for a new institution adds it the same way. |
| Support | `supportCause(causeId)` | Only an open cause, and only once per person. The last place makes it full. |
| Stop supporting | `stopSupporting(causeId)` | Only a cause I support that is not done. A full cause becomes open again. |
| Mark done | `markDone(causeId, achieved)` | Only the person who proposed it, and only once. A done cause accepts no one and no one leaves it. |

An action that is not allowed changes nothing.

Simulated coworkers now and then support an open cause, which shows in the recent activity. They never take a cause's last place: that one is left for people. A cause I propose gets its first coworker within 10 seconds of simulation time, if it has a place to spare.

### Sample data

`src/world/data/giving.ts`: 16 institutions in 12 countries on 5 continents, helping each of the six groups, and 26 causes: 16 open, 2 full and 8 done, 2 of them remote, of all three kinds. Brazil (São Paulo, Rio de Janeiro), Argentina (Buenos Aires), Peru (Lima) and the United States (New York, Chicago), where the coworkers who vote are, each have two institutions and three causes (two open, one done), so My country is never empty for them. São Paulo, the demo's city, has only open causes, so the demo's finished cause lights its star; one institution and one city each in Portugal, Sweden, Kenya, Greece, Canada, Colombia, the Philippines and India fill the rest of the map. New sample causes go at the end of the list: a cause's id is its position (`c1`, `c2`…), and the demo and saved actions refer to ids. Cause dates are counted from the day the world starts, so open causes are always ahead and done ones behind.

## The World Map

`/world` shows where the company gives back. Cities with an institution or a cause stand out; the rest stay a faint background. A ring means causes there need help (open or full), a star means causes done there, and a city can show both; the legend explains them. Choosing a city (click, tap, or Tab and Enter) opens its institutions and their causes there, each with its state and how many support it (and what a done one achieved), then the local time. A cause links to `/causes?cause=<id>`, an institution to `/institutions?institution=<id>`; a city with no causes links to the board of causes to propose one. Remote causes are linked above the map. The map only shows and links: it does not support or propose anything.

The totals at the top (causes done, people who supported a cause, institutions helped and cities reached) are labelled as sample figures: they come from the sample data plus what you do in your browser. A person counts once however many causes they supported, and a full cause is still in progress, not done (`givingTotals` in `src/pages/world/map.ts`). Cities that are close together are nudged apart on the map so no mark hides another.

## What is saved in the browser

One localStorage entry, `agora-profile`:

- `me`: my name, avatar and city.
- `actions`: the causes I proposed, the institutions I added (with a cause or on their own), and my supports, stops and done marks, in order. States saved before institutions could be added on their own load and replay as before.

On load the world starts fresh and my actions are applied again over it, so everything I did is there after a reload. "Start over" clears both, and the world starts again without them. Profiles saved by earlier versions open without onboarding: only their name, avatar and city are kept.

## The shared world

Every screen reads the same simulated world, so the board of causes, the Map and the ticker always agree. Types are in `src/world/types.ts`.

- **Company**: `COMPANY_NAME` in `src/world/company.ts`. Everyone in the data is a coworker at this one company.
- **Catalogues** (`src/world/catalog.ts`): `HELPED` and `HELP_KINDS` (each `{ id, label, emoji }`, kinds with a `description`), and `AVATAR_FACES` / `AVATAR_COLORS` for building an `AvatarSpec`.
- **Mock data** (`src/world/data/`): 60 coworkers (`{ id, name, avatar, cityId }`) and 42 cities on every continent, plus the institutions and causes above.

### Store: `useWorld` (`src/world/store.ts`)

A zustand store. Read with a selector that returns a value as it is in the store, and derive from it in the component:

```ts
const causes = useWorld((s) => s.causes)
const open = causes.filter((c) => c.state === 'open')
```

Don't filter or map inside the selector: it would return a new array every time, and zustand v5 then re-renders in a loop.

| Field | |
| --- | --- |
| `people: Person[]` | `name`, `avatar`, `cityId` |
| `cities: City[]` | coordinates, `timezone`, `baseCount`, live `count` (follows the city's local working hours) |
| `globalCount` | sum of the city counts, in the thousands |
| `institutions: Institution[]`, `causes: Cause[]` | as above; change them only with the five actions |
| `events: ActivityEvent[]` | newest first, capped at 50; each is `{ id, at, type: 'support', personId, causeId }`; `id` increases, so "new since" checks can compare ids |
| `clock` | simulation time (ms epoch); runs `speed` times faster than real time |
| `paused`, `speed`, `seed` | `setPaused(b)`, `setSpeed(n)`, `reseed(n, now?)` (restarts the world and applies my actions again; the same seed and the same actions replay the same support) |
| `me: MyProfile \| null`, `actions` | `setProfile`, `resetProfile()`; saved as above |

At normal speed a coworker supports a cause every 45 s to 3 min, and city counts drift every 3 s. The simulation core is pure (`src/world/engine.ts`: `createSim(seed, now)`, `advance(state, ms)`, `apply(state, action)`); `startSimulation()` ticks it once a second.
