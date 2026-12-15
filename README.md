# agora-app

Agora: a place where one company's remote employees, who sign up themselves, give back together. Coworkers propose and support causes of nonprofit institutions that help vulnerable people, as one company with no teams. Everyone is shown with just a name, an avatar and a city. Front-end only: the people, cities, institutions, causes and the activity are simulated.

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

Add `?demo` to any address to record a video where every take is the same: https://uberacyjr.github.io/agora-app/?demo (or http://localhost:5173/agora-app/?demo). It uses a fixed seed and hour and runs at 5x, so the same coworkers support the same causes at the same moments. Without a profile you go through onboarding first, and the world starts over when you enter. To record another take, reload the page; to include onboarding again, press "Start over". Keep the tab in front: browsers slow down the timers of hidden tabs. The settings are in `src/touches/demo.ts`.

### Deploy to GitHub Pages

1. Once, in the repository on GitHub: Settings → Pages → Build and deployment → Source: "GitHub Actions".
2. Push or merge to `main`. `.github/workflows/deploy.yml` builds and deploys; follow it in the Actions tab (it can also be started there by hand with "Run workflow").
3. Open https://uberacyjr.github.io/agora-app/.

The app is served as the project site under `/agora-app/` (`base` in `vite.config.ts`, router `basename` from `import.meta.env.BASE_URL`). Pages has no SPA fallback, so the build copies `index.html` to `welcome.html`, `square.html`, `institutions.html`, `office.html` (old links to the Office, which now lead to the Square) and `world.html`, which Pages serves at `/agora-app/square` and so on, and to `404.html` for any other address. A new route needs its copy too (`build` in `package.json`), or it opens with a 404 status.

The link preview shown by chat apps is in `index.html`, with absolute addresses; its image is `public/preview.jpg` (1200×630).

## Layout

- `src/theme/tokens.css`: design tokens (palette, fonts, type scale, spacing, radii, shadows). Use the CSS variables, not raw hex.
- `src/ui/`: shared primitives: `Button`, `Card`, `Chip`, `Avatar`, `Drawer`, `ToastContainer` + `toast()`, `TopNav`, `Footer`.
- `src/pages/<route>/`: one folder per route (`welcome`, `square`, `institutions`, `world`, `styleguide`). Each screen's work stays in its own folder.
- `src/touches/`: the activity ticker and the demo settings, shared by the Square and the World Map.
- `src/world/`: the shared world, below.

Routes: `/welcome`, `/square`, `/institutions`, `/world` (and `/styleguide`). `/office` redirects to `/square`. Without a stored profile, every route except `/styleguide` redirects to `/welcome`; with one, `/` and `/welcome` go to `/square`. Onboarding asks for a name, an avatar and a city.

Addresses for the screens still to come: `/square?cause=<id>` opens a cause, `/square?propose=<institution id>` opens the form to propose a cause with that institution chosen.

## Institutions page

`/institutions`, in the menu between Square and World, lists every institution with who it helps, its city and how many causes it has open (open or full, as on the Square). Those with open causes come first, and chips filter by who they help. Institutions someone added while proposing a cause are in the list too.

`/institutions?institution=<id>` shows one institution: what it does and its story, its open causes (title, date, supporters out of needed; each opens at `/square?cause=<id>`), what the company has already done with it (newest first), and everyone who has supported any of its causes, once each, with no counts. "Propose a cause for this institution" goes to `/square?propose=<id>`. An unknown id shows the list with a notice. Both say the institutions are samples. The sorting and grouping are in `src/pages/institutions/institutions.ts`.

## Institutions and causes

- **Institution**: a nonprofit that helps vulnerable people: `{ id, name, does, helps, cityId, story }`. `does` is what it does, `story` a few lines about it; both are `''` for an institution someone added by name. `helps` is one of `HELPED` in `src/world/catalog.ts`: `children`, `older-people`, `disabilities`, `refugees`, `homeless`, `hungry` (families short of food).
- **Cause**: something an institution needs, which coworkers can help with: `{ id, institutionId, title, description, cityId, date, kind, needed, proposedBy, supporters, state, achieved? }`.
  - `description` says what is needed, how many people, and what it achieves.
  - `cityId` is a catalogue city, or `null` for a remote cause.
  - `date` is the day (`YYYY-MM-DD`) it happens, or happened.
  - `kind` is one of `HELP_KINDS`: `hands` 🤝 (being there), `skills` 💡 (what you know how to do), `things` 📦 (giving goods).
  - `needed` people; `supporters` are person ids, `ME` (`'me'`) for me. `proposedBy` is a person id or `ME`.
  - `state`: `open` takes supporters; `full` has `needed` of them; `done` happened, and `achieved` says in a line what it achieved.

### The four actions

All four are in the store, and are the only way to change causes:

| Action | | Rule |
| --- | --- | --- |
| Propose | `proposeCause(cause, institution)` | `institution` is an existing institution's id, or a new one given by `{ name, helps, cityId }` (a catalogue city). Returns the new cause's id; I am its proposer and it starts open with no supporters. |
| Support | `supportCause(causeId)` | Only an open cause, and only once per person. The last place makes it full. |
| Stop supporting | `stopSupporting(causeId)` | Only a cause I support that is not done. A full cause becomes open again. |
| Mark done | `markDone(causeId, achieved)` | Only the person who proposed it, and only once. A done cause accepts no one and no one leaves it. |

An action that is not allowed changes nothing.

Simulated coworkers now and then support an open cause, which shows in the recent activity. They never take a cause's last place: that one is left for people.

### Sample data

`src/world/data/giving.ts`: 8 institutions in 8 cities on 5 continents, helping each of the six groups, and 14 causes: 8 open, 2 full and 4 done, 2 of them remote, of all three kinds. Cause dates are counted from the day the world starts, so open causes are always ahead and done ones behind.

## The World Map

`/world` shows where the company gives back. Cities with an institution or a cause stand out; the rest stay a faint background. A ring means causes there need help (open or full), a star means causes done there, and a city can show both; the legend explains them. Choosing a city (click, tap, or Tab and Enter) opens its institutions and their causes there, each with its state and how many support it (and what a done one achieved), then the local time. A cause links to `/square?cause=<id>`, an institution to `/institutions?institution=<id>`; a city with no causes links to the Square to propose one. Remote causes are linked above the map. The map only shows and links: it does not support or propose anything.

The totals at the top (causes done, people who supported a cause, institutions helped and cities reached) are labelled as sample figures: they come from the sample data plus what you do in your browser. A person counts once however many causes they supported, and a full cause is still in progress, not done (`givingTotals` in `src/pages/world/map.ts`). Cities that are close together are nudged apart on the map so no mark hides another.

## What is saved in the browser

One localStorage entry, `agora-profile`:

- `me`: my name, avatar and city.
- `actions`: the causes and institutions I proposed, and my supports, stops and done marks, in order.

On load the world starts fresh and my actions are applied again over it, so everything I did is there after a reload. "Start over" clears both, and the world starts again without them. Profiles saved by earlier versions open without onboarding: only their name, avatar and city are kept.

## The shared world

Every screen reads the same simulated world, so the Square, the Map and the ticker always agree. Types are in `src/world/types.ts`.

- **Company**: `COMPANY_NAME` in `src/world/company.ts`. Everyone in the data is a coworker at this one company.
- **Catalogues** (`src/world/catalog.ts`): `HELPED` and `HELP_KINDS` (each `{ id, label, emoji }`, kinds with a `description`), and `AVATAR_FACES` / `AVATAR_COLORS` for building an `AvatarSpec`.
- **Mock data** (`src/world/data/`): 60 coworkers (`{ id, name, avatar, cityId }`) and 41 cities on every continent, plus the institutions and causes above.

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
| `institutions: Institution[]`, `causes: Cause[]` | as above; change them only with the four actions |
| `events: ActivityEvent[]` | newest first, capped at 50; each is `{ id, at, type: 'support', personId, causeId }`; `id` increases, so "new since" checks can compare ids |
| `clock` | simulation time (ms epoch); runs `speed` times faster than real time |
| `paused`, `speed`, `seed` | `setPaused(b)`, `setSpeed(n)`, `reseed(n, now?)` (restarts the world and applies my actions again; the same seed and the same actions replay the same support) |
| `me: MyProfile \| null`, `actions` | `setProfile`, `resetProfile()`; saved as above |

At normal speed a coworker supports a cause every 45 s to 3 min, and city counts drift every 3 s. The simulation core is pure (`src/world/engine.ts`: `createSim(seed, now)`, `advance(state, ms)`, `apply(state, action)`); `startSimulation()` ticks it once a second.
