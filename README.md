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

Add `?demo` to any address to record a video where every take is the same: https://uberacyjr.github.io/agora-app/?demo (or http://localhost:5173/agora-app/?demo). It uses a fixed seed and hour and runs at 5x, so the same coworkers support the same causes at the same moments, and the World Map's counter climbs the same way. Without a profile you go through onboarding first, and the world starts over when you enter. To record another take, reload the page; to include onboarding again, press "Start over". Keep the tab in front: browsers slow down the timers of hidden tabs. The settings are in `src/touches/demo.ts`.

### Deploy to GitHub Pages

1. Once, in the repository on GitHub: Settings → Pages → Build and deployment → Source: "GitHub Actions".
2. Push or merge to `main`. `.github/workflows/deploy.yml` builds and deploys; follow it in the Actions tab (it can also be started there by hand with "Run workflow").
3. Open https://uberacyjr.github.io/agora-app/.

The app is served as the project site under `/agora-app/` (`base` in `vite.config.ts`, router `basename` from `import.meta.env.BASE_URL`). Pages has no SPA fallback, so the build copies `index.html` to `welcome.html`, `square.html`, `office.html` (old links to the Office, which now lead to the Square) and `world.html`, which Pages serves at `/agora-app/square` and so on, and to `404.html` for any other address. A new route needs its copy too (`build` in `package.json`), or it opens with a 404 status.

The link preview shown by chat apps is in `index.html`, with absolute addresses; its image is `public/preview.jpg` (1200×630).

## Layout

- `src/theme/tokens.css`: design tokens (palette, fonts, type scale, spacing, radii, shadows). Use the CSS variables, not raw hex.
- `src/ui/`: shared primitives: `Button`, `Card`, `Chip`, `Avatar`, `Drawer`, `ToastContainer` + `toast()`, `TopNav`, `Footer`.
- `src/pages/<route>/`: one folder per route (`welcome`, `square`, `world`, `styleguide`). Each screen's work stays in its own folder.
- `src/touches/`: the activity ticker and the demo settings, shared by the Square and the World Map.
- `src/world/`: the shared world, below.

Routes: `/welcome`, `/square`, `/world` (and `/styleguide`). `/office` redirects to `/square`. Without a stored profile, every route except `/styleguide` redirects to `/welcome`; with one, `/` and `/welcome` go to `/square`. Onboarding asks for a name, an avatar and a city.

## The Square: the board of causes

The Square is the company's one board of causes: what institutions need, and who supports each one. The top says so in a sentence and offers "Propose a cause"; the board and the form both say that institutions and causes are samples, and that what you add is visible only in your browser.

- **Board**: open causes first, closest date at the top; full and done ones apart below (full by date, then done, most recent first). Each card shows the title, the institution and who it helps, the place, the date, the kind of help, how many support it out of how many are needed, and a few supporters' faces. Filters: kind of help, who they help, and place (anywhere, my city, remote); when no open cause matches, the board offers to clear the filters or propose one.
- **Detail** (a drawer): the description, the institution with a link to `/institutions?institution=<id>`, everyone who supports it, and what I can do now: support it or stop supporting it; a full or done cause says why it takes no more support. Whoever proposed a cause can mark it as done with one line on what it achieved; it then shows that line and a thank-you to its supporters. Supporting and finishing play a short burst of emoji, left out when reduced motion is on.
- **Propose** (a drawer): the institution, from the list or a new one with its name, who it helps and its city; then title, what is needed, kind of help, city or remote, day and people (2 to 50). Each field says what to fix beside it, and "Fill in an example" fills it in one click. The new cause opens at once with me as its first supporter, and a simulated coworker joins it within about 10 seconds (if it has a place to spare: coworkers never take the last one). A new institution is in the list for the next proposal.

The logic (filters, order, the form's checks) is in `src/pages/square/board.ts`, with its tests.

The address says what is open, so it survives a reload and can be shared (other parameters, like `?demo`, stay):

- `/square?cause=<id>`: that cause's detail; an unknown id shows the board with a short notice.
- `/square?propose`: the form; `/square?propose=<institution id>` with that institution chosen. An unknown id shows the board.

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
| Propose | `proposeCause(cause, institution)` | `institution` is an existing institution's id, or a new one given by `{ name, helps, cityId }` (a catalogue city). Returns the new cause's id; I am its proposer and it starts open with no supporters (the Square then supports it for me). |
| Support | `supportCause(causeId)` | Only an open cause, and only once per person. The last place makes it full. |
| Stop supporting | `stopSupporting(causeId)` | Only a cause I support that is not done. A full cause becomes open again. |
| Mark done | `markDone(causeId, achieved)` | Only the person who proposed it, and only once. A done cause accepts no one and no one leaves it. |

An action that is not allowed changes nothing.

Simulated coworkers now and then support an open cause, which shows in the recent activity. They never take a cause's last place: that one is left for people. A cause I propose gets its first coworker within 10 seconds of simulation time, if it has a place to spare.

### Sample data

`src/world/data/giving.ts`: 8 institutions in 8 cities on 5 continents, helping each of the six groups, and 14 causes: 8 open, 2 full and 4 done, 2 of them remote, of all three kinds. Cause dates are counted from the day the world starts, so open causes are always ahead and done ones behind.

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
