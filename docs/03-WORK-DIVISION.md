# README — Work Division (4 People)

## 1. Principles

- **Vertical slices**: each member owns a feature area **end-to-end** — Firestore entities,
  REST endpoints, frontend pages, and tests for that area. No "backend person / frontend
  person" split: it creates bottlenecks and everyone should touch the whole stack (and be
  able to answer questions about it in the discussion).
- **One cross-cutting hat each**: infrastructure concerns are assigned as secondary roles so
  nothing falls between the cracks.
- **Contracts first**: API request/response shapes for each area are agreed in week 1
  (see §5) so members can work in parallel against mocked responses.

## 2. Feature ownership

### Member A — IAM, Users & Platform Admin *(req 2.1)*
**Backend**: registration (password strength + recovery), login/logout, token management,
`AuthenticationFilter` + `AuthorizationFilter` (RBAC for all four roles), profile CRUD with
public/private visibility, SysAdmin operations (role changes, suspend/delete users).
**Frontend**: register page with live strength meter, login, password recovery flow,
profile page, SysAdmin back-office panel.
**Cross-cutting hat — DevOps**: GCP project setup, App Engine config, Firestore + Storage
provisioning, GitHub Actions CI, deployment pipeline, billing alerts.

> A's filters and token model block everyone else — this is the first thing finished (week 2).

### Member B — Activities & Events *(req 2.2, 2.3)*
**Backend**: the three event types with per-role creation rules (reading session = any user;
lecture = manager + lecturer + topic; roundtable = manager + book), full activity attribute
set (location, venue, geolocation, min age, capacity, rules, visibility), enrolment with
capacity/invite checks, catalog with **topic / date / distance** filters, QR attendance codes.
**Frontend**: event creation wizard (type-specific forms), catalog page with filters,
event detail page with enrolment, QR code display (organizer) & scan check-in (attendee).
**Cross-cutting hat — Data model owner**: maintains the Firestore schema doc; reviews any
PR that adds/changes a collection.

### Member C — Books, Exchange & Gamification *(req 2.6, 2.7 + exchange)*
**Backend**: exchange listings, offer/accept/decline/complete state machine, meeting-point
pin on accepted offers, ISBN lookup proxy (Open Library), read list, 0–5 star ratings +
comments, community reviews, `GameService.award()` (single idempotent coin choke point),
wallet, avatar shop, trade-milestone unlocks.
**Frontend**: my-books page with **barcode scanner** (html5-qrcode), rating/review UI,
exchange marketplace (browse listings, make/respond to offers), wallet + avatar customiser.
**Cross-cutting hat — QA lead**: testing conventions, E2E demo checklist, runs the full
scenario before every milestone.

### Member D — Map, Chat & Frontend Platform *(req 2.4, 2.5)*
**Backend**: chat write endpoint with membership checks, Back Officer moderation
(delete/mute), Firestore security rules for read-only realtime chat access,
geo utilities (haversine distance used by B's and C's "near me" queries).
**Frontend**: **app shell** — routing, layout, design system/components, PWA config,
auth-token plumbing; the map page (event pins + swap pins, pin-drop picker,
Waze/Google Maps deep links); live chat UI with realtime listeners; Back Officer
moderation view.
**Cross-cutting hat — Frontend platform owner**: component library and UI conventions;
reviews frontend PRs from A/B/C.

### Dependency graph

```
A: auth filters/tokens ──→ everyone (week 2 hard deadline)
D: app shell + components ──→ everyone's frontend pages (week 2)
B: activities ──→ D's chat (chat hangs off an event) & map pins
C: exchange accept ──→ D's pin-drop picker
B: attendance / C: read-log / D: chat ──→ C's GameService awards
```

## 3. Milestones (8-week plan — compress proportionally if shorter)

| Week | Goal | Definition of done |
|------|------|--------------------|
| 1 | Setup + contracts | Repo, CI, GCP project live (A); API contracts for all areas agreed & written in docs; app shell skeleton deployed (D) |
| 2 | **M1 — Auth works** | Register/login/recovery + RBAC filters deployed; shell pages behind login; other members unblocked |
| 3–4 | **M2 — Core verticals** | Events CRUD + catalog (B), exchange flow + read list + ratings (C), chat write+realtime read (D), admin panel (A) — each demoable on the deployed app |
| 5 | **M3 — Map + integration** | Map page with both pin layers, pin-drop on exchange accept, deep links; cross-area flows wired |
| 6 | **M4 — Gamification + barcode** | Coin awards from all four triggers; avatar shop; barcode scan → read list on a real phone |
| 7 | Hardening | QA checklist green; security pass (token expiry, RBAC matrix verified per role); private-profile leaks checked; empty/error states in UI |
| 8 | Delivery | Report, final deploy frozen, demo script rehearsed (each member presents their own area) |

## 4. Team workflow

- **Git**: `main` is always deployable. Feature branches `area/short-name`
  (e.g. `events/qr-attendance`). PRs require **one review** — by the relevant
  cross-cutting owner (D for frontend-heavy, B for schema changes, otherwise anyone).
- **CI**: GitHub Actions runs `mvn test` + frontend build on every PR. Red CI = no merge.
- **Weekly sync** (30 min): demo on the *deployed* app, not localhost; surface blockers;
  re-balance scope if someone is ahead/behind.
- **Issue tracker**: GitHub Issues with labels `iam` `events` `books` `map-chat` `infra`;
  every milestone is a GitHub Milestone so progress is visible.
- **Scope safety valve**: if time runs short, cut in this order —
  avatar shop visuals → QR attendance (fall back to organizer-marks-present) →
  Waze deep link (keep Google Maps) → invite-only events (keep public). **Never cut**:
  the four roles, the three event types, the exchange flow, one-chat-per-event, the map.

## 5. Integration contracts (agree these in week 1)

The four areas meet at these seams — write the exact JSON down before coding:

1. **Auth context** (A → all): how a resource learns the caller —
   `SecurityContext` carries `{ userId, role }`; 401 vs 403 semantics.
2. **Coin awards** (B, C, D → C): `GameService.award(userId, reason, refId)` signature and
   the idempotency rule (one award per `reason+refId`).
3. **Geo shape** (B, C → D): every located thing embeds
   `location: { lat, lng, label, address?, city? }` — the map page renders any of them.
4. **Activity membership** (B → D): `isParticipant(activityId, userId)` — chat's write
   check and the realtime security rules both depend on it.
5. **Frontend components** (D → all): `<MapPicker>`, `<StarRating>`, `<UserBadge>`,
   API client wrapper with token injection — D publishes these in week 2.

## 6. Discussion-readiness rule

Every member must be able to explain **all four** areas at a high level. Mechanism:
at each weekly sync, the demoing member walks through their code for 5 minutes; rotate a
"explain someone else's module" question. The course discussion typically probes whether
work was genuinely shared — vertical slices + this ritual covers it.
