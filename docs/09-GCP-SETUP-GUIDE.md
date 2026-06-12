# README — Google Cloud Setup Guide

Everything the team needs to do in the GCP Console + local terminal to make the
backend deployable. Owner: **Member A (DevOps hat)**. One-time work, ~½ day.

Outcome: a GCP project with App Engine, Firestore (native mode), Cloud Storage,
and Maps API enabled; a service account key for local development; the team's
laptops authenticated to deploy.

---

## ⚠️ Irreversible decisions — read first

Three choices cannot be undone. Get them right:

1. **GCP region**: pick **`europe-west1`** (Belgium, EU data residency, lowest
   latency from Portugal). Whatever you pick here applies to App Engine *and*
   Firestore — they must match. Cannot be changed without deleting the project.

2. **Firestore mode**: pick **Native mode**, NOT Datastore mode. Native is what
   gives us realtime listeners (= event chat with no websocket code). The toggle
   only appears once, at first creation.

3. **App Engine app**: per project, you can create exactly one App Engine app, and
   its region is permanent. Don't click through this step idly.

Mistakes here mean creating a new project — losing nothing real on day 1, but very
annoying on day 30.

---

## Step 1 — Account & billing (15 min)

1. Sign in to [console.cloud.google.com](https://console.cloud.google.com) with a Google account.
2. If you've never used GCP, you get **$300 free credit** for 90 days — claim it.
   Even after, the services this project uses fit comfortably inside the **always-free**
   tier (F1 instances, 1 GB Firestore reads/day, 5 GB Storage).
3. Create a billing account if prompted; credit card required, but you won't be charged
   if step 4 is honoured.
4. **Set a budget alert** before anything else: Billing → Budgets & alerts → Create budget
   → €5/month with email alert at 50%, 90%, 100%. This is the safety net.

---

## Step 2 — Project creation (10 min)

1. Top bar → project dropdown → **New Project**
2. **Name**: `readme-bookworms` (also becomes the project ID — must be globally unique;
   if taken, add a suffix like `-2026`)
3. **Organization / Billing account**: link the one from Step 1
4. Wait ~30s, then **switch the console to the new project** (top bar)

> Note the **Project ID** somewhere — you'll paste it into `pom.xml`, frontend env, and
> every `gcloud` command. It's NOT the human-readable name.

---

## Step 3 — Install Google Cloud SDK locally (15 min)

Each team member does this on their own machine.

**Windows**: download installer from [cloud.google.com/sdk/docs/install](https://cloud.google.com/sdk/docs/install)
**macOS**: `brew install --cask google-cloud-sdk`
**Linux**: use the apt/yum repo from the same page

Verify: `gcloud --version` should print SDK + components.

Then authenticate:
```bash
gcloud auth login                           # opens browser
gcloud config set project readme-bookworms  # your Project ID
gcloud components install app-engine-java
gcloud components install cloud-firestore-emulator
```

`gcloud auth login` authenticates **your user account**. For Firestore SDK access from
Java, you also need:
```bash
gcloud auth application-default login
```
This writes `~/.config/gcloud/application_default_credentials.json` which the Firestore
client picks up automatically when running locally.

---

## Step 4 — Enable APIs (10 min)

Console → APIs & Services → Library. Enable, one by one:
- **App Engine Admin API**
- **Cloud Firestore API**
- **Cloud Storage API**
- **Maps JavaScript API** (frontend, Phase 3)
- **Cloud Build API** (auto-used by `gcloud app deploy`)

Or in one shot from the terminal:
```bash
gcloud services enable \
  appengine.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com \
  maps-backend.googleapis.com \
  cloudbuild.googleapis.com
```

---

## Step 5 — Create App Engine application (10 min, irreversible region)

```bash
gcloud app create --region=europe-west1
```
That's the whole step. Skip "language/runtime" — App Engine standard infers it from
your deploy.

---

## Step 6 — Create Firestore (5 min, irreversible mode)

1. Console → Firestore → **Create database**
2. **Select Native mode** (not Datastore) — see warning at top
3. **Location**: `europe-west1` (must match App Engine)
4. Click Create, wait ~30s
5. **Verify**: Console → Firestore → Data should show an empty database

---

## Step 7 — Create Cloud Storage bucket (5 min)

```bash
gsutil mb -l europe-west1 gs://readme-bookworms-uploads
```
Make sub-prefixes public-read so avatars/covers can be embedded directly:
```bash
gsutil iam ch allUsers:objectViewer gs://readme-bookworms-uploads
```
(This makes the whole bucket public-read. If you want finer control, do it per-object
via signed URLs — but for course scope, public-read on a dedicated uploads bucket is fine.)

---

## Step 8 — Service account for local development (15 min)

App Engine in production uses its own service account automatically. Locally, you need
credentials. Two ways:

### Option A — Application Default Credentials (simpler, recommended)

Already done if you ran `gcloud auth application-default login` in Step 3. The Firestore
client just finds it. Move on.

### Option B — Service account JSON key (use only if A doesn't work)

1. Console → IAM & Admin → Service Accounts → **Create service account**
2. Name `readme-local-dev`, ID auto-fills
3. Roles: **Cloud Datastore User** + **Storage Object Admin**
4. Done. Click into the new account → Keys → **Add Key** → JSON
5. Save the downloaded file outside the repo (e.g. `~/secrets/readme-local-dev.json`)
6. **Never commit it.** Verify `.gitignore` contains `*.json` under a secrets path
7. Set in your shell profile:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="$HOME/secrets/readme-local-dev.json"
   ```

> Anyone given this JSON has full read/write on your Firestore. Treat it like a password.

---

## Step 9 — First deployment (10 min)

```bash
cd backend
mvn package appengine:deploy
```

First deploy takes 3–5 min (Cloud Build provisions). After:
```
https://readme-bookworms.ew.r.appspot.com
```
That URL is your production backend. Hit `/rest/ping` to confirm.

Subsequent deploys are ~1 min — same command.

---

## Step 10 — Maps API key (10 min, frontend Phase 3)

1. Console → APIs & Services → Credentials → **Create credentials → API key**
2. Click the key → **Application restrictions**: HTTP referrers
3. Add: `http://localhost:5173/*`, `https://readme-bookworms.ew.r.appspot.com/*`
4. **API restrictions**: limit to **Maps JavaScript API** only
5. Paste the key into `frontend/.env.local`:
   ```
   VITE_GOOGLE_MAPS_KEY=AIza...
   ```
   This file is git-ignored. Don't put it in `.env` (which IS committed).

The restrictions matter — an unrestricted Maps key in a public repo can rack up
thousands of euros in usage within hours.

---

## Done when

- [ ] `gcloud app browse` opens your deployed app and `/rest/ping` returns `pong`
- [ ] Firestore console shows `users/` collection after first registration
- [ ] Local backend runs without `mvn` errors when `GOOGLE_APPLICATION_CREDENTIALS`
      (or ADC) is set
- [ ] Storage bucket exists and a test image is publicly viewable
- [ ] Budget alert is configured at €5/month
- [ ] Maps key works on `localhost` and the deployed origin

---

## Cost watching

| Service | Free tier (always) | Risk |
|---------|--------------------|------|
| App Engine F1 | 28 instance-hours/day | Fine if `min-instances: 0` |
| Firestore | 50K reads, 20K writes, 1 GB stored / day | Fine for course scale |
| Cloud Storage | 5 GB stored, 1 GB egress/month | Fine |
| Maps JS API | $200/month credit | Heavy — but ample for demos |

The two ways this bites:
- Forgetting `min-instances: 0` in `appengine-web.xml` (keeps instances warm = €)
- Unrestricted Maps key getting scraped

Both are blocked by the budget alert in Step 1.

---

## Tearing down (after the course)

```bash
gcloud projects delete readme-bookworms
```
One command. Stops all billing forever. Do this once the grade is in.

---

## Cross-references

- Backend code: [08-BACKEND-IMPLEMENTATION-GUIDE.md](08-BACKEND-IMPLEMENTATION-GUIDE.md)
- Architecture: [01-ARCHITECTURE.md](01-ARCHITECTURE.md)
- Why these services: [02-TECHNOLOGIES.md](02-TECHNOLOGIES.md)
