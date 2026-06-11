# README — Frontend

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173 (proxies /rest → localhost:8080)
npm run build        # production build → dist/
npm test             # vitest unit tests
```

## Adding a page (recipe for Members B, C)

1. Create your component under `src/pages/<your-area>/MyPage.jsx`
2. Add a route in `src/App.jsx` inside the authenticated `<Route>` block
3. Add a nav entry in `src/layout/NavBar.jsx` (NAV_ITEMS or a role-gated link)
4. Done — the shell, token injection, and auth guards are already wired

## Calling the API (recipe)

Add a function to your area's module in `src/api/` — **never import `client.js` directly**:

```js
// src/api/activities.js
export const listActivities = (qs = '') => get(`/activities?${qs}`)
```

Then use it in your component:

```jsx
import { listActivities } from '../../api/activities'
const data = await listActivities('topic=fiction&radius=5')
```

The token is injected automatically. A 401 redirects to /login automatically.

## CSS rules

- **No hex codes or raw px values in page CSS** — use tokens from `styles/tokens.css`
- Spacing: `var(--space-1)` through `var(--space-6)` only
- Colors: `var(--color-primary)`, `var(--color-surface)`, etc.
- All page files use CSS Modules (`.module.css` suffix)

## Shared components

| Component | Import | Notes |
|-----------|--------|-------|
| `Button` | `../../components/Button` | variant, size, loading, disabled |
| `Input` | `../../components/Input` | label, error, hint |
| `Select` | `../../components/Select` | label, options [{value, label}] |
| `Card` | `../../components/Card` | Card.Header / .Body / .Footer |
| `StarRating` | `../../components/StarRating` | value 0–5, omit onChange for display-only |
| `UserBadge` | `../../components/UserBadge` | user, size, showRole |
| `MapPicker` | `../../components/MapPicker` | value {lat,lng,label}, onChange — stub until Phase 3 |
| `Spinner` | `../../components/Spinner` | size sm/md/lg |
| `EmptyState` | `../../components/EmptyState` | icon, title, message, action |
| `ConfirmDialog` | `../../components/ConfirmDialog` | open, onConfirm, onCancel, danger |
| `useToast()` | `../../components/Toast` | show(msg, type) — type: info/success/error/warning |

## Auth (via `useAuth()`)

```jsx
import { useAuth } from '../../auth/AuthContext'
const { user, login, logout } = useAuth()
// user: { userId, username, role } | null
```

## Style guide

Navigate to `/dev/styleguide` — all components and tokens live there.
