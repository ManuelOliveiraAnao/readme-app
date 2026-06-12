# README — Phase 1 Remaining: Register, Recover, Profile

Covers the three frontend pages still needed to close Phase 1 (Login is done).
Same shape as [06-LOGIN-IMPLEMENTATION-GUIDE.md](06-LOGIN-IMPLEMENTATION-GUIDE.md):
what exists, what to build, done-when. All three pages use the same auth wiring
already in place (`useAuth()`, `api/auth.js`, `api/users.js`, the `Input`/`Button`/`Card` components).

Build order: **Register → Recover → Profile**. Each one stands alone — ~1–2h per page.

---

## Part 1 — Register page *(req 2.1, graded)*

The password strength meter is the explicitly evaluated requirement in this page. It must:
- Update **live** as the user types
- Use the **same rules** the server enforces (Step 1.1 in the dev plan)

### Files to change
- `src/pages/auth/Register.jsx` (currently a stub)
- `src/pages/auth/Register.module.css` (new)
- `src/util/password.js` (new — shared pure function for strength scoring)

### Strength rules (lock these now in `docs/contracts.md`)

```js
// src/util/password.js
export function scorePassword(pw) {
  if (!pw) return { score: 0, label: 'empty', strong: false }
  let points = 0
  if (pw.length >= 8)  points++
  if (pw.length >= 12) points++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points++
  if (/\d/.test(pw))   points++
  if (/[^A-Za-z0-9]/.test(pw)) points++
  if (points <= 2) return { score: points, label: 'weak',   strong: false }
  if (points <= 3) return { score: points, label: 'medium', strong: false }
  return                  { score: points, label: 'strong', strong: true }
}
```

The backend (Member A, Step 1.1) imports the **same logic** in Java; commit the rule
table to `docs/contracts.md` so both implementations stay in sync.

### Form fields

Required (per the project brief 2.1):
- `username`, `email`, `password`, `confirmPassword`
- `fullName`, `phoneNumber`, `dateOfBirth`
- `profileVisibility`: radio buttons PUBLIC / PRIVATE (default PUBLIC)

Optional, behind a `<details>` "Address (optional)" disclosure:
- `addressLine1`, `city`, `zip`, `country`

### Implementation outline

```jsx
const [form, setForm] = useState({
  username: '', email: '', password: '', confirmPassword: '',
  fullName: '', phoneNumber: '', dateOfBirth: '',
  profileVisibility: 'PUBLIC',
  addressLine1: '', city: '', zip: '', country: '',
})
const [submitting, setSubmitting] = useState(false)
const [error, setError] = useState(null)

const strength = scorePassword(form.password)
const passwordsMatch = form.password === form.confirmPassword
const canSubmit = strength.strong && passwordsMatch && /* required fields filled */

async function handleSubmit(e) {
  e.preventDefault()
  if (!canSubmit) return
  setSubmitting(true); setError(null)
  try {
    const { confirmPassword, ...payload } = form
    await register(payload)               // from api/auth.js
    await login({ username: form.username, password: form.password })
    navigate('/', { replace: true })
  } catch (err) {
    setError(err.status === 409 ? 'Username or email already taken.' : 'Registration failed.')
  } finally { setSubmitting(false) }
}
```

### The strength meter UI

A 5-segment bar that fills based on `strength.score`, colour from token:
- weak → `var(--color-danger)`
- medium → `var(--color-warning)`
- strong → `var(--color-success)`

Plus a one-line text label: "Password strength: **strong**".

Submit button stays disabled until `strong` AND `passwordsMatch`.

### Fake-auth path
With `VITE_FAKE_AUTH=1`, also short-circuit `register()` in `api/auth.js` or in
`AuthContext`: pretend it succeeded, fall through to fake login. ~5 extra lines.

### Done when
- [ ] Live meter recolours/refills as you type
- [ ] Submit disabled with `passw0rd` (medium), enabled with `Passw0rd!correct` (strong)
- [ ] Mismatched confirm shows inline error, blocks submit
- [ ] Successful register auto-logs in and lands at `/`
- [ ] 409 path shows "Username or email already taken" (test by stubbing the error)

---

## Part 2 — Recover password page

Two-step single-page flow (don't split into two routes — adds nothing).

### Files
- `src/pages/auth/Recover.jsx` (stub today)
- `src/pages/auth/Recover.module.css`

### Wiring (already exists)
`api/auth.js` already exports `requestRecovery(email)` and `confirmRecovery(data)`.

### Implementation outline

```jsx
const [stage, setStage] = useState('request')  // 'request' | 'confirm' | 'done'
const [email, setEmail] = useState('')
const [code, setCode] = useState('')
const [newPassword, setNewPassword] = useState('')
const [submitting, setSubmitting] = useState(false)
const [error, setError] = useState(null)

async function handleRequest(e) {
  e.preventDefault(); setSubmitting(true); setError(null)
  try { await requestRecovery(email); setStage('confirm') }
  catch (err) { setError('Could not send recovery code.') }
  finally { setSubmitting(false) }
}

async function handleConfirm(e) {
  e.preventDefault(); setSubmitting(true); setError(null)
  const strength = scorePassword(newPassword)
  if (!strength.strong) { setError('Password not strong enough.'); setSubmitting(false); return }
  try { await confirmRecovery({ email, code, newPassword }); setStage('done') }
  catch (err) { setError('Invalid or expired code.') }
  finally { setSubmitting(false) }
}
```

Three views in one component, switched on `stage`:
1. **request**: email field → "Send recovery code"
2. **confirm**: code field + new-password field (with strength meter — reuse the
   component from Register) → "Reset password"
3. **done**: success message + link to `/login`

Reuse the same `<Card>` chrome as Login so the visual flows.

### Done when
- [ ] Submitting an email moves to the code+password view
- [ ] Strength meter visible on the new-password field, same rules
- [ ] Bad code shows "Invalid or expired code"
- [ ] Success view links back to `/login`; the new password works there

---

## Part 3 — Profile page

Owned by **Member A** in the work split, but it's the natural Phase 1 close so
whoever's around can build it. It's not the Admin panel — that's Phase 2.

### Files
- `src/pages/profile/Profile.jsx` (stub today)
- `src/pages/profile/Profile.module.css`

### Wiring (already exists)
`api/users.js` exports `getUser(id)` and `updateUser(id, data)`.
The route is `/profile/:id`.

### Behaviour matrix

| Viewer | Target | Shows |
|--------|--------|-------|
| Self | Self | All fields, **Edit** button |
| Anyone | PUBLIC profile | Full details, no Edit |
| Anyone | PRIVATE profile | Username + avatar only |
| SYSADMIN | Anyone | Full details + Edit + role/state controls (Phase 2 — punt for now) |

The "private profile shows only username + avatar" rule is enforced by the **backend**
(Member A, Step 1.4) — the frontend just renders whatever it gets. Don't double-filter.

### Implementation outline

```jsx
const { id } = useParams()
const { user: me, updateUserLocally } = useAuth()
const [profile, setProfile] = useState(null)
const [loading, setLoading]   = useState(true)
const [editing, setEditing]   = useState(false)
const [draft, setDraft]       = useState(null)
const { show } = useToast()

useEffect(() => {
  getUser(id).then(setProfile).catch(() => setProfile(null)).finally(() => setLoading(false))
}, [id])

const isSelf = me?.userId === id

async function handleSave() {
  try {
    const updated = await updateUser(id, draft)
    setProfile(updated); setEditing(false)
    if (isSelf) updateUserLocally({ username: updated.username })  // keep navbar in sync
    show('Profile updated', 'success')
  } catch (err) { show('Could not save changes', 'error') }
}
```

Render two modes:
- **View**: `<UserBadge>` at top, list of fields (skip absent ones — private profile
  payload is sparse), Edit button if `isSelf`.
- **Edit**: Inputs for every editable field + visibility radio + Save / Cancel.

### Fake-auth path
With no backend, `getUser()` will throw. Until Phase 1.4 lands, fall back to:
```js
const profile = isSelf ? me : null
```
and gate `setEditing(true)` on `isSelf` only — enough to demo Phase 1.

### Done when
- [ ] `/profile/u-alice` after logging in as alice shows her info + Edit button
- [ ] Edit → change full name → Save → toast appears, navbar updates if username changed
- [ ] `/profile/u-bob` while logged in as alice shows public view, no Edit button
- [ ] Loading state and 404 ("user not found") both handled

---

## Closing Phase 1

After these three pages plus the existing Login, Phase 1 is **done from D's side**.
Backend Phase 1 (Steps 1.1–1.4, Member A) still needs to land before the team can
demo the full flow on real data. Until then, keep `VITE_FAKE_AUTH=1` in `.env.local`.

When Member A's `/rest/auth/*` endpoints are deployed:
1. Remove `VITE_FAKE_AUTH` from `.env.local`
2. Remove the fake branches in `AuthContext.login()` and `api/auth.js` register stub
3. Re-test all four pages against the real backend
4. M1 milestone reached → unblock Phase 2

---

## On which model to use for *writing* guides

Building guides is a different job from implementing them. The guide is the
*specification* the implementation flows from — getting it wrong wastes hours;
getting it right makes the implementation almost mechanical.

A guide needs:
- **Judgement** about scope (what to spec vs. leave open)
- **Cross-file awareness** (which existing pieces to reuse, which contracts to lock now)
- **Risk-spotting** (the "lock these rules in `docs/contracts.md`" callouts above)
- **Conciseness** under pressure to over-explain

That's reasoning-heavy work. The right model is **Sonnet** (default choice) or
**Opus** (when the area is unfamiliar or the design space is wide). Haiku will
produce a plausible-looking guide that misses the architectural callouts —
exactly the bits that make a guide more than a checklist.

The flip side: once the guide exists, **Haiku is correct for implementing it**.
The reasoning is already done; the implementer is transcribing.

| Phase | Model | Why |
|-------|-------|-----|
| Write the guide | Sonnet / Opus | Architectural judgement, contract-lockdown decisions |
| Build from the guide | Haiku | Mechanical transcription of a well-specified plan |
| Debug failures | Sonnet | When implementation surfaces a gap the guide didn't anticipate |

Concrete recommendation for the rest of this project: **Sonnet for guides, Haiku
for the build, Sonnet for any "why isn't this working" stretch**. Opus is reserved
for the genuinely hard design moments — the F2b replication design and the gamification
idempotency proof on the backend are the obvious candidates ahead.
