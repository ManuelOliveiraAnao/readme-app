# README — Frontend Skeleton: Detailed Build Plan

Elaboration of **Step 0.3** from [04-DEVELOPMENT-PLAN.md](04-DEVELOPMENT-PLAN.md).
Owner: **Member D**. Target: end of Week 1. Estimated effort: 2–3 working days.

The skeleton's job is to make every later frontend task a *fill-in-the-blank* exercise:
routing, layout, styling conventions, API access, and auth plumbing all exist and have one
obvious way to be used. B and C should never make a frontend architecture decision —
only build pages inside this frame.

---

## Step 1 — Project initialization (~30 min)

```bash
cd frontend
npm create vite@latest . -- --template react
npm install react-router-dom
npm install -D vite-plugin-pwa
```

Decisions locked here (record in `docs/contracts.md`):
- **JavaScript, not TypeScript** — unless all 4 members already know TS, the type-wrangling
  tax outweighs the safety on an 8-week project. (If the team votes TS, decide *now*;
  converting later is the worst of both worlds.)
- **Plain CSS with custom properties** (design tokens) — no Tailwind/styled-components
  unless everyone already knows them. Fewer things to learn, and the PPTX visual identity
  is easy to express as tokens.
- **No state library** (Redux/Zustand). React context covers auth + toasts; everything
  else is server state fetched per page. Add a library only if pain appears — it won't.

**Done when**: `npm run dev` serves the Vite starter; committed as the first frontend PR.

---

## Step 2 — Folder structure (~30 min)

Create the skeleton tree with placeholder files so imports never need restructuring later:

```
frontend/src/
├── api/
│   ├── client.js          # fetch wrapper (Step 5)
│   ├── auth.js            # one module per backend resource area —
│   ├── users.js           #   B and C add functions to "their" module,
│   ├── activities.js      #   nobody edits client.js
│   ├── books.js
│   ├── exchanges.js
│   ├── chat.js
│   └── game.js
├── auth/
│   ├── AuthContext.jsx    # token + user state (Step 6)
│   ├── RequireAuth.jsx    # route guard
│   └── RequireRole.jsx    # role-gated guard
├── components/            # shared, documented components (Step 7)
│   ├── Button.jsx  Input.jsx  Select.jsx  Card.jsx
│   ├── StarRating.jsx  UserBadge.jsx  MapPicker.jsx (stub)
│   ├── Toast.jsx  Spinner.jsx  EmptyState.jsx  ConfirmDialog.jsx
├── layout/
│   ├── AppLayout.jsx      # header + nav + <Outlet/> (Step 4)
│   └── NavBar.jsx
├── pages/                 # one folder per area = one owner per folder
│   ├── auth/              # Login, Register, Recover            → A's pages, D builds in Phase 1
│   ├── home/              # Home/dashboard                      → D
│   ├── activities/        # Catalog, Detail, CreateWizard       → B
│   ├── map/               # MapPage                             → D
│   ├── books/             # MyBooks, BookDetail                 → C
│   ├── exchange/          # Marketplace, MyListings, Offers     → C
│   ├── profile/           # Profile, AvatarCustomizer           → A / C
│   └── admin/             # UserManagement                      → A
├── styles/
│   ├── tokens.css         # design tokens (Step 3)
│   └── base.css           # reset + element defaults
├── App.jsx                # router (Step 4)
└── main.jsx
```

The mapping *pages-folder → owner* mirrors the work division: ownership is visible in the
file tree, and PR review routing (D reviews frontend) stays trivial.

**Done when**: tree exists, every page exports a stub component rendering its own name.

---

## Step 3 — Design tokens & base styles (~half day)

Translate the pitch deck's warm visual identity into `tokens.css` once, so every page is
on-brand automatically:

```css
:root {
  /* palette — warm, from the pitch deck */
  --color-primary: #B85042;        /* terracotta */
  --color-primary-dark: #8f3d33;
  --color-surface: #E7E8D1;        /* sand */
  --color-accent: #A7BEAE;         /* sage */
  --color-text: #2b2b2b;
  --color-text-muted: #6b6b6b;
  --color-danger: #c0392b;
  --color-success: #2e7d4f;

  /* spacing scale — only these values, ever */
  --space-1: 4px;  --space-2: 8px;  --space-3: 16px;
  --space-4: 24px; --space-5: 40px;

  /* type */
  --font-body: 'Georgia', serif;        /* or pairing chosen by team */
  --font-ui: system-ui, sans-serif;
  --text-sm: 0.875rem; --text-base: 1rem; --text-lg: 1.25rem; --text-xl: 1.75rem;

  /* misc */
  --radius: 10px;
  --shadow: 0 2px 8px rgb(0 0 0 / 0.08);
}
```

`base.css`: minimal reset, body defaults, focus-visible outlines, and **mobile-first**
defaults (the demo will be on a phone for barcode/QR — design for 390px width first,
widen with `@media (min-width: 768px)`).

Rule for B and C: *no hex codes or px values in page CSS* — tokens only. D enforces in review.

**Done when**: a style-guide page (`/dev/styleguide`, dev-only route) renders all tokens,
buttons, inputs, and cards in one screen — this page doubles as the visual review target.

---

## Step 4 — Routing & app shell (~half day)

`App.jsx` with React Router, all routes declared up front:

```jsx
<Routes>
  {/* public */}
  <Route path="/login" element={<Login/>} />
  <Route path="/register" element={<Register/>} />
  <Route path="/recover" element={<Recover/>} />

  {/* authenticated, inside the shell */}
  <Route element={<RequireAuth><AppLayout/></RequireAuth>}>
    <Route path="/" element={<Home/>} />
    <Route path="/events" element={<Catalog/>} />
    <Route path="/events/new" element={<CreateWizard/>} />
    <Route path="/events/:id" element={<EventDetail/>} />
    <Route path="/map" element={<MapPage/>} />
    <Route path="/books" element={<MyBooks/>} />
    <Route path="/exchange" element={<Marketplace/>} />
    <Route path="/exchange/offers" element={<Offers/>} />
    <Route path="/profile/:id" element={<Profile/>} />
    <Route path="/admin" element={
      <RequireRole role="SYSADMIN"><UserManagement/></RequireRole>} />
  </Route>
  <Route path="*" element={<NotFound/>} />
</Routes>
```

`AppLayout`: header with logo (from the deck) + `NavBar` + `<Outlet/>` + toast container.
`NavBar` is **role-aware** (reads AuthContext): Admin link only for SYSADMIN, "Create
lecture/roundtable" entry only for ACTIVITY_MANAGER, moderation affordances for
BACK_OFFICER appear later inside chat. Mobile: bottom tab bar (Home / Events / Map /
Books / Profile); desktop: top nav. One component, CSS switches layout.

**Done when**: every route renders its stub inside the shell; nav highlights the active
section; guards redirect to `/login` (they pass everyone through until Phase 1 wires real auth).

---

## Step 5 — API client (~2 h)

`api/client.js` — the **only** place `fetch` is called:

```js
const BASE = import.meta.env.VITE_API_BASE ?? '/rest';
let token = localStorage.getItem('token');
export const setToken = t => { token = t;
  t ? localStorage.setItem('token', t) : localStorage.removeItem('token'); };

export async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {            // expired/invalid token → central handling
    setToken(null);
    window.location.assign('/login?expired=1');
    return;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ApiError(res.status, err.error ?? 'Unexpected error');
  }
  return res.status === 204 ? null : res.json();
}
export const get  = p => request('GET', p);
export const post = (p, b) => request('POST', p, b);
export const put  = (p, b) => request('PUT', p, b);
export const del  = p => request('DELETE', p);
```

Area modules stay one-liners, e.g. `api/activities.js`:
```js
import { get, post } from './client';
export const listActivities = qs => get(`/activities?${qs}`);
export const createActivity = data => post('/activities', data);
```

Dev proxy in `vite.config.js` so cookies/CORS never come up locally:
```js
server: { proxy: { '/rest': 'http://localhost:8080' } }
```

**Done when**: a stub page calls `GET /rest/ping` through the client against the local
backend and renders the response; a forced 401 redirects to login.

---

## Step 6 — Auth plumbing (context + guards) (~2 h)

Built now with the *shape* final, even though real endpoints arrive in Phase 1 — this is
exactly the "auth context" integration contract from doc 03 §5.

- `AuthContext` holds `{ user: { userId, username, role } | null }`, exposes
  `login(credentials)`, `logout()`, restores session from `localStorage` on load.
- `RequireAuth`: no user → `<Navigate to="/login" state={{from}}/>`; after login, return to `from`.
- `RequireRole role="X"`: wrong role → render a 403 page (don't hide the route silently —
  easier to debug RBAC during the security pass).
- `useAuth()` hook is the only way pages read the caller — B and C never touch
  localStorage or the token.

**Done when**: a fake `login()` (hardcoded user until Phase 1) drives the full flow:
guard redirect → login → land back on the original page → role-aware nav updates → logout.

---

## Step 7 — Shared components v1 (~1 day)

The contract deliverable B and C build against (doc 04, step 1.6). For each: props
documented in a comment header + an entry on the style-guide page.

| Component | Skeleton scope (Week 1) | Grows later into |
|-----------|------------------------|------------------|
| `Button`, `Input`, `Select`, `Card` | Fully working, token-styled | — |
| `Toast` (+ `useToast()`) | Working: success/error, auto-dismiss | — |
| `Spinner`, `EmptyState` | Working | — |
| `ConfirmDialog` | Working (destructive actions need it) | — |
| `StarRating` | Display + input mode, 0–5 | — |
| `UserBadge` | Username + initials circle | Avatar render (Phase 4) |
| `MapPicker` | **Stub**: text inputs for lat/lng behind the real props contract `value={{lat,lng,label}} onChange={...}` | Real map pin-drop (Phase 3) |

The `MapPicker` stub matters: B's event wizard and C's offer-accept integrate it in
Phase 2 against the final props; in Phase 3 D swaps the internals and **no caller changes**.

**Done when**: every component renders on the style-guide page; `StarRating` and `Toast`
have a quick interaction test (Vitest + Testing Library — set up the harness now, with CI
running `npm test`, so a test culture exists before pages do).

---

## Step 8 — PWA configuration (~2 h)

```js
// vite.config.js
VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'README — Book Community', short_name: 'README',
    theme_color: '#B85042', background_color: '#E7E8D1',
    display: 'standalone', start_url: '/',
    icons: [ /* 192 + 512 px from the pitch-deck logo */ ],
  },
  workbox: { navigateFallbackDenylist: [/^\/rest\//] },  // never cache the API
})
```

Keep offline scope minimal: precache the app shell only. **Do not** cache `/rest/*`
responses — stale data bugs cost more than offline support is worth here. The PWA's real
value is home-screen install + camera access in a standalone window for the demo.

**Done when**: deployed app passes the Lighthouse "installable" audit; "Add to Home
Screen" works on an actual Android/iPhone and opens without browser chrome.

---

## Step 9 — Deployment integration (~2 h, with A)

1. `npm run build` → copy `dist/` into the backend's static resources
   (`backend/src/main/webapp/`), scripted in the root `package.json` / Maven.
2. App Engine routing: `/rest/*` → Jersey servlet; everything else → static files with an
   **SPA fallback** to `index.html` (deep links like `/events/42` must work on refresh).
3. CI builds the frontend on every PR (lint + test + build); deploy job runs the copy step.

**Done when**: the deployed URL serves the shell, deep-link refresh works, `/rest/ping`
responds — this is Phase 0's overall exit check.

---

## Step 10 — Handoff (~1 h)

Write `frontend/README.md` for B and C — one page, not more:
- run/dev commands and the proxy assumption
- "adding a page" recipe: create under your `pages/` folder → add route → add nav entry
- "calling the API" recipe: add a function to your `api/` module, never import `client` raw
- token/CSS rules and where the style-guide page is
- list of shared components with one-line usage each

Then a 30-minute walkthrough at the Week-1 sync.

**Done when**: B or C adds a throwaway page end-to-end (route + API call + token-styled
card) in under 15 minutes without asking D anything. That's the skeleton's acceptance test.

---

## Schedule & checklist

| Day (Week 1) | Steps |
|--------------|-------|
| 1 | 1 init · 2 structure · start 3 tokens |
| 2 | 3 finish · 4 routing/shell |
| 3 | 5 API client · 6 auth plumbing |
| 4 | 7 components + test harness |
| 5 | 8 PWA · 9 deploy (pair with A) · 10 handoff |

```
[ ] Vite app boots, first PR merged          [ ] api client + 401 handling + proxy
[ ] folder tree with stub pages              [ ] AuthContext + guards (fake login)
[ ] tokens.css + base.css + styleguide page  [ ] shared components v1 on styleguide
[ ] all routes render in shell, role nav     [ ] Vitest harness in CI
[ ] PWA installable on a real phone          [ ] deployed: SPA fallback + /rest/ping
[ ] frontend/README.md + walkthrough done    [ ] acceptance: B/C add a page in <15 min
```
