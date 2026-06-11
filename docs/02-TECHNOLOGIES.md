# README — Technology Stack

## 1. At a glance

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Hosting / compute | **Google App Engine** (standard, Java 21) | REST backend + serves the frontend's static files |
| REST framework | **JAX-RS / Jersey** | Endpoints, filters, JSON via Jackson |
| Database | **Firestore (native mode)** | All entities; realtime listeners for chat |
| Object storage | **Google Cloud Storage** | Event images, avatar assets, book covers |
| Frontend | **React + Vite** (responsive PWA) | Single client for desktop + phone |
| Maps | **Google Maps JavaScript API** | Event/swap pins, pin-drop picker, deep links to Waze/GMaps |
| Barcode | **html5-qrcode** (ZXing-based) | EAN-13/ISBN scanning with the phone camera in-browser |
| Book metadata | **Open Library API** (fallback: Google Books) | ISBN → title/author/cover; free, no key needed |
| Realtime chat reads | **Firebase Web SDK (Firestore)** | Live message streams without websocket code |
| Build | **Maven** (backend) · **npm/Vite** (frontend) | |
| Auth | Custom bearer tokens + **PBKDF2** password hashing | Roles + expiry under our control |
| CI / quality | **GitHub + GitHub Actions** | Build + test on every PR; deploy from main |

## 2. Why these choices

- **App Engine standard**: zero server management, free tier covers a course project,
  `gcloud app deploy` is the whole release process. Mandated platform for ADC.
- **Firestore native mode (not Datastore mode)**: the realtime listener feature implements
  requirement 2.5 (event chat) without websockets, polling, or extra infrastructure.
  Everything else uses it as a plain document DB.
- **React + Vite PWA instead of a native app**: one codebase for all devices; modern browser
  camera APIs make barcode scanning (req 2.7) work on phones; "Add to Home Screen" gives an
  app-like experience for the demo.
- **html5-qrcode**: pure-JS, wraps ZXing, reads EAN-13 (book barcodes are ISBNs) reliably with
  the rear camera.
- **Open Library**: turns a scanned ISBN into title/author/cover with a single unauthenticated
  GET — keeps the book catalog effortless.
- **Custom tokens over Firebase Auth**: the course evaluates that we implement IAM ourselves
  (password strength, recovery, roles); Firebase Auth would hide exactly the part being graded.

## 3. GCP services & required APIs

| Service | Used for | Console setup |
|---------|----------|---------------|
| App Engine | Backend + static hosting | Create app, pick region `europe-west1` |
| Firestore | Database | Create in **native mode**, same region |
| Cloud Storage | Images | One bucket, public-read for avatars/covers |
| Maps JavaScript API | Map UI | Enable API, create browser key (HTTP-referrer restricted) |
| Cloud Build | Triggered by `gcloud app deploy` | Enabled automatically |
| IAM | Service account for backend → Firestore/Storage | Default App Engine SA is enough |

> **Budget**: stay on the free tier — F1 instances, `min_instances: 0`,
> Maps API free $200/month credit is plenty. Set a billing alert at €5 anyway.

## 4. Key dependencies

**Backend (`pom.xml`)**
```xml
org.glassfish.jersey.containers : jersey-container-servlet
org.glassfish.jersey.media     : jersey-media-json-jackson
com.google.cloud               : google-cloud-firestore
com.google.cloud               : google-cloud-storage
org.junit.jupiter              : junit-jupiter (tests)
org.mockito                    : mockito-core (tests)
```

**Frontend (`package.json`)**
```
react · react-router-dom
firebase                       (Firestore realtime listeners for chat)
html5-qrcode                   (barcode scanning)
@vis.gl/react-google-maps      (Maps integration)
vite + vite-plugin-pwa
```

## 5. Local development & deployment

```bash
# Backend — run locally against the Firestore emulator
gcloud emulators firestore start --host-port=localhost:8081
mvn appengine:run                       # http://localhost:8080

# Frontend — dev server proxying /rest to the local backend
npm run dev                             # http://localhost:5173

# Deploy (frontend build is copied into the backend's static dir first)
npm run build && mvn clean package
gcloud app deploy target/readme-1.0/    # single deploy serves API + app
```

**Repository layout (single GitHub repo)**
```
readme/
├── backend/        # Maven project (App Engine)
├── frontend/       # React/Vite project
├── docs/           # this documentation + report material
└── .github/workflows/ci.yml
```

## 6. Testing strategy

| Level | Tool | Owner |
|-------|------|-------|
| Unit tests on `services/` | JUnit 5 + Mockito (Firestore mocked) | each member, own area |
| API integration tests | REST Assured against `mvn appengine:run` + Firestore emulator | each member, own endpoints |
| Manual E2E script | Checklist per demo scenario (register → trade → event → chat → coins) | rotating before each milestone |
