# agora-app

Agora: a cozy virtual square for one company's remote employees, who sign up themselves. Everyone in the square and on the map is a coworker, shown as an avatar with a live status. Front-end only: the people, cities and liveness are simulated.

## Run it

Needs Node 20+.

```sh
npm install
npm run dev        # http://localhost:5173/agora-app/
npm run build      # production build in dist/ (also writes dist/404.html, see below)
npm run preview    # serves dist/ at http://localhost:4173/agora-app/
npm run typecheck
npm run lint
npm test           # unit tests (tenure rule, mock data, simulation)
```

`/styleguide` shows the palette, type, primitives, statuses, hobbies, tenure badges and a debug panel for the simulation (pause, 1x/10x, seed, reset profile).

### Demo mode

Add `?demo` to any address to record a video where every take is the same: https://uberacyjr.github.io/agora-app/?demo (or http://localhost:5173/agora-app/?demo). It uses a fixed seed and hour, runs at 5x, and plays this script from the moment you are in the square:

| Second | |
| --- | --- |
| 4 | Sofía walks into the Café (in the Office, to the coffee machine) |
| 9 | Sofía waves at you |
| 20–35 | The World Map's counter climbs by about 700 people (open the map before this) |
| 38 | A wellbeing nudge appears |

Without a profile you go through onboarding first and the script starts when you enter the square. To record another take, reload the page; to include onboarding again, press "Start over". Demo mode stays on while `?demo` is in the address, also between the Square, the Office and the World Map. Keep the tab in front: browsers slow down the timers of hidden tabs. The script is in `src/touches/demo.ts`.

### Deploy to GitHub Pages

1. Once, in the repository on GitHub: Settings → Pages → Build and deployment → Source: "GitHub Actions".
2. Push or merge to `main`. `.github/workflows/deploy.yml` builds and deploys; follow it in the Actions tab (it can also be started there by hand with "Run workflow").
3. Open https://uberacyjr.github.io/agora-app/.

The app is served as the project site under `/agora-app/` (`base` in `vite.config.ts`, router `basename` from `import.meta.env.BASE_URL`). Pages has no SPA fallback, so the build copies `index.html` to `welcome.html`, `square.html`, `office.html` and `world.html`, which Pages serves at `/agora-app/square` and so on, and to `404.html` for any other address. A new route needs its copy too (`build` in `package.json`), or it opens with a 404 status.

The link preview shown by chat apps is in `index.html`, with absolute addresses; its image is `public/preview.jpg` (1200×630).

## Layout

- `src/theme/tokens.css`: design tokens (palette, fonts, type scale, spacing, radii, shadows). Use the CSS variables, not raw hex.
- `src/ui/`: shared primitives: `Button`, `Card`, `Chip`, `Avatar`, `StatusBubble`, `Drawer`, `ToastContainer` + `toast()`, `TenureBadge`, `TopNav`, `Footer`, and `StatusMenu` (my avatar in the header, which sets my status).
- `src/pages/<route>/`: one folder per route (`welcome`, `square`, `office`, `world`, `styleguide`). Each screen's work stays in its own folder; the Office reuses the Square's avatars, person card and olive trees, and the World Map's live number.
- `src/touches/`: reactions, wellbeing nudges, the activity ticker and the demo script, shared by the Square, the Office and the World Map.
- `src/world/`: the shared world, below.

Routes: `/welcome`, `/square`, `/office`, `/world` (and `/styleguide`). Without a stored profile, every route except `/styleguide` redirects to `/welcome`; with one, `/` and `/welcome` go to `/square`.

## The shared world

Every screen reads the same simulated world, so the Square, the Office, the Map and the ticker always agree. Types are in `src/world/types.ts`.

- **Company**: `COMPANY_NAME` in `src/world/company.ts`. Everyone in the data is a coworker at this one company.
- **Catalogues** (`src/world/catalog.ts`): `HOBBIES` (24, each `{ id, label, emoji }`), `STATUSES` (each `{ id, label, emoji, description, zones }`), `ZONES` (each `{ id, label, description, emoji }`), `MOODS`, and `AVATAR_FACES` / `AVATAR_COLORS` for building an `AvatarSpec`.
- **Status**: everyone, me included, has one of five statuses, and it alone decides where they are. It is about presence and wellbeing, never a judgement of someone's work.

  | id | status | place in the Square (`zone`) | place in the Office |
  | --- | --- | --- | --- |
  | `working` | 💻 Working | `focus-hall` | at their desk |
  | `busy` | 🎧 Busy | `focus-hall` | at their desk, with headphones on |
  | `coffee` | ☕ Coffee | `cafe` | at the coffee machine |
  | `break` | 🌿 On a break | `garden` (default) or `hearth` | on the terrace (`garden`) or the sofas (`hearth`) |
  | `away` | 🌙 Away | `away`: not drawn | not drawn; their desk is empty, with its lamp off |

  The Office shows all 60 coworkers and me. Desks never change: they follow the order of `PEOPLE`, with my square around me (`src/pages/office/office.ts`).

  `setStatus(personId, status, zone?)` in the store is the one operation that sets it, for a coworker or for me (`ME`); `zone` only chooses between the Garden and the Hearth for a break. Never write `status` or `zone` directly. A future Slack or Teams connector would call this same operation with the status it receives. Walking in the Square (`walkTo(zone)`) goes through it too: the Focus Hall gives Working, unless I am already there as Busy.

  Someone Busy or Away always answers a coffee invite with "maybe later". While I am Busy or Away no simulated reaction reaches me, and while I am Away no nudge appears.
- **Zones**: the square has four zones; `away` is never drawn as one.

  | id | label | meaning |
  | --- | --- | --- |
  | `focus-hall` | Focus Hall | Deep, quiet work |
  | `cafe` | Café | Light chat and company |
  | `garden` | Garden | A break, a walk, fresh air |
  | `hearth` | Hearth | A break to wind down, support, end of day |
  | `away` | Away | Offline |

  At startup each of the four zones holds at least one person from my square. A new profile starts on Coffee, in the Café.
- **Tenure** (`src/world/tenure.ts`): `tenure(joined)` returns `{ months, label, tier }`, e.g. `{ label: '3 years', tier: 'bronze' }`. Tiers: `new` (New to the company 🌱) under 6 months, `olive` 6 months to under 3 years, `bronze` 3 to under 6 years, `silver` 6 to under 10 years, `gold` 10 years or more. `TENURE_TIERS` holds the labels; `<TenureBadge joined={...} />` renders them.
- **Mock data** (`src/world/data/`): 60 people and 41 cities on every continent. 24 people have `inMySquare: true`; each catalogue hobby is held by at least two of them, and the square has newcomers and a gold laurel. Join dates are stored as "months ago" so tiers hold whenever the demo runs.

### Store: `useWorld` (`src/world/store.ts`)

A zustand store. Read with a selector that returns a value as it is in the store, and derive from it in the component:

```ts
const people = useWorld((s) => s.people)
const square = people.filter((p) => p.inMySquare)
```

Don't filter or map inside the selector: it would return a new array every time, and zustand v5 then re-renders in a loop.

| Field | |
| --- | --- |
| `people: Person[]` | `status`, `zone` (follows from it), `zoneSince` (sim time entered), `mood`, `task`, `hobbies`, `joined`, `cityId`, `inMySquare` |
| `cities: City[]` | coordinates, `timezone`, `baseCount`, live `count` (follows the city's local working hours) |
| `globalCount` | sum of the city counts, in the thousands |
| `events: ActivityEvent[]` | newest first, capped at 50; `id` increases, so "new since" checks can compare ids |
| `clock` | simulation time (ms epoch); runs `speed` times faster than real time |
| `paused`, `speed`, `seed` | `setPaused(b)`, `setSpeed(n)`, `reseed(n, now?)` (restarts the world; the same seed replays the same changes) |
| `me: MyProfile \| null` | `setStatus(ME, status)`, `walkTo(zone)`, `setProfile`, `resetProfile()`; persisted in localStorage (`agora-profile`) |

Activity events (`type`): `status` (a coworker went `from` one `status` to another), `mood` (new `mood`), `reaction` (wave, coffee or cheer between `personId` and me; `toMe` tells the direction), `reply` (`accepted` or not, to my coffee invite). The last two are added with `addEvent(details)`. Each has `id`, `at` and `personId`.

At normal speed someone changes status every 5–15 s, someone changes mood every 15–40 s, and city counts drift every 3 s. The simulation core is pure (`src/world/engine.ts`: `createSim(seed, now)`, `advance(state, ms)`); `startSimulation()` in `main.tsx` ticks it once a second.
