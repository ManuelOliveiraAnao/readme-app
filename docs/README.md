# README — Project Documentation (Team Book Worms)

Documentation for the ADC project **README**: a community platform for book lovers —
trade books, join reading/lecture/roundtable events, chat, rate & review books,
earn coins, and find everything on a map.

| Document | Contents |
|----------|----------|
| [01-ARCHITECTURE.md](01-ARCHITECTURE.md) | System architecture, data model, REST API design, key flows |
| [02-TECHNOLOGIES.md](02-TECHNOLOGIES.md) | Technology stack, GCP services, libraries, local dev & deployment |
| [03-WORK-DIVISION.md](03-WORK-DIVISION.md) | 4-person work split, milestones, integration contracts, team workflow |
| [04-DEVELOPMENT-PLAN.md](04-DEVELOPMENT-PLAN.md) | Step-by-step development plan: 6 phases, every step with owner, dependencies, and "done when" checks |
| [05-FRONTEND-SKELETON-PLAN.md](05-FRONTEND-SKELETON-PLAN.md) | Detailed build plan for the frontend skeleton (Step 0.3): 10 steps with code, day-by-day schedule, acceptance test |
| [06-LOGIN-IMPLEMENTATION-GUIDE.md](06-LOGIN-IMPLEMENTATION-GUIDE.md) | Step-by-step guide for the Login page (Phase 1 first slice) |
| [07-PHASE1-REMAINING-GUIDE.md](07-PHASE1-REMAINING-GUIDE.md) | Register (with strength meter), Recover, Profile — closes out Phase 1 frontend |
| [08-BACKEND-IMPLEMENTATION-GUIDE.md](08-BACKEND-IMPLEMENTATION-GUIDE.md) | Java/Jersey backend scaffold + Phase 1 auth implementation (Member A) |
| [09-GCP-SETUP-GUIDE.md](09-GCP-SETUP-GUIDE.md) | One-time Google Cloud setup: project, App Engine, Firestore, Storage, deployment |
| [contracts.md](contracts.md) | **Integration contracts** — password rules, HTTP status semantics, auth shape, geo shape, coin/participant APIs. Changes require team sign-off |

## Code structure

```
readme-app/
│
├── frontend/                   ← React app (what users see)
│   └── src/
│       ├── auth/               ← login state, route guards
│       ├── api/                ← all backend calls (one file per domain)
│       ├── pages/              ← one folder per page (Login, Register, Profile...)
│       ├── layout/             ← NavBar
│       ├── components/         ← reusable UI pieces (MapPicker stub)
│       └── util/               ← pure helpers (password strength)
│
├── backend/                    ← Java REST API (what the server runs)
│   └── src/main/java/.../
│       ├── resources/          ← HTTP endpoints (@Path, @GET, @POST...)
│       ├── filters/            ← runs on every request (auth check, role check)
│       ├── services/           ← business logic (no HTTP here)
│       ├── repositories/       ← Firestore reads/writes
│       ├── entities/           ← data models (User, Token, Role)
│       └── util/               ← pure helpers (password hash, error format)
│
└── docs/                       ← all project documentation
```

A request flows through the backend as: `HTTP → filter → resource → service → repository → Firestore`

**Who touches what:**
- **B, C, D** — mostly `frontend/src/pages/` and `frontend/src/api/`
- **A** — owns everything in `backend/`

## Requirements traceability (from project brief)

| Req | Area | Where covered |
|-----|------|---------------|
| 2.1 | IAM — registration, password strength/recovery, 4 roles | Architecture §3, §5.1 · Work: Member A |
| 2.2 | Activity management — reading / lecture / roundtable events | Architecture §3, §5.2 · Work: Member B |
| 2.3 | Catalog & advertisement — filter by topic/date/distance | Architecture §5.2 · Work: Member B |
| 2.4 | Geolocation & map — event pins, swap points, directions | Architecture §5.4 · Work: Member D |
| 2.5 | Communication — one chat per event, Back Officer moderation | Architecture §5.5 · Work: Member D |
| 2.6 | Gamification — coin economy, avatar personalisation | Architecture §5.6 · Work: Member C |
| 2.7 | Optional — barcode scan, read list, 0–5 star ratings + reviews | Architecture §5.3 · Work: Member C |
