# README — Backend Implementation Guide

Implements the Java/Jersey REST backend on App Engine. Owner: **Member A**.
Covers backend Phase 0 (scaffold) → Phase 1 (auth + RBAC).

> **Status (2026-06-12)**: Phase 0 + Phase 1 code complete. All five components
> (`UserRepository`, `AuthService`, `AuthResource`, `AuthenticationFilter` +
> `AuthorizationFilter`, `UserResource`) implemented and `mvn package` builds
> cleanly. Pending: GCP setup (doc 09) → emulator smoke test → deploy.
> Known stubs left for follow-up: recovery code persistence + email send in
> `AuthService.requestRecovery`, and Firestore pagination in
> `UserResource.listUsers`.

**Prerequisites**: GCP project must exist (see [09-GCP-SETUP-GUIDE.md](09-GCP-SETUP-GUIDE.md))
*before* you can run anything that touches Firestore. The scaffold itself (everything
through Step 3) can be written and `mvn compile`'d with no GCP at all.

---

## Local prerequisites (one-time)

- **JDK 21** (App Engine standard supports it)
- **Maven 3.9+** — `mvn -version` should print a 3.9.x line
- **Google Cloud SDK** — `gcloud --version`. Install per [09-GCP-SETUP-GUIDE.md §3](09-GCP-SETUP-GUIDE.md)
- **Firestore emulator** — comes with the gcloud SDK: `gcloud components install cloud-firestore-emulator`

---

## Phase 0 — Scaffold (½ day)

### Step 1 — Maven project

Create `backend/` next to `frontend/`. `backend/pom.xml`:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>pt.unl.fct.adc</groupId>
  <artifactId>readme-backend</artifactId>
  <version>1.0-SNAPSHOT</version>
  <packaging>war</packaging>

  <properties>
    <maven.compiler.source>21</maven.compiler.source>
    <maven.compiler.target>21</maven.compiler.target>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <jersey.version>3.1.5</jersey.version>
  </properties>

  <dependencies>
    <!-- JAX-RS / Jersey -->
    <dependency>
      <groupId>org.glassfish.jersey.containers</groupId>
      <artifactId>jersey-container-servlet</artifactId>
      <version>${jersey.version}</version>
    </dependency>
    <dependency>
      <groupId>org.glassfish.jersey.inject</groupId>
      <artifactId>jersey-hk2</artifactId>
      <version>${jersey.version}</version>
    </dependency>
    <dependency>
      <groupId>org.glassfish.jersey.media</groupId>
      <artifactId>jersey-media-json-jackson</artifactId>
      <version>${jersey.version}</version>
    </dependency>

    <!-- GCP -->
    <dependency>
      <groupId>com.google.cloud</groupId>
      <artifactId>google-cloud-firestore</artifactId>
      <version>3.18.0</version>
    </dependency>
    <dependency>
      <groupId>com.google.cloud</groupId>
      <artifactId>google-cloud-storage</artifactId>
      <version>2.40.0</version>
    </dependency>

    <!-- Servlet API (provided by App Engine runtime) -->
    <dependency>
      <groupId>jakarta.servlet</groupId>
      <artifactId>jakarta.servlet-api</artifactId>
      <version>6.0.0</version>
      <scope>provided</scope>
    </dependency>

    <!-- Tests -->
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.10.2</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.mockito</groupId>
      <artifactId>mockito-core</artifactId>
      <version>5.11.0</version>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <finalName>readme-backend</finalName>
    <plugins>
      <plugin>
        <groupId>com.google.cloud.tools</groupId>
        <artifactId>appengine-maven-plugin</artifactId>
        <version>2.7.0</version>
        <configuration>
          <projectId>GCLOUD_CONFIG</projectId>
          <version>1</version>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

### Step 2 — App Engine + Jersey config

`backend/src/main/webapp/WEB-INF/appengine-web.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<appengine-web-app xmlns="http://appengine.google.com/ns/1.0">
  <runtime>java21</runtime>
  <instance-class>F1</instance-class>
  <automatic-scaling>
    <min-instances>0</min-instances>
    <max-instances>2</max-instances>
  </automatic-scaling>
</appengine-web-app>
```
Keep `min-instances: 0` to stay on the free tier.

`backend/src/main/webapp/WEB-INF/web.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0">
  <servlet>
    <servlet-name>JerseyServlet</servlet-name>
    <servlet-class>org.glassfish.jersey.servlet.ServletContainer</servlet-class>
    <init-param>
      <param-name>jakarta.ws.rs.Application</param-name>
      <param-value>pt.unl.fct.adc.readme.RestApplication</param-value>
    </init-param>
    <load-on-startup>1</load-on-startup>
  </servlet>
  <servlet-mapping>
    <servlet-name>JerseyServlet</servlet-name>
    <url-pattern>/rest/*</url-pattern>
  </servlet-mapping>
</web-app>
```

### Step 3 — Package skeleton

```
backend/src/main/java/pt/unl/fct/adc/readme/
├── RestApplication.java          # Application subclass, registers resources + filters
├── resources/
│   ├── PingResource.java         # GET /rest/ping → "pong"
│   ├── AuthResource.java         # stub: register, login, logout, recover
│   └── UserResource.java         # stub
├── filters/
│   ├── AuthenticationFilter.java # stub (writes Step 1.3)
│   └── AuthorizationFilter.java  # stub (writes Step 1.3)
├── services/
│   └── AuthService.java          # business logic (testable, no JAX-RS imports)
├── repositories/
│   ├── FirestoreProvider.java    # singleton holder
│   └── UserRepository.java
├── entities/
│   ├── User.java                 # POJO mirroring users/{id}
│   ├── Token.java                # POJO mirroring tokens/{id}
│   └── Role.java                 # enum: END_USER / ACTIVITY_MANAGER / BACK_OFFICER / SYSADMIN
└── util/
    ├── PasswordUtil.java         # PBKDF2 hash + scoring (mirrors frontend rules)
    └── Errors.java               # JSON error response helper
```

Minimal contents:

```java
// RestApplication.java
@ApplicationPath("/rest")
public class RestApplication extends ResourceConfig {
  public RestApplication() {
    packages("pt.unl.fct.adc.readme.resources",
             "pt.unl.fct.adc.readme.filters");
    register(JacksonFeature.class);
  }
}

// PingResource.java — smoke test
@Path("/ping")
public class PingResource {
  @GET @Produces(MediaType.TEXT_PLAIN)
  public String ping() { return "pong"; }
}
```

**Step 3 done when**: `mvn package` succeeds, `mvn appengine:run` starts the local
dev server, `curl http://localhost:8080/rest/ping` returns `pong`.

---

## Phase 1 — Auth implementation

### Step 4 — `PasswordUtil` (½ day)

Two responsibilities, both pure functions (testable without Firestore):

#### 4.1 Strength scoring — must match the frontend exactly

| Rule | Points |
|------|-------|
| length ≥ 8 | +1 |
| length ≥ 12 | +1 |
| has lowercase AND uppercase | +1 |
| has digit | +1 |
| has symbol | +1 |

Then: ≤2 → weak · 3 → medium · 4–5 → strong. **Same as `src/util/password.js` —
record once in `docs/contracts.md` so drift is caught in review.**

```java
public record Strength(int score, String label, boolean strong) {}
public static Strength score(String pw) {
  if (pw == null || pw.isEmpty()) return new Strength(0, "empty", false);
  int p = 0;
  if (pw.length() >= 8)  p++;
  if (pw.length() >= 12) p++;
  if (pw.matches(".*[a-z].*") && pw.matches(".*[A-Z].*")) p++;
  if (pw.matches(".*\\d.*")) p++;
  if (pw.matches(".*[^A-Za-z0-9].*")) p++;
  if (p <= 2) return new Strength(p, "weak",   false);
  if (p <= 3) return new Strength(p, "medium", false);
  return       new Strength(p, "strong", true);
}
```

#### 4.2 Hashing — PBKDF2 with per-user salt

- Random 16-byte salt per user
- PBKDF2WithHmacSHA512, 100 000 iterations, 256-bit output
- Store as `iter:saltBase64:hashBase64` so future re-tuning is possible

Tests: same password + different salts → different hashes; verify() round-trips.

### Step 5 — Firestore wiring

```java
// FirestoreProvider.java
public final class FirestoreProvider {
  private static Firestore db;
  public static synchronized Firestore get() {
    if (db == null) db = FirestoreOptions.getDefaultInstance().getService();
    return db;
  }
}
```

The SDK reads credentials from `GOOGLE_APPLICATION_CREDENTIALS` locally and uses the
App Engine service account in production — see GCP guide §4.

`UserRepository`: thin wrapper around `db.collection("users")` with `findByUsername`,
`save`, `findById`. **No business logic here** — keep it boring.

### Step 6 — Auth endpoints

`AuthResource` is **thin** — delegates to `AuthService`:

```
POST   /rest/auth/register      → AuthService.register(RegisterRequest)
POST   /rest/auth/login         → AuthService.login(LoginRequest) → { token, userId, username, role }
DELETE /rest/auth/logout        → AuthService.logout(tokenId)
POST   /rest/auth/recover       → AuthService.requestRecovery(email)
POST   /rest/auth/recover/confirm → AuthService.confirmRecovery(email, code, newPassword)
```

**Critical contract**: login failures (bad creds) return **403**, not 401.
Reason: the frontend's API client treats 401 as "expired token" and force-redirects to
`/login?expired=1`. Reserving 401 for expired tokens keeps that behaviour clean.

Token lifecycle:
- `tokens/{uuid}` document with `userId`, `role`, `createdAt`, `expiresAt` (creation + 2h)
- Logout deletes the doc
- Password change deletes **all** tokens for that user (recovery confirm too)

### Step 7 — Filters

```java
// AuthenticationFilter — @Provider, @PreMatching
// 1. Skip if @PermitAll or path under /rest/auth/{register,login,recover,recover/confirm}
// 2. Read Authorization: Bearer
// 3. Look up token; expired or missing → 401 + delete doc if expired
// 4. Re-read users/{userId} (role may have changed); state != ACTIVE → 403
// 5. Set SecurityContext with caller's { userId, role }
```

```java
// AuthorizationFilter — @Provider, runs after AuthenticationFilter
// Inspect resource method for @RolesAllowed; reject 403 if mismatch.
```

Test matrix (one protected dummy endpoint × every case): no header, expired, deleted,
wrong role, right role.

### Step 8 — User profile + admin endpoints

```
GET    /rest/users/{id}          # visibility-aware: PRIVATE → only username+avatar
PUT    /rest/users/{id}          # self or SysAdmin
PUT    /rest/users/{id}/role     # SysAdmin only @RolesAllowed("SYSADMIN")
PUT    /rest/users/{id}/state    # SysAdmin only
GET    /rest/users               # SysAdmin only (paged list)
```

The "private profile leaks only username+avatar" rule lives **only here** (Architecture §3) —
do not duplicate it in the frontend. Tests must include "PRIVATE profile fetched by stranger".

---

## Local development loop

```bash
# Terminal 1 — Firestore emulator
gcloud emulators firestore start --host-port=localhost:8081
export FIRESTORE_EMULATOR_HOST=localhost:8081

# Terminal 2 — backend
cd backend
mvn appengine:run     # → http://localhost:8080

# Terminal 3 — frontend (proxies /rest → localhost:8080)
cd ../frontend
npm run dev
```

With the emulator, **no GCP credentials needed**. Switch to real Firestore by unsetting
`FIRESTORE_EMULATOR_HOST` and pointing `GOOGLE_APPLICATION_CREDENTIALS` at the service
account JSON.

---

## Done when (Phase 1 backend complete = M1)

- [ ] `curl POST /rest/auth/register` creates a user; weak password → 400
- [ ] `curl POST /rest/auth/login` returns a token; wrong password → 403
- [ ] `curl GET /rest/users/{id}` with valid token → 200; no token → 401
- [ ] Promote a user to SYSADMIN via Firestore console; that token's next call hits SysAdmin endpoints (role re-read on every request)
- [ ] Recovery flow: request code → confirm new password → old tokens invalidated
- [ ] Frontend with `VITE_FAKE_AUTH` removed logs in against the real backend

Effort: ~3–4 days of focused work for Member A, assuming GCP is already set up.

---

## Cross-references

- Data model: [01-ARCHITECTURE.md §3](01-ARCHITECTURE.md)
- API conventions: [01-ARCHITECTURE.md §4](01-ARCHITECTURE.md)
- GCP setup: [09-GCP-SETUP-GUIDE.md](09-GCP-SETUP-GUIDE.md)
- Frontend strength rules: `frontend/src/util/password.js`
