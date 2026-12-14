# agora-app

Agora: a cozy virtual square for remote workers. Each coworker is an avatar with a live status. Front-end only: the people, cities and liveness are simulated.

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

`/styleguide` shows the palette, type, primitives, hobbies, tenure badges and a debug panel for the simulation (pause, 1x/10x, seed, reset profile).

### GitHub Pages

The app is served as the project site under `/agora-app/` (`base` in `vite.config.ts`, router `basename` from `import.meta.env.BASE_URL`). Pages has no SPA fallback, so the build copies `index.html` to `404.html`: opening or reloading `/agora-app/square` gets the app from `404.html` and the router takes over. `.github/workflows/deploy.yml` builds and deploys on every push to `main`; in the repository settings, Pages → Source must be "GitHub Actions".

## Layout

- `src/theme/tokens.css`: design tokens (palette, fonts, type scale, spacing, radii, shadows). Use the CSS variables, not raw hex.
- `src/ui/`: shared primitives: `Button`, `Card`, `Chip`, `Avatar`, `StatusBubble`, `Drawer`, `ToastContainer` + `toast()`, `TenureBadge`, `TopNav`.
- `src/pages/<route>/`: one folder per route (`welcome`, `square`, `world`, `styleguide`). Each screen's work stays in its own folder.
- `src/world/`: the shared world, below.

Routes: `/welcome`, `/square`, `/world` (and `/styleguide`). Without a stored profile, every route except `/styleguide` redirects to `/welcome`; with one, `/` and `/welcome` go to `/square`.

## The shared world

Every screen reads the same simulated world, so the Square, the Map and the ticker always agree. Types are in `src/world/types.ts`.

- **Company**: `COMPANY_NAME` in `src/world/company.ts`. Everyone in the data is a coworker at this one company.
- **Catalogues** (`src/world/catalog.ts`): `HOBBIES` (24, each `{ id, label, emoji }`), `ZONES` (`desks`, `meeting`, `cafe`, `garden`, `away`; café and garden are breaks, away is offline), `MOODS`, and `AVATAR_FACES` / `AVATAR_COLORS` for building an `AvatarSpec`.
- **Tenure** (`src/world/tenure.ts`): `tenure(joined)` returns `{ months, label, tier }`, e.g. `{ label: '3 years', tier: 'bronze' }`. Tiers: `new` (New to the company 🌱) under 6 months, `olive` 6 months to under 3 years, `bronze` 3 to under 6 years, `silver` 6 to under 10 years, `gold` 10 years or more. `TENURE_TIERS` holds the labels; `<TenureBadge joined={...} />` renders them.
- **Mock data** (`src/world/data/`): 60 people and 41 cities on every continent. 24 people have `inMySquare: true`; each catalogue hobby is held by at least two of them, and the square has newcomers and a gold laurel. Join dates are stored as "months ago" so tiers hold whenever the demo runs.

### Store: `useWorld` (`src/world/store.ts`)

A zustand store. Read with a selector, e.g. `useWorld((s) => s.people.filter((p) => p.inMySquare))`.

| Field | |
| --- | --- |
| `people: Person[]` | `zone`, `zoneSince` (sim time entered), `mood`, `task`, `hobbies`, `joined`, `cityId`, `inMySquare` |
| `cities: City[]` | coordinates, `timezone`, `baseCount`, live `count` (follows the city's local working hours) |
| `globalCount` | sum of the city counts, in the thousands |
| `events: ActivityEvent[]` | newest first, capped at 50; `id` increases, so "new since" checks can compare ids |
| `clock` | simulation time (ms epoch); runs `speed` times faster than real time |
| `paused`, `speed`, `seed` | `setPaused(b)`, `setSpeed(n)`, `reseed(n)` (restarts the world; the same seed replays the same changes) |
| `me: MyProfile \| null` | `setProfile`, `updateProfile(partial)`, `resetProfile()`; persisted in localStorage (`agora-profile`) |

Activity events (`type`): `joined` (came online from `away`), `moved` (`from` → `zone`), `break` (moved to café or garden), `mood` (new `mood`). Each has `id`, `at` and `personId`.

At normal speed someone changes zone every 6–18 s, someone changes mood every 15–40 s, and city counts drift every 3 s. The simulation core is pure (`src/world/engine.ts`: `createSim(seed, now)`, `advance(state, ms)`); `startSimulation()` in `main.tsx` ticks it once a second.
