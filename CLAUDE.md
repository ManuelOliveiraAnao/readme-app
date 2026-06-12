# README App — Project Memory (ADC Course Project)

## What this project is

**README** is a community platform for book lovers, built as the ADC (Aplicações Distribuídas na Cloud / Advanced Development Concepts) course project at NOVA FCT. Team of 4 people (Members A, B, C, D).

Core features: user accounts with roles, book-themed events/activities, book catalog + exchange system, gamification (coins), location map, and realtime chat.

## Tech stack (decided, do not re-litigate)

| Layer | Choice |
|-------|--------|
| Frontend | React 18 + Vite, React Router v6, CSS Modules, PWA (vite-plugin-pwa) |
| Backend | Java 21, Jersey 3.1.5 (JAX-RS), Maven WAR |
| Hosting | Google App Engine Standard (java21 runtime, F1, min-instances 0) |
| Database | Firestore **native mode** (irreversible — NOT Datastore mode) |
| Region | `europe-west1` (irreversible) |
| Files | Cloud Storage (avatars etc.) |
| Auth | Custom bearer tokens stored in Firestore; PBKDF2WithHmacSHA512 hashing |
| Chat | Firestore Web SDK realtime listeners (frontend talks to Firestore directly) |
| Extras | html5-qrcode (barcode scan), Google Maps JS API |

## Repository

- Local: `C:\Users\anaom\IdeaProjects\readme-app`
- Remote: https://github.com/ManuelOliveiraAnao/readme-app
- Layout: `frontend/` (Vite app), `backend/` (Maven WAR), `docs/` (all guides)

## Documentation index (`docs/`)

| File | Contents |
|------|----------|
| `docs/README.md` | Index + requirements traceability (reqs 2.1–2.7 → owners) |
| `docs/01-ARCHITECTURE.md` | System diagram, Firestore data model, role-permission matrix, REST API surface, key flows |
| `docs/02-TECHNOLOGIES.md` | Stack justifications, GCP checklist, dependencies |
| `docs/03-WORK-DIVISION.md` | 4-person vertical-slice split, dependency graph, 8-week milestones, integration contracts |
| `docs/04-DEVELOPMENT-PLAN.md` | 6-phase step-by-step plan (~30 steps, each with owner + "done when") |
| `docs/05-FRONTEND-SKELETON-PLAN.md` | Frontend skeleton build plan (done) |
| `docs/06-LOGIN-IMPLEMENTATION-GUIDE.md` | Login page guide (done) |
| `docs/07-PHASE1-REMAINING-GUIDE.md` | Register/Recover/Profile guides (done) |
| `docs/08-BACKEND-IMPLEMENTATION-GUIDE.md` | Backend Phase 0+1 code guide — **the active backend roadmap** |
| `docs/09-GCP-SETUP-GUIDE.md` | One-time GCP setup, 10 steps, irreversibility warnings |

Pending doc: `docs/contracts.md` — should capture shared contracts (password rules, auth context shape, coin award signature, geo location shape).

## Work division (vertical slices)

- **Member A** — IAM/DevOps: auth backend, filters, GCP setup, deployment
- **Member B** — Events/Schema: activities CRUD, participation
- **Member C** — Books/Exchange/Gamification: catalog, trades, coins
- **Member D** — Map/Chat/Frontend platform: Maps integration, Firestore chat, shared UI

## Current status (as of 2026-06-12)

### Done ✅
- All documentation (docs 01–09 + `docs/contracts.md`)
- **Frontend Phase 1 complete and working** (with fake auth): Login, Register, Recover, Profile, NavBar, routing, auth context, API client
- **Backend Phase 0+1 implementation complete**: all packages, entities, `PasswordUtil`, `FirestoreProvider`, `UserRepository`, `AuthService`, `AuthResource`, both filters, `UserResource` — builds clean (`mvn package` produces `target/readme-backend.war`)
- Git repo created and pushed to GitHub

### Next up
1. **GCP setup** (Member A, doc 09) — project, APIs, App Engine, Firestore native, service account. **This unblocks running the backend.**
2. Local test with Firestore emulator → smoke-test all auth flows end-to-end
3. Deploy to App Engine (`mvn appengine:deploy`)
4. Wire frontend to real backend (remove `VITE_FAKE_AUTH=1`)
5. Frontend Phase 2 (B/C/D, guides not yet written): Events pages, Books+Exchange pages, Map+Chat pages
6. Phase 1 polish (deferred — not blocking M1):
   - Recovery code persistence + email sending (currently a stub in `AuthService.requestRecovery`)
   - `UserResource.listUsers` real pagination from Firestore (currently returns empty list)

## Backend structure

```
backend/src/main/java/pt/unl/fct/adc/readme/
├── RestApplication.java   @ApplicationPath("/rest"); scans resources + filters; Jackson
├── resources/             Thin HTTP layer
│   ├── PingResource       GET /rest/ping → "pong" (WORKING smoke test)
│   ├── AuthResource       register/login/logout/recover/recover-confirm (DONE)
│   └── UserResource       getUser/updateUser/setRole/setState/listUsers (DONE; listUsers pagination is stub)
├── filters/               AuthenticationFilter + AuthorizationFilter (DONE)
├── services/              AuthService (DONE — no JAX-RS imports, unit-testable; recovery email is stub)
├── repositories/          FirestoreProvider (DONE) + UserRepository (DONE — users + tokens CRUD)
├── entities/              User, Token, Role (DONE — full POJOs)
└── util/                  PasswordUtil (DONE), Errors (DONE)
```

Rules baked into the design:
- Resources stay thin (parse → call service → wrap response)
- Services have zero `jakarta.ws.rs` imports → testable with mocked repos
- Repositories are boring CRUD wrappers around Firestore collections
- `passwordHash` is `@JsonIgnore` — never leaves the server

## Frontend structure

```
frontend/src/
├── auth/        AuthContext (login/logout/updateUserLocally), RequireAuth, RequireRole
├── api/         client.js (fetch wrapper, central 401 handling), auth.js
├── pages/       auth/{Login,Register,Recover}, profile/Profile
├── layout/      NavBar (bottom tabs mobile, top bar desktop; Admin link SYSADMIN-only)
├── components/  MapPicker (STUB behind final props contract: value {lat,lng,label}, onChange)
└── util/        password.js (strength scoring)
```

## Critical shared contracts (keep in sync!)

### Password strength rules
Identical in `frontend/src/util/password.js` and `backend/.../util/PasswordUtil.java`:
- length ≥ 8 → +1; length ≥ 12 → +1; lower AND upper → +1; digit → +1; symbol → +1
- score ≤ 2 = weak, 3 = medium, 4–5 = strong

### HTTP status semantics
- **Login failure → 403, never 401.** 401 is reserved for expired/invalid tokens; the frontend api client force-redirects to `/login?expired=1` on any 401.

### Roles
`END_USER`, `ACTIVITY_MANAGER`, `BACK_OFFICER`, `SYSADMIN`

### Fake auth (frontend dev mode)
- `frontend/.env.local` (git-ignored) contains `VITE_FAKE_AUTH=1`
- Username `admin` → SYSADMIN; any other username → END_USER; any password works
- Remove/unset the flag once Member A's real backend is live

## Environment / tooling notes (Windows machine)

- npm is NOT on PATH for the shell tools. Use the full path or prepend:
  `$env:PATH = "C:\Program Files\nodejs;" + $env:PATH` before running `npm`.
- Frontend dev server: `npm run dev` from `frontend/`
- Backend build (once compile bug fixed): `mvn clean package` from `backend/`
- Deploy: `mvn appengine:deploy` (after GCP setup, doc 09)

## Security rules

- NEVER commit service-account JSON keys to git
- `.env.local` is git-ignored — keep it that way
- `passwordHash` never serialized to clients

## Subagent / parallel-work lesson learned

Subagents in this environment cannot use Write/Bash/PowerShell against the parent's workspace by default — earlier attempt with 3 parallel Haiku agents failed. To parallelize file-writing work, use `isolation: "worktree"` (repo is git now, so this works), or just write files directly from the main session.

## Model usage strategy

- Guides / architecture: Sonnet or Opus (reasoning-heavy)
- Mechanical implementation from a finished guide: Haiku
- Debugging: Sonnet
