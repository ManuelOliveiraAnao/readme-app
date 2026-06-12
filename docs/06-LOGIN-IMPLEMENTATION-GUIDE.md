# README — Login Page Implementation Guide

Implements the first slice of **Phase 1, Step 1.5** from [04-DEVELOPMENT-PLAN.md](04-DEVELOPMENT-PLAN.md).
Scope: the Login page only (Register and Recover follow the same pattern afterwards).

## What already exists (do NOT rebuild)

| Piece | File | What it gives you |
|-------|------|-------------------|
| `useAuth()` | `src/auth/AuthContext.jsx` | `login(credentials)` — calls the API, stores token + user, returns `{userId, username, role}` |
| API call | `src/api/auth.js` | `login()` already POSTs `/rest/auth/login` and stores the token |
| Route | `src/App.jsx` | `/login` is already declared (public, outside the shell) |
| Guard redirect | `src/auth/RequireAuth.jsx` | Sends unauthenticated users to `/login?from=<path>` |
| Components | `src/components/` | `Input`, `Button`, `Card`, `useToast()` |

The Login page is therefore **pure UI + wiring** — no new API or state code.

## File to change

Only one: `src/pages/auth/Login.jsx` (plus a new `Login.module.css`).

## Implementation steps

### 1. Component state
```jsx
const [username, setUsername] = useState('')
const [password, setPassword] = useState('')
const [submitting, setSubmitting] = useState(false)
const [error, setError] = useState(null)
```

### 2. Read the redirect target and "expired" flag
The guard sends users here as `/login?from=/events/42`; the API client redirects
expired sessions as `/login?expired=1`.
```jsx
const [params] = useSearchParams()
const from = params.get('from') ?? '/'
const expired = params.get('expired')
```
If `expired`, show an info banner: "Your session expired, please log in again."

### 3. Submit handler
```jsx
async function handleSubmit(e) {
  e.preventDefault()
  setError(null)
  setSubmitting(true)
  try {
    await login({ username, password })   // from useAuth()
    navigate(from, { replace: true })
  } catch (err) {
    setError(err.status === 403 ? 'Account suspended.' : 'Invalid username or password.')
  } finally {
    setSubmitting(false)
  }
}
```
Note: a 401 from login never reaches `catch` in the normal flow — the API client
treats 401 as "expired token" and hard-redirects. **Backend contract**: login failures
must return **403 or 400, not 401**, so the error lands here. Record this in
`docs/contracts.md` (it's exactly the kind of seam the contracts file is for).

### 4. Markup
A centered `Card` on the warm surface background:
```
<form onSubmit={handleSubmit}>
  README logo/title
  [expired banner if applicable]
  <Input label="Username" autoComplete="username" required />
  <Input label="Password" type="password" autoComplete="current-password" required />
  [error text if error]
  <Button type="submit" loading={submitting}>Log in</Button>
  links: "Create account" → /register   ·   "Forgot password?" → /recover
</form>
```
Keep the error as inline text above the button (not a toast — toasts live inside the
app shell; the login page is outside it).

### 5. Styling (`Login.module.css`)
- Full-viewport flex container, centered card, `max-width: 380px`
- Tokens only — `var(--color-surface)` background, `var(--space-*)` gaps
- Logo/title in `var(--font-body)` with `var(--color-primary)`

### 6. Already-logged-in redirect
At the top of the component:
```jsx
const { user, login } = useAuth()
if (user) return <Navigate to="/" replace />
```

## Testing without a backend (the backend isn't built yet!)

Until Member A's `/rest/auth/login` exists, stub the API. Two options:

**Option A — temporary fake in `AuthContext` (quickest):**
```jsx
async function login({ username, password }) {
  if (import.meta.env.VITE_FAKE_AUTH) {
    const role = username === 'admin' ? 'SYSADMIN' : 'END_USER'
    const userData = { userId: 'u-' + username, username, role }
    setUser(userData); localStorage.setItem('readme_user', JSON.stringify(userData))
    return userData
  }
  // ...real path unchanged
}
```
Run with `VITE_FAKE_AUTH=1` in `frontend/.env.local` (git-ignored). Login as `admin`
to see the Admin nav link appear — instant RBAC smoke test.

**Option B — Vite mock middleware**: heavier; not worth it for one endpoint.

## Done when
- [ ] `/` redirects to `/login?from=%2F` when logged out
- [ ] Fake login as `alice` lands on `/`, navbar shows username, no Admin link
- [ ] Fake login as `admin` shows the Admin link; `/admin` renders
- [ ] Wrong submit shows inline error, button spinner appears during submit
- [ ] Logout returns to `/login`; `?expired=1` shows the banner
- [ ] Looks right at 390 px width (phone) and desktop

## Effort
~1–2 hours for a team member following this guide; one file + one CSS module
(+ ~8 lines in AuthContext for the fake-auth flag).
