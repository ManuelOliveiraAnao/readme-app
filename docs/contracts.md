# Integration Contracts

These are the agreements between the four vertical slices. **Changing anything here
requires telling the whole team** — frontend and backend (or two members' slices)
depend on each side honoring these exactly.

---

## 1. Password strength rules (A ↔ frontend)

Implemented identically in:
- `frontend/src/util/password.js` → `scorePassword(pw)`
- `backend/.../util/PasswordUtil.java` → `score(pw)`

| Rule | Points |
|------|--------|
| length ≥ 8 | +1 |
| length ≥ 12 | +1 |
| has lowercase AND uppercase | +1 |
| has digit | +1 |
| has symbol (non-alphanumeric) | +1 |

| Score | Label |
|-------|-------|
| 0–2 | weak |
| 3 | medium |
| 4–5 | strong |

Backend **rejects registration** if the password is weak (score ≤ 2).
Frontend shows the meter live but enforcement is the backend's job.

---

## 2. HTTP status semantics (A ↔ everyone)

| Status | Meaning | Frontend behavior |
|--------|---------|-------------------|
| 401 | Token missing/expired/invalid | `api/client.js` force-redirects to `/login?expired=1`. **Never use 401 for anything else.** |
| 403 | Authenticated but not allowed — including **failed login** | Shown inline (error message / 403 page) |
| 400 | Validation error | Shown inline next to the form |
| 404 | Resource not found | Shown inline / not-found page |
| 409 | Conflict (e.g. username taken) | Shown inline |

Error body shape (all non-2xx): `{ "error": "human readable message" }`
(backend: `util/Errors.java`).

---

## 3. Auth context shape (A ↔ everyone)

`useAuth()` returns:

```js
{
  user: { userId, username, role, avatarUrl? } | null,
  login(username, password),   // throws ApiError on failure
  logout(),
  updateUserLocally(partial),  // merge fields into user (e.g. after profile edit)
}
```

Login response body (`POST /rest/auth/login`):

```json
{ "token": "...", "userId": "...", "username": "...", "role": "END_USER" }
```

Token is sent on every request as `Authorization: Bearer <token>`.

### Roles

`END_USER` | `ACTIVITY_MANAGER` | `BACK_OFFICER` | `SYSADMIN`

### Fake auth (dev only)

`frontend/.env.local` → `VITE_FAKE_AUTH=1`. Username `admin` → SYSADMIN,
anything else → END_USER, any password accepted. Remove once the real
backend is deployed.

---

## 4. Geo location shape (D ↔ B, C)

Everywhere a location appears (events, exchange meetups, map):

```json
{ "lat": 38.6604, "lng": -9.2055, "label": "FCT NOVA, Caparica" }
```

`MapPicker` component contract (`frontend/src/components/MapPicker.jsx`):

```jsx
<MapPicker value={location} onChange={(loc) => ...} />
// value: { lat, lng, label } | null
// onChange: called with the same shape
```

The component is currently a stub; D replaces its internals in Phase 3
**without changing this interface**.

---

## 5. Coin award signature (C ↔ B)

Gamification is owned by C, but B's event flows award coins. Backend-internal call:

```java
// services/GameService.java (C implements)
void awardCoins(String userId, long amount, String reason);
// reason examples: "EVENT_ATTENDED", "BOOK_EXCHANGED", "REVIEW_POSTED"
```

Coins live on the user document: `users/{userId}.coins` (long).
Never written directly by other services — always via `awardCoins`.

---

## 6. isParticipant contract (B ↔ D)

Chat access (D) is gated on event participation (B). Backend-internal call:

```java
// services/EventService.java (B implements)
boolean isParticipant(String eventId, String userId);
```

D's chat code (and Firestore security rules) must only allow chat access
when this is true.

---

## 7. Profile visibility (A ↔ everyone)

`users/{userId}.profileVisibility` ∈ `PUBLIC` | `PRIVATE`.

When viewing someone else's PRIVATE profile, the backend returns **only**
`{ userId, username, avatarUrl }`. The frontend Profile page already handles
this reduced shape.

---

## 8. User state (A ↔ everyone)

`users/{userId}.state` ∈ `ACTIVE` | `SUSPENDED` | `DELETED`.

- SUSPENDED / DELETED users cannot log in (login → 403)
- Existing tokens of a suspended user are rejected by `AuthenticationFilter` (→ 401)
