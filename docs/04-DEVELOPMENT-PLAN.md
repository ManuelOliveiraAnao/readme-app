# README — Step-by-Step Development Plan

Companion to [03-WORK-DIVISION.md](03-WORK-DIVISION.md). That doc says *who* owns what;
this one says *what to do, in what order*. Every step has an owner (A/B/C/D), its
dependencies, and a "done when" check so progress is unambiguous.

Phases are sequential; steps inside a phase run **in parallel** unless a dependency says
otherwise. The plan assumes ~8 weeks; the phase boundaries are the milestones from doc 03.

---

## Phase 0 — Project Setup (Week 1)

> Goal: everyone can clone, run, and deploy. Nothing feature-related yet.

### Step 0.1 — GCP project bootstrap — **A**
1. Create GCP project `readme-bookworms`, region `europe-west1`.
2. Enable: App Engine, Firestore (**native mode** — this cannot be changed later, double-check
   before clicking), Cloud Storage, Maps JavaScript API.
3. Create the Storage bucket; set public-read on `avatars/` and `covers/` prefixes.
4. Create a browser-restricted Maps API key; set billing alert at €5.
5. Add all 4 members as project editors.

**Done when**: every member can open Firestore console and run `gcloud app deploy` on a hello-world.

### Step 0.2 — Repository & CI — **A**
1. Create GitHub repo with the layout from doc 02 §5 (`backend/`, `frontend/`, `docs/`).
2. Backend skeleton: Maven + Jersey + one `GET /rest/ping` resource, deployable to App Engine.
3. GitHub Actions: on PR → `mvn test` + `npm run build`; on merge to `main` → optional auto-deploy.
4. Branch protection on `main`: PR + 1 review + green CI required.

**Done when**: a PR with a failing test cannot be merged; `main` deploys and `/rest/ping` answers.

### Step 0.3 — Frontend skeleton — **D**
1. Vite + React + router; PWA plugin configured (manifest, icons — reuse the pitch-deck logo).
2. Page shells with placeholder content: Login, Register, Home, Events, Map, My Books,
   Exchange, Profile, Admin.
3. API client wrapper: base URL config, JSON helpers, token injection point (empty for now).
4. Dev proxy: `/rest/*` → `localhost:8080`.

**Done when**: `npm run dev` shows the routed shell; build output is served by App Engine.

### Step 0.4 — Contracts workshop — **all 4, together**
One sitting (~2h). Write into `docs/contracts.md`:
1. Error envelope + status code conventions (mirror doc 01 §4).
2. The five integration contracts from doc 03 §5 — exact JSON, exact method signatures:
   auth context, `GameService.award()`, geo `location` shape, `isParticipant()`, shared components list.
3. Firestore collection names + field names from doc 01 §3 — B records this as schema owner.

**Done when**: `docs/contracts.md` is merged and every later PR that deviates from it must update it first.

### Step 0.5 — Firestore emulator workflow — **A**
1. Document the local loop: emulator start command, env var the backend reads to switch
   between emulator and real Firestore.
2. Seed script: creates one user of each role + a couple of fake events (everyone needs
   test data constantly — this pays for itself many times over).

**Done when**: `seed.sh`/`seed.ps1` runs and a teammate can log in locally as any role.

---

## Phase 1 — Authentication & Authorization (Week 2) — *hard deadline*

> Goal: M1. Everything in later phases hides behind this. A owns all backend steps;
> D owns the frontend ones. B and C use this week to spike their areas (read API docs,
> prototype the barcode scanner and Open Library calls against the contracts).

### Step 1.1 — Entities & password handling — **A**
1. `users/{userId}` and `tokens/{tokenId}` exactly per doc 01 §3.
2. PBKDF2 hashing util (salt per user, ≥100k iterations) + unit tests.
3. Password strength validator (length + character classes → WEAK/MEDIUM/STRONG) as a pure
   function — **the same rules the frontend meter shows**, so write it from the contract.

### Step 1.2 — Auth endpoints — **A** *(needs 1.1)*
1. `POST /rest/auth/register` — validates everything server-side (strength included),
   rejects duplicate username/email, creates END_USER.
2. `POST /rest/auth/login` → token document (2h expiry) → `{ token, role, userId }`.
3. `DELETE /rest/auth/logout` — deletes the token.
4. `POST /rest/auth/recover` + `/recover/confirm` — one-time code, sets password,
   invalidates **all** of that user's tokens.
5. Integration tests for every endpoint against the emulator (happy + failure paths).

### Step 1.3 — Filters (the contract everyone consumes) — **A** *(needs 1.2)*
1. `AuthenticationFilter`: reads `Authorization: Bearer`, loads token, checks expiry,
   re-reads the user doc (role revocation must bite immediately), puts `{userId, role}`
   into the request `SecurityContext`. Missing/expired token → 401.
2. `AuthorizationFilter` + `@RolesAllowed`: wrong role → 403.
3. Test matrix: one protected dummy endpoint × {no token, expired, wrong role, right role}.

### Step 1.4 — User profile & admin endpoints — **A** *(needs 1.3)*
1. `GET/PUT /rest/users/{id}` with visibility rules (private profile → username + avatar only).
2. `PUT /rest/users/{id}/role` and `/state` — SysAdmin only.

### Step 1.5 — Auth frontend — **D** *(needs 1.2 deployed; can start against mocks)*
1. Register page with **live strength meter** (same rules as 1.1's validator).
2. Login, logout, recovery flow pages.
3. Token storage + injection in the API client; route guards (redirect to login);
   role-aware nav (admin link only for SysAdmin, etc.).

### Step 1.6 — Shared components v1 — **D**
`<StarRating>`, `<UserBadge>`, `<MapPicker>` (stub returning fixed coords for now),
form primitives. Published and documented so B/C build pages with them in Phase 2.

**Phase 1 exit (M1)**: on the *deployed* app — register, log in, recover password, see
role-gated nav; seeded SysAdmin can change a user's role and it takes effect on next request.

---

## Phase 2 — Core Feature Verticals (Weeks 3–4)

> Goal: M2. The four areas land in parallel. Each step = entities → service + tests →
> resource → frontend page, in that order (services first keeps logic testable).

### Step 2.1 — Activities backend — **B**
1. `activities/{id}` entity with the full attribute set (doc 01 §3) incl. `location` per the
   geo contract.
2. `ActivityService.create()` with per-type validation:
   READING_SESSION (any user) / LECTURE (manager + lecturer + topic) /
   ROUNDTABLE (manager + book). All types: location, dateTime, maxParticipants required.
3. Update/cancel (organizer or SysAdmin), get, list.
4. Enrolment: capacity check, visibility check (invite-only → invited list), `participants`.
5. Catalog filters: topic + date via Firestore queries; distance via D's haversine util
   over the candidate set.
6. `isParticipant(activityId, userId)` exposed per contract — D's chat depends on it.

### Step 2.2 — Activities frontend — **B** *(needs 2.1 + D's components)*
1. Creation wizard — form adapts to type; type options adapt to caller's role.
2. Catalog page: filter bar (topic / date range / "within X km"), card list.
3. Event detail: full info, enrol/leave button with capacity & visibility states.

### Step 2.3 — Books & read list — **C**
1. `GET /rest/books/lookup/{isbn}`: call Open Library, map to `books/{isbn}`, cache, return.
   Fallback message when ISBN unknown (manual title entry).
2. Read list: `POST /rest/books/read`, list endpoint, rating update (0–5 + comment) which
   also maintains the book's `avgRating`/`ratingCount`.
3. Community reviews: post + list per book.

### Step 2.4 — Exchange state machine — **C**
1. `exchangeListings` CRUD (status AVAILABLE/RESERVED/TRADED).
2. Offers: create (must reference one of the offerer's own listings), accept (→ both
   listings RESERVED, meeting point required per geo contract), decline, complete
   (→ TRADED, both sides confirmed).
3. Service-level tests for every legal and illegal transition — this is the most
   bug-prone logic in the project; test it before any UI exists.

### Step 2.5 — Books & exchange frontend — **C** *(needs 2.3, 2.4)*
1. My Books page: barcode scanner (`html5-qrcode`) → lookup → confirm → read list;
   manual-entry fallback; rate/review with `<StarRating>`.
2. Marketplace: browse listings, my listings, make offer (pick from my list),
   incoming/outgoing offers with accept (opens `<MapPicker>` for the swap pin) /
   decline / complete.
3. **Test the scanner on a real phone against the deployed app** — camera permissions
   behave differently than on desktop; don't discover this in week 7.

### Step 2.6 — Chat backend + realtime — **D** *(needs B's `isParticipant`)*
1. `POST /rest/chat/{activityId}` — membership check, store message, count toward
   chat-coins (rate-limited counter; actual award wired in Phase 4).
2. Moderation: `DELETE` (flag `deleted: true`) + mute — Back Officer / SysAdmin only.
3. Firestore security rules: client SDK may **read** `activities/*/chat` only; all
   writes denied. Deploy and verify rules with the rules emulator.
4. Chat UI: realtime listener, deleted-message filtering, send box, moderation
   controls visible only to Back Officer/SysAdmin.

### Step 2.7 — Admin panel — **A**
User search/list, role change, suspend/reactivate, delete — over the 1.4 endpoints.

**Phase 2 exit (M2)**: on the deployed app — a Manager creates a roundtable; an End User
finds it via filters and enrols; two users complete a full exchange (list → offer →
accept → complete); a user scans a real book and rates it; event members chat live and a
Back Officer deletes a message.

---

## Phase 3 — Map & Cross-Area Integration (Week 5)

> Goal: M3. The features stop being islands.

### Step 3.1 — Map page — **D**
1. Google Maps JS API; two toggleable layers: **events** (from B's list endpoint) and
   **swap listings** (from C's, where the lister set a pickup pin).
2. Pin popups: summary + link to detail + *Open in Google Maps* / *Open in Waze* deep links.
3. Real `<MapPicker>` replaces the Phase 1 stub — used by C (swap meeting point) and
   B (event location on creation). Includes "use my address" option per the brief.

### Step 3.2 — Distance filtering end-to-end — **B + D**
"Near me" in the catalog: browser geolocation → lat/lng/radius params → B's endpoint
filters with D's haversine util. Same pattern on exchange listings (**C** consumes).

### Step 3.3 — Integration fixes — **all**
Wire every seam discovered broken in M2 demo; reconcile any contract drift
(update `docs/contracts.md`, B arbitrates schema disputes).

**Phase 3 exit (M3)**: from the map, reach any event and any swap; create an event by
dropping a pin; accept an offer by dropping a pin; "events within 5 km" returns correct results.

---

## Phase 4 — Gamification & Polish Features (Week 6)

> Goal: M4. Coins flow from every trigger; barcode flow is phone-proven.

### Step 4.1 — GameService core — **C**
1. `award(userId, reason, refId)` — transactional, **idempotent on (reason, refId)**
   (a `coinTransactions` doc id derived from them makes replays no-ops).
2. Wallet endpoint; transaction history.
3. Unit tests: double-award attempts, concurrent awards.

### Step 4.2 — Wiring the triggers — *(needs 4.1)*
| Trigger | Wires into | Owner |
|---|---|---|
| QR attendance scan (`/attend` validates `attendanceCode`) | B's activities | **B** |
| Log a read book | C's read list | **C** |
| Chat activity (rate-limited counter from 2.6) | D's chat | **D** |
| Completed trade (+ milestone unlocks at N trades) | C's exchange | **C** |

### Step 4.3 — Avatar shop — **C**
Seed `avatarItems`; buy endpoint (transactional coin deduction); avatar customiser UI;
`<UserBadge>` renders the configured avatar everywhere.

### Step 4.4 — QR attendance UX — **B**
Organizer view shows the event QR (encode `activityId:attendanceCode`); attendee scans it
with the existing scanner component → `/attend` → coin toast.

**Phase 4 exit (M4)**: attend an event by QR, log a book, chat, and complete a trade —
wallet shows exactly one award per action (repeat the QR scan: balance unchanged);
buy an avatar item and see it on your profile and in chat.

---

## Phase 5 — Hardening (Week 7)

> Goal: nothing embarrassing left. **No new features past this point.**

### Step 5.1 — Security pass — **A leads**
- RBAC matrix (doc 01 §3) verified cell-by-cell with the four seeded role accounts.
- Token expiry + post-password-change invalidation verified.
- Private profiles leak nothing beyond username + avatar (check **every** endpoint that
  embeds user data: reviews, chat, participants, offers).
- Firestore rules re-tested: client SDK cannot read users/tokens/offers, cannot write anything.

### Step 5.2 — QA sweep — **C leads, all execute**
Full E2E checklist (the M2–M4 exit scenarios) on the deployed app, desktop + phone.
Every bug → GitHub issue → fixed → re-run the affected scenario.

### Step 5.3 — UX & resilience polish — **D leads**
Empty states, loading states, error toasts (no raw 500s reaching the user), form
validation messages, mobile layout pass on the five busiest pages.

### Step 5.4 — Data & demo prep — **B**
Demo dataset: believable books, events of all three types, users of all roles —
scripted so it can be reseeded in one command (demos *will* be re-run).

---

## Phase 6 — Delivery (Week 8)

### Step 6.1 — Report — **all** (each writes their own area; A assembles + intro/conclusion)
Architecture (lift from doc 01), what was implemented vs. the brief (traceability table
from README.md), per-member contribution statement, known limitations.

### Step 6.2 — Demo script — **C** (QA hat)
~10-minute storyline touching every requirement: register (show strength meter) → role
tour → create roundtable → enrol via map → chat + moderation → exchange flow with pin →
barcode + rating → QR attendance → wallet/avatar. Each member drives their own area.

### Step 6.3 — Freeze — **A**
Final deploy; tag `v1.0`; **stop merging**. Verify the deployed version against the demo
script one last time on a phone and a laptop.

### Step 6.4 — Discussion prep — **all**
Each member writes 5 likely questions about their area + answers; one round-robin session
where everyone explains a module they *didn't* write (per doc 03 §6).

---

## Dependency cheat-sheet

```
0.1 ─→ 0.2 ─→ everything
0.4 (contracts) ─→ all Phase 2 work in parallel
1.1 → 1.2 → 1.3 ─→ every protected endpoint (B, C, D Phase 2)
1.6 (components) ─→ 2.2, 2.5 frontends
2.1 (isParticipant) ─→ 2.6 (chat)
2.4 (accept flow) ─→ 3.1 (MapPicker integration)
2.1 + 2.4 + 2.6 ─→ 4.2 (coin triggers)
4.1 ─→ 4.2 → 4.3
```

## Standing rules while executing

- **Services before resources before UI** in every step — logic gets tests, HTTP stays thin.
- **Deploy at least weekly**; demos happen on the deployed app, never localhost.
- A step is *done* only when its "done when"/exit check passes **and** its tests are in CI.
- Falling behind? Apply the scope-cut order from doc 03 §4 — at the *phase* boundary,
  not mid-step, and record the cut in the report's limitations section.
