# README — Architecture Implementation Overview

## 1. High-level architecture

A **monolithic REST backend on Google App Engine** serving a **responsive web app (PWA)**
frontend, with **Firestore** as the database and **Cloud Storage** for images.
A monolith (single App Engine service) is the right call for a 4-person course project:
one deploy, one codebase, no inter-service plumbing — while App Engine still gives
autoscaling and zero server management.

```
┌─────────────────────────────────────────────────────────────┐
│  Browser / Phone (PWA)                                      │
│  HTML + CSS + JS (React)                                    │
│  · Google Maps JS API (map, pins, directions links)         │
│  · html5-qrcode (camera barcode scanning)                   │
│  · Firestore Web SDK (realtime chat listeners only)         │
└──────────────┬──────────────────────────────────────────────┘
               │ HTTPS / JSON (REST)
┌──────────────▼──────────────────────────────────────────────┐
│  Google App Engine (Java 21, single service)                │
│  JAX-RS (Jersey) resources:                                 │
│  /rest/auth   /rest/users   /rest/books   /rest/exchanges   │
│  /rest/activities   /rest/chat   /rest/game   /rest/admin   │
│  · AuthFilter: token check + role-based access (RBAC)       │
└───────┬──────────────────┬───────────────────┬──────────────┘
        │                  │                   │
┌───────▼────────┐ ┌───────▼────────┐ ┌────────▼─────────────┐
│ Firestore      │ │ Cloud Storage  │ │ External APIs        │
│ (native mode)  │ │ (event images, │ │ · Google Maps        │
│ all entities + │ │  avatars,      │ │ · Open Library /     │
│ chat messages  │ │  book covers)  │ │   Google Books (ISBN)│
└────────────────┘ └────────────────┘ └──────────────────────┘
```

**Key architectural decisions**

| Decision | Choice | Why |
|----------|--------|-----|
| Backend shape | Single App Engine service | Simplest to build/deploy/grade; scales automatically |
| Database | Firestore **native mode** | Realtime listeners give us event chat "for free" (no websockets/polling) |
| Auth | Custom session tokens stored in Firestore, sent as `Authorization: Bearer` | Full control over roles + expiry; standard ADC pattern |
| Chat | Clients write via REST, **read** via Firestore realtime listener (read-only security rules) | Server validates/moderates writes; clients get live updates |
| Images | Cloud Storage signed URLs | Don't push binary blobs through App Engine |
| Frontend | PWA, single deploy as App Engine static files | One client covers desktop + phone; camera API enables barcode scanning |

## 2. Backend package structure

```
src/main/java/pt/unl/fct/adc/readme/
├── resources/        # JAX-RS endpoints (one class per area)
│   ├── AuthResource.java         # register, login, logout, password recovery
│   ├── UserResource.java         # profile CRUD, visibility, role changes
│   ├── BookResource.java         # read-list, ratings, reviews, ISBN lookup
│   ├── ExchangeResource.java     # listings, offers, accept/decline
│   ├── ActivityResource.java     # events CRUD, enrol, catalog filters
│   ├── ChatResource.java         # post message, moderate (delete/mute)
│   ├── GameResource.java         # wallet, avatar shop, QR attendance
│   └── AdminResource.java        # SysAdmin operations
├── filters/
│   ├── AuthenticationFilter.java # validates token, loads caller into context
│   └── AuthorizationFilter.java  # @RolesAllowed enforcement
├── entities/         # POJOs mirrored to Firestore documents
├── services/         # business logic (testable, no JAX-RS imports)
├── repositories/     # Firestore access (one per entity)
└── util/             # password hashing, validation, geo distance, etc.
```

Rule: **resources stay thin** (parse → call service → map result to HTTP status).
All logic lives in `services/` so it can be unit-tested without a server.

## 3. Data model (Firestore collections)

```
users/{userId}
  username, email, passwordHash(+salt), fullName, phone, dateOfBirth
  role: END_USER | ACTIVITY_MANAGER | BACK_OFFICER | SYSADMIN
  profileVisibility: PUBLIC | PRIVATE
  state: ACTIVE | SUSPENDED | DELETED
  optional: addressLine1, city, zip, country
  avatarConfig: { base, items[] }        # gamification
  coins: number

tokens/{tokenId}
  userId, role, creationTime, expiryTime

recoveryCodes/{code}
  userId, expiryTime

books/{isbn}                              # shared catalog, filled via ISBN lookup
  title, authors[], coverUrl, avgRating, ratingCount

users/{userId}/readBooks/{isbn}           # personal read list (barcode scan adds here)
  dateRead, stars (0–5), comment

reviews/{reviewId}
  isbn, userId, stars, text, createdAt    # public community reviews

exchangeListings/{listingId}
  ownerId, isbn|title, condition, status: AVAILABLE | RESERVED | TRADED

exchangeOffers/{offerId}
  listingId, offererId, offeredListingId
  status: PENDING | ACCEPTED | DECLINED | COMPLETED
  meetingPoint: { lat, lng, label }       # map pin for the physical swap

activities/{activityId}
  type: READING_SESSION | LECTURE | ROUNDTABLE
  title, description, imageUrl
  dateTime, location { address, city, ..., lat, lng }, venueInfo
  maxParticipants, minAge, participationRules
  visibility: PUBLIC | INVITE_ONLY
  organizerId, moderatorId (Back Officer)
  topic                                   # filterable
  book (ROUNDTABLE only) · lecturer + lectureTopic (LECTURE only)
  participants[] (or subcollection if large)
  attendanceCode                          # QR check-in secret

activities/{activityId}/chat/{messageId}
  senderId, senderName, text, sentAt, deleted (moderation flag)

coinTransactions/{txId}
  userId, amount, reason: ATTEND_EVENT | LOG_BOOK | CHAT_ACTIVITY | TRADE_DONE | SHOP_PURCHASE
  refId, createdAt

avatarItems/{itemId}
  name, price, imageUrl, unlockCondition (e.g. trade milestone)
```

### Role permission matrix

| Action | End User | Activity Mgr | Back Officer | SysAdmin |
|--------|:---:|:---:|:---:|:---:|
| Register / manage own profile | ✅ | ✅ | ✅ | ✅ |
| List/offer/accept book exchanges | ✅ | ✅ | — | — |
| Rate, review, scan books | ✅ | ✅ | — | — |
| Create **reading session** | ✅ | ✅ | — | — |
| Create **lecture / roundtable** | — | ✅ | — | — |
| Moderate event chat (delete msgs, mute) | — | — | ✅ | — |
| Assist event organisation | — | — | ✅ | — |
| Manage users, change roles, suspend | — | — | — | ✅ |
| Remove any content / any event | — | — | — | ✅ |

Enforced in `AuthorizationFilter` from the role stored **in the token document**
(re-checked against the user document so role revocation takes effect immediately).

## 4. REST API design

Conventions: JSON everywhere · `Authorization: Bearer <tokenId>` ·
errors `{ "error": "message" }` with proper status codes (400/401/403/404/409).

```
POST   /rest/auth/register            # password strength validated server-side too
POST   /rest/auth/login               → { token, role, userId }
DELETE /rest/auth/logout
POST   /rest/auth/recover             # issues recovery code (email or displayed)
POST   /rest/auth/recover/confirm     # code + new password

GET    /rest/users/{id}               # respects profileVisibility
PUT    /rest/users/{id}               # self or SysAdmin
PUT    /rest/users/{id}/role          # SysAdmin only
PUT    /rest/users/{id}/state         # SysAdmin only

GET    /rest/books/lookup/{isbn}      # proxies Open Library / Google Books
POST   /rest/books/read               # add scanned book to my read list
PUT    /rest/books/read/{isbn}/rating # stars 0–5 + comment
GET    /rest/books/{isbn}/reviews
POST   /rest/books/{isbn}/reviews

GET    /rest/exchanges/listings?near=&radius=
POST   /rest/exchanges/listings
POST   /rest/exchanges/offers                      # propose my book for theirs
PUT    /rest/exchanges/offers/{id}/accept          # sets meeting point pin
PUT    /rest/exchanges/offers/{id}/decline
PUT    /rest/exchanges/offers/{id}/complete        # both confirm → coins awarded

GET    /rest/activities?topic=&from=&to=&lat=&lng=&radius=   # catalog filters (2.3)
POST   /rest/activities                # type-specific validation per role
GET    /rest/activities/{id}
PUT    /rest/activities/{id}           # organizer / SysAdmin
POST   /rest/activities/{id}/enroll    # checks capacity, visibility, invites
POST   /rest/activities/{id}/attend    # QR code check-in → coins

POST   /rest/chat/{activityId}         # members only; Back Officer can moderate
DELETE /rest/chat/{activityId}/{msgId} # Back Officer / SysAdmin

GET    /rest/game/wallet
GET    /rest/game/shop
POST   /rest/game/shop/{itemId}/buy
PUT    /rest/game/avatar
```

## 5. Key flows

### 5.1 Registration & login (2.1)
1. Frontend shows live password-strength meter (length, classes of chars → weak/medium/strong).
2. `POST /rest/auth/register` re-validates strength server-side; password stored as
   **salted SHA-512/PBKDF2 hash**, never plaintext.
3. Login verifies hash → creates `tokens/{uuid}` with 2h expiry → client stores it.
4. Recovery: `POST /rest/auth/recover` creates a one-time code; confirm endpoint sets new password and invalidates all tokens.

### 5.2 Event creation & catalog (2.2, 2.3)
1. Client sends type + fields; server validates per type:
   reading session (any user), lecture (manager + lecturer + topic), roundtable (manager + book).
   All types require location, date/time, max capacity. Chat is implicit (subcollection).
2. Catalog: topic/date filtered by Firestore queries; **distance** filtered server-side with
   haversine on the lat/lng (Firestore can't do native geo-radius queries — acceptable at course scale).

### 5.3 Barcode → read list → rating (2.7)
1. `html5-qrcode` reads EAN-13 barcode = ISBN via phone camera in the browser.
2. `GET /rest/books/lookup/{isbn}` → backend queries Open Library, caches into `books/{isbn}`.
3. User confirms → `POST /rest/books/read` → +coins (LOG_BOOK).
4. Rating 0–5 + comment updates the read entry and the book's aggregate rating.

### 5.4 Map (2.4)
- One map page (Google Maps JS API) with two pin layers: **events** and **swap listings**.
- Accepting an exchange offer opens a pin-drop picker for the meeting point (or "my address").
- Each pin's popup has *Open in Google Maps* / *Open in Waze* deep links
  (`https://maps.google.com/?q=lat,lng`, `https://waze.com/ul?ll=lat,lng&navigate=yes`).

### 5.5 Event chat (2.5)
- **Write path**: `POST /rest/chat/{activityId}` — server checks membership, stores message in
  `activities/{id}/chat`, increments the sender's chat-coin counter (rate-limited to prevent farming).
- **Read path**: frontend subscribes with the Firestore Web SDK realtime listener
  (security rules: read-only, only for that activity's data) → live chat without polling.
- Moderation: Back Officer flags `deleted: true`; listeners filter deleted messages out.

### 5.6 Gamification (2.6)
- Single choke point: `GameService.award(userId, reason, refId)` — **every** coin grant goes
  through it (idempotent per `reason+refId`, so re-scanning the same QR can't double-award).
- Earn: attend event (QR scan of `attendanceCode`), log a read book, chat activity, complete a trade.
- Spend: avatar shop; trade-milestone items unlock at N completed exchanges.

## 6. Security summary

- Passwords salted & hashed; strength enforced client **and** server side.
- All non-public endpoints behind `AuthenticationFilter`; RBAC per the matrix in §3.
- Tokens expire (2h) and are deleted on logout / password change.
- Firestore client SDK access locked by security rules to **read-only chat** for enrolled members; everything else only via the backend service account.
- Input validation in services; private profiles return only username + avatar to non-owners.
