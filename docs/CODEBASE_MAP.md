# ScholarMatch Codebase Map & Knowledge Graph

This document is the complete technical reference for **ScholarMatch**. Feed this file to any developer or AI coding assistant to give full context on the repository structure, database schema, backend modules, API contracts, frontend state flow, and debugging entry points.

---

## 1. Project File Tree

```text
ScholarMatch/
├── .env.example                                  # Template for DATABASE_URL, ANTHROPIC_API_KEY, OPENALEX_API_KEY
├── .gitignore                                    # Ignores node_modules/, .next/, .env*, *.tsbuildinfo, .DS_Store, __pycache__/
├── AGENTS.md                                     # Next.js agent rules + repo docs/commit workflow rules
├── next-env.d.ts                                 # Next.js generated TypeScript declarations
├── next.config.ts                                # devIndicators:false, allowedDevOrigins, /dashboard/* permanent redirects
├── package.json                                  # Scripts & dependencies (Next 16, React 19, pg, mammoth, lucide-react)
├── README.md                                     # Setup instructions (Local PostgreSQL & Supabase), commands, overview
├── tsconfig.json                                 # Strict TS config with @/* -> ./* path alias
├── yarn.lock                                     # Yarn v1 lockfile (dependencies also installable via npm)
│
├── app/
│   ├── globals.css                               # Full custom CSS design system (no Tailwind; shell, cards, admin, auth, responsive)
│   ├── layout.tsx                                # Root HTML layout, metadata, viewport themeColor
│   ├── page.tsx                                  # "/" server redirect -> "/dashboard"
│   ├── sign-in/
│   │   └── page.tsx                              # Public sign-in page (reads ?error, strips password query params)
│   ├── sign-up/
│   │   └── page.tsx                              # Public sign-up page (reads ?error, strips password query params)
│   │
│   ├── (protected)/                              # Student Route Group (URL does not include "(protected)")
│   │   ├── layout.tsx                            # Auth guard: requires user & !isAdmin; wraps ScholarMatchProvider + DashboardShell
│   │   ├── dashboard/page.tsx                    # /dashboard -> OverviewScreen
│   │   ├── profile/page.tsx                      # /profile -> ProfileScreen (maps ?error query codes to AccountProfile)
│   │   ├── opportunities/page.tsx                # /opportunities -> OpportunitiesScreen
│   │   ├── opportunities/[id]/page.tsx           # /opportunities/[id] -> OpportunityDetail
│   │   ├── professors/page.tsx                   # /professors -> ProfessorsScreen
│   │   ├── professors/[id]/page.tsx              # /professors/[id] -> ProfessorDetail
│   │   ├── outreach/page.tsx                     # /outreach -> OutreachScreen
│   │   ├── applications/page.tsx                 # /applications -> ApplicationsScreen
│   │   └── settings/page.tsx                     # /settings -> SettingsScreen
│   │
│   ├── (admin)/                                  # Admin Route Group (URL does not include "(admin)")
│   │   ├── layout.tsx                            # Auth guard: requires user & isAdmin; wraps ScholarMatchProvider + DashboardShell
│   │   └── admin/
│   │       ├── page.tsx                          # /admin -> AdminPanel (section="overview")
│   │       ├── users/page.tsx                    # /admin/users -> AdminPanel (section="users")
│   │       ├── cvs/page.tsx                      # /admin/cvs -> CvProfiles
│   │       ├── professors/page.tsx               # /admin/professors -> AdminPanel (section="professors")
│   │       ├── website/page.tsx                  # /admin/website -> AdminPanel (section="website")
│   │       └── exports/page.tsx                  # /admin/exports -> AdminPanel (section="exports")
│   │
│   └── api/
│       ├── auth/
│       │   ├── signup/route.ts                   # POST: register user, create session, set HTTP-only cookie
│       │   ├── signin/route.ts                   # POST: verify password, issue session, set cookie, redirect admin vs student
│       │   ├── signout/route.ts                  # POST: delete auth_sessions row, expire cookie
│       │   ├── account/route.ts                  # POST: update name/email after verifying currentPassword
│       │   └── password/route.ts                 # POST: verify currentPassword, update hash, revoke old sessions, issue new cookie
│       ├── workspace/route.ts                    # GET: load user_workspaces + platform_catalog; PUT: validate & upsert Store JSON
│       ├── openalex/route.ts                     # GET ?q=...: cached OpenAlex /works author lookup (max 18 authors)
│       ├── scholar/
│       │   ├── profile/route.ts                  # POST: validate Scholar URL, run Python parser -> affiliation, h-index, tags
│       │   └── discover/route.ts                 # POST: run Python label: discovery + rankScholarCandidates()
│       ├── ai/
│       │   └── extract/route.ts                  # POST FormData(file): PDF/DOCX(mammoth)/TXT/MD -> Anthropic Claude JSON extraction
│       └── admin/
│           ├── route.ts                          # GET/PATCH/DELETE: list/inspect/edit/role-toggle/delete users & workspaces
│           ├── catalog/route.ts                  # GET/PUT: read & replace shared opportunities + professors in platform_catalog
│           ├── cvs/route.ts                      # GET: list all users' saved profile fields from user_workspaces
│           └── export/route.ts                   # GET ?type=personal|academic: formula-safe UTF-8 BOM CSV export
│
├── components/
│   ├── auth/
│   │   └── auth-form.tsx                         # Dual signin/signup client form (POST JSON to /api/auth/* + HTML fallback)
│   ├── admin/
│   │   ├── admin-panel.tsx                       # Unified admin UI for overview, users, professors, website/routes, exports
│   │   └── cv-profiles.tsx                       # Searchable expandable list of users' saved CV-derived profile fields
│   └── scholarmatch/
│       ├── provider.tsx                          # Global student React Context: state, DB sync, localStorage backup, actions
│       ├── dashboard-shell.tsx                   # Persistent sidebar, breadcrumb topbar, sign-out, mobile bottom nav, toast
│       ├── routes.ts                             # View <-> canonical path mapping (VIEW_PATHS, pathToView)
│       ├── ui.tsx                                # Shared nav array, stages, Ring, ScoreBar, Empty, formatting helpers
│       ├── account-profile.tsx                   # Account name/email & password change cards rendered inside /profile
│       └── screens/
│           ├── overview.tsx                      # /dashboard: KPI cards, profile ring, gap actions, top 4 professors
│           ├── profile.tsx                       # /profile: AccountProfile, CV upload/paste + basic/AI extract, profile form
│           ├── explore.tsx                       # /opportunities: search/country/funded filters, inline breakdown, track
│           ├── opportunity-detail.tsx            # /opportunities/[id]: full eligibility, 4-bar score breakdown, gaps, track
│           ├── recommendations.tsx               # /professors: OpenAlex search, private custom professor form, ranked cards
│           ├── professor-detail.tsx              # /professors/[id]: topics, representative work, draft/track actions
│           ├── outreach.tsx                      # /outreach: generated drafts per recipient, approval toggle, clipboard copy
│           ├── tracker.tsx                       # /applications: 5-column Kanban board (stage select + delete)
│           └── settings.tsx                      # /settings: account summary, JSON workspace export, reset to demo defaults
│
├── database/
│   ├── schema.sql                                # Base PostgreSQL DDL (users, user_workspaces, platform_catalog, auth_sessions)
│   └── admin-panel-migration.sql                 # Idempotent migration adding is_admin, email index, workspace & catalog tables
│
├── docs/
│   ├── ABOUT_PROJECT.md                          # Concise overview, problem, solution, tech stack, and core features
│   ├── BACKLOG.md                                # Master product backlog + Sprint 1-6 tracker ([x] / [ ])
│   ├── CODEBASE_MAP.md                           # This file: architecture, dependencies, schemas, symbol map
│   └── ORIGINAL_PROJECT_PLAN.md                  # Initial revision-4 product plan and 60-day / 7-day roadmap
│
├── lib/
│   ├── auth.ts                                   # server-only: scrypt hashing, SHA-256 session tokens, PostgreSQL auth queries
│   ├── auth-http.ts                              # server-only: dual JSON + form-urlencoded request/response/cookie helpers
│   ├── catalog.ts                                # server-only: getPlatformCatalog (auto-seeds defaults), savePlatformCatalog
│   ├── data.ts                                   # Shared TS types + initialProfile, opportunities[10], sampleProfessors[6]
│   ├── db.ts                                     # server-only: globalThis pg.Pool singleton from process.env.DATABASE_URL
│   ├── matching.ts                               # Pure scoring/extraction/drafting functions (client & server safe)
│   ├── scholar-matching.ts                       # Verified-domain hard filter, synonym/exact tag overlap, h-index ranker
│   ├── scholar-matching.test.ts                  # Node test suite for rankScholarCandidates & priority logic
│   ├── scholar-runner.ts                         # server-only: execFile wrapper invoking scripts/scholar_scraper.py
│   └── workspace-validation.ts                   # Strict runtime schema validators (isValidProfile, isValidWorkspace)
│
└── scripts/
    ├── create-demo-accounts.mjs                  # CLI script: seeds student@scholarmatch.local & admin@scholarmatch.local
    ├── create-demo-user.mjs                      # CLI script: seeds demo@scholarmatch.local (non-admin)
    ├── requirements.txt                          # Python dependencies (beautifulsoup4, requests)
    ├── scholar_scraper.py                        # BeautifulSoup Google Scholar profile parser & throttled label: discovery
    └── test_scholar_scraper.py                   # Python unittest suite for HTML parsing, throttling & block detection
```

---

## 2. Tech Stack & Runtime Summary

| Layer | Choice | Notes |
|---|---|---|
| **Framework** | Next.js `^16.0.0` (App Router) | Server Components for layouts/auth guards; Client Components for interactive screens; Node.js runtime (`export const runtime = "nodejs"`) on DB/file routes |
| **UI & Styling** | React `^19.0.0`, TypeScript `^5.6.0`, `lucide-react`, custom CSS | Zero Tailwind; all styling lives in [`app/globals.css`](../app/globals.css) |
| **Database** | PostgreSQL via `pg` `^8.23.1` | Raw parameterized SQL queries via `Pool` in [`lib/db.ts`](../lib/db.ts); compatible with local PostgreSQL or managed PostgreSQL (e.g., Supabase, Neon) |
| **Auth** | Custom cookie sessions + Node `crypto` | `scrypt` per-user 16-byte random salt (`scrypt$<salt>$<key>`); SHA-256 session token hash stored in `auth_sessions`; HTTP-only `scholarmatch_session` cookie (7 days TTL) |
| **Document Parsing** | `mammoth` `^1.11.0` + native PDF base64 | `.docx` parsed to text with `mammoth`; `.pdf` sent directly as base64 `document` block to Claude; `.txt`/`.md` read as text |
| **External APIs & Workers** | OpenAlex `/works`, Anthropic `/v1/messages`, Python `scholar_scraper.py` | OpenAlex key optional; AI extraction requires `ANTHROPIC_API_KEY`; Scholar worker uses `beautifulsoup4` + `requests` (`PYTHON_BIN` optional, defaults to `python`) |

---

## 3. Visual Knowledge Graph

### 3.1 Full-Stack Architecture & Data Dependencies

```mermaid
flowchart TD
    Browser["Browser Client"]

    subgraph Layouts["Server Layout Guards"]
        RootPage["app/page.tsx -> redirect /dashboard"]
        AuthPages["/sign-in & /sign-up -> AuthForm"]
        ProtectedLayout["app/(protected)/layout.tsx\nrequires user and !isAdmin"]
        AdminLayout["app/(admin)/layout.tsx\nrequires user and isAdmin"]
    end

    subgraph ClientState["Client Context & Panels"]
        Provider["ScholarMatchProvider\ncomponents/scholarmatch/provider.tsx"]
        StudentScreens["Student Screens\nOverview, Profile, Explore, Professors, Outreach, Tracker, Settings"]
        AdminPanel["AdminPanel & CvProfiles\ncomponents/admin/*"]
        LocalStorage["Browser Storage\nlocalStorage + sessionStorage"]
    end

    subgraph ApiRoutes["Next.js Route Handlers (app/api/*)"]
        AuthApi["/api/auth/*\nsignup, signin, signout, account, password"]
        WorkspaceApi["/api/workspace\nGET & PUT"]
        OpenAlexApi["/api/openalex\nGET ?q=..."]
        ScholarApi["/api/scholar/*\nPOST profile & discover"]
        AiExtractApi["/api/ai/extract\nPOST FormData"]
        AdminApi["/api/admin/*\nusers, cvs, catalog, export"]
    end

    subgraph CoreLib["Shared & Server Libraries (lib/* + scripts/*)"]
        AuthLib["lib/auth.ts + lib/auth-http.ts"]
        CatalogLib["lib/catalog.ts"]
        MatchingLib["lib/matching.ts + lib/data.ts"]
        ScholarLib["lib/scholar-matching.ts + lib/scholar-runner.ts"]
        PyWorker["scripts/scholar_scraper.py\nBeautifulSoup + requests"]
        ValidationLib["lib/workspace-validation.ts"]
        DbLib["lib/db.ts (pg Pool)"]
    end

    subgraph ExternalAndDb["Persistence & External Services"]
        PG["PostgreSQL\nusers, auth_sessions, user_workspaces, platform_catalog"]
        OpenAlex["api.openalex.org/works"]
        GoogleScholar["scholar.google.com/citations"]
        Anthropic["api.anthropic.com/v1/messages"]
    end

    Browser --> RootPage
    Browser --> AuthPages
    Browser --> ProtectedLayout
    Browser --> AdminLayout

    AuthPages --> AuthApi
    ProtectedLayout --> Provider
    AdminLayout --> Provider
    AdminLayout --> AdminPanel
    Provider --> StudentScreens
    Provider <--> LocalStorage

    StudentScreens --> Provider
    Provider --> WorkspaceApi
    Provider --> OpenAlexApi
    Provider --> ScholarApi
    Provider --> AiExtractApi
    AdminPanel --> AdminApi
    StudentScreens --> MatchingLib
    StudentScreens --> ScholarLib
    Provider --> MatchingLib
    Provider --> ScholarLib
    Provider --> ValidationLib

    AuthApi --> AuthLib
    WorkspaceApi --> AuthLib
    WorkspaceApi --> CatalogLib
    WorkspaceApi --> ValidationLib
    WorkspaceApi --> DbLib
    OpenAlexApi --> AuthLib
    OpenAlexApi --> OpenAlex
    ScholarApi --> AuthLib
    ScholarApi --> ScholarLib
    ScholarLib --> PyWorker
    PyWorker --> GoogleScholar
    AiExtractApi --> AuthLib
    AiExtractApi --> Anthropic
    AdminApi --> AuthLib
    AdminApi --> CatalogLib
    AdminApi --> ValidationLib
    AdminApi --> DbLib

    AuthLib --> DbLib
    CatalogLib --> DbLib
    DbLib --> PG
```

### 3.2 Frontend State, Provider & Component Wiring

```mermaid
flowchart LR
    Provider["ScholarMatchProvider\n(store, catalog, filters, liveProfessors, actions)"]
    Shell["DashboardShell\n(sidebar, topbar, mobile nav, toast)"]
    Routes["routes.ts + ui.tsx\n(VIEW_PATHS, pathToView, Ring, ScoreBar, Empty)"]

    Overview["screens/overview.tsx"]
    Profile["screens/profile.tsx"]
    AccountProf["account-profile.tsx"]
    Explore["screens/explore.tsx"]
    OppDetail["screens/opportunity-detail.tsx"]
    Recs["screens/recommendations.tsx"]
    ProfDetail["screens/professor-detail.tsx"]
    Outreach["screens/outreach.tsx"]
    Tracker["screens/tracker.tsx"]
    Settings["screens/settings.tsx"]

    Provider --> Shell
    Shell --> Routes
    Provider --> Overview
    Provider --> Profile
    Profile --> AccountProf
    AccountProf --> Provider
    Provider --> Explore
    Provider --> OppDetail
    Provider --> Recs
    Provider --> ProfDetail
    Provider --> Outreach
    Provider --> Tracker
    Provider --> Settings
```

### 3.3 Authentication & Role Routing Flow

```mermaid
flowchart TD
    Req["Incoming Request"] --> Cookie{"scholarmatch_session\ncookie present?"}
    Cookie -- "No" --> RedirectSignIn["Redirect /sign-in or 401"]
    Cookie -- "Yes" --> HashQuery["SHA-256 hash token\nJOIN auth_sessions + users\nWHERE expires_at > NOW"]
    HashQuery -- "Not found / expired" --> RedirectSignIn
    HashQuery -- "Valid AuthUser" --> RoleCheck{"user.isAdmin?"}
    RoleCheck -- "false (Student)" --> StudentArea["Allow app/(protected)/*\nBlock app/(admin)/* -> redirect /dashboard"]
    RoleCheck -- "true (Admin)" --> AdminArea["Allow app/(admin)/*\nBlock app/(protected)/* -> redirect /admin"]
```

---

## 4. PostgreSQL Database Schema & Access Map

Defined in [`database/schema.sql`](../database/schema.sql) and [`database/admin-panel-migration.sql`](../database/admin-panel-migration.sql):

| Table | Columns | Constraints / Indexes | Readers & Writers |
|---|---|---|---|
| `users` | `id` (BIGINT IDENTITY PK), `name` (VARCHAR 100), `email` (VARCHAR 254), `password_hash` (VARCHAR 255), `is_admin` (BOOLEAN DEFAULT FALSE), `created_at` (TIMESTAMPTZ) | `users_email_lower_unique` on `LOWER(email)` | `lib/auth.ts`, `app/api/admin/route.ts`, `app/api/admin/cvs/route.ts`, `app/api/admin/export/route.ts`, `scripts/create-demo-*.mjs` |
| `auth_sessions` | `token_hash` (CHAR 64 PK), `user_id` (BIGINT FK -> `users.id` ON DELETE CASCADE), `expires_at` (TIMESTAMPTZ), `created_at` (TIMESTAMPTZ) | `auth_sessions_user_id_idx`, `auth_sessions_expires_at_idx` | `lib/auth.ts` (`issueSession`, `registerUser`, `changePassword`, `getAuthenticatedUser`, `revokeSession`) |
| `user_workspaces` | `user_id` (BIGINT PK FK -> `users.id` ON DELETE CASCADE), `data_json` (JSONB), `updated_at` (TIMESTAMPTZ) | 1:1 per user | `app/api/workspace/route.ts`, `app/api/admin/route.ts`, `app/api/admin/cvs/route.ts`, `app/api/admin/export/route.ts` |
| `platform_catalog` | `catalog_key` (VARCHAR 32 PK), `data_json` (JSONB), `updated_at` (TIMESTAMPTZ) | Keys: `"opportunities"`, `"professors"` | `lib/catalog.ts` (`getPlatformCatalog` auto-seeds defaults on first read; `savePlatformCatalog` upserts via transaction) |

---

## 5. Backend Modules & Business Logic (`lib/`)

### [`lib/db.ts`](../lib/db.ts)
- Imports `"server-only"` and `Pool` from `pg`.
- **`getPool(): Pool`**: Lazily initializes and caches `globalThis.scholarMatchPool` (`max: 10`) using `process.env.DATABASE_URL`. Throws `"PostgreSQL is not configured. Set DATABASE_URL in .env.local."` if missing.

### [`lib/auth.ts`](../lib/auth.ts)
- Constants: `SESSION_COOKIE = "scholarmatch_session"`, `SESSION_TTL_SECONDS = 60 * 60 * 24 * 7` (7 days), `PASSWORD_KEY_LENGTH = 64`.
- **`hashPassword(password)`**: 16-byte random salt + `scrypt`, stored as `scrypt$<base64url(salt)>$<base64url(key)>`.
- **`verifyPassword(password, encoded)`**: Parses `scrypt$...`, derives key, compares with `timingSafeEqual`.
- **`issueSession(userId)`**: Generates 32-byte `base64url` token, stores SHA-256 hex digest in `auth_sessions`.
- **`registerUser(name, email, password)`**: Transactional insert into `users` + `auth_sessions`.
- **`authenticateUser(email, password)`**: Case-insensitive email lookup (`LOWER(email)`), verifies password, issues session.
- **`updateAccountDetails(userId, name, email, currentPassword)`**: Verifies current password before updating `users.name` and `users.email`.
- **`changePassword(userId, currentPassword, newPassword)`**: Transactional `SELECT ... FOR UPDATE`, updates `password_hash`, **deletes all existing `auth_sessions` for the user**, issues a single fresh token.
- **`getAuthenticatedUser()`**: Reads cookie via `next/headers`, queries `auth_sessions JOIN users` where `expires_at > CURRENT_TIMESTAMP`. Returns `AuthUser | null` (`{ id, name, email, isAdmin }`). If no cookie is present, returns `null` without querying the DB.
- **`revokeSession(token)`**: Deletes matching `token_hash` from `auth_sessions`.

### [`lib/auth-http.ts`](../lib/auth-http.ts)
- Supports **both** JSON `fetch()` submissions and native HTML `<form method="post">` submissions (`application/x-www-form-urlencoded`):
  - `readAuthRequest(request)` parses JSON or `FormData`.
  - `authSuccessResponse(request, user, token, destination="/dashboard")` sets HTTP-only cookie (`secure` in production, `sameSite: "lax"`, `path: "/"`, `maxAge: 7d`) and returns either JSON `{ user }` or `303` redirect.
  - `authErrorResponse(request, destination, code, message, status)` redirects with `?error=<code>` for HTML forms or returns JSON `{ error }` with `status` for `fetch`.

### [`lib/catalog.ts`](../lib/catalog.ts)
- **`getPlatformCatalog()`**: Inserts default `opportunities` and `sampleProfessors` from `lib/data.ts` using `ON CONFLICT (catalog_key) DO NOTHING`, then reads both rows back. This guarantees a fresh database automatically has initial catalog items on first `/api/workspace` or `/api/admin/catalog` request.
- **`savePlatformCatalog(catalog)`**: Transactional upsert for `"opportunities"` and `"professors"`.

### [`lib/data.ts`](../lib/data.ts)
- Exports types:
  - `Degree`: `"Master's" | "PhD"`
  - `Stage`: `"Interested" | "Preparing" | "Applied" | "Interview" | "Result"`
  - `View`: `"overview" | "profile" | "explore" | "recommendations" | "outreach" | "tracker" | "settings"`
  - `Profile`, `Opportunity`, `Professor` (`source: "sample" | "openalex" | "user"`, `accepting: "Unknown"`), `Tracked`, `Recipient`, `Store` (`{ profile, tracked, recipients, customProfessors? }`)
- Exports default seed arrays: `initialProfile`, `opportunities` (10 illustrative items `o1`–`o10`), `sampleProfessors` (6 items `p1`–`p6`), `initialStore`.

### [`lib/matching.ts`](../lib/matching.ts)
Pure functions shared between browser UI and logic checks:
- **Tokenization & overlap:** `normal(s)` lowercases and strips non-alphanumeric chars; `tokens(s)` keeps words `length >= 3`; `overlap(a, b)` returns `|tokens(a) ∩ tokens(b)| / |tokens(b)|`.
- **`scoreOpportunity(p: Profile, o: Opportunity): Fit`**
  - Normalizes GPA to 4.0 scale: `gpa = p.gpaScale > 0 ? (p.gpa / p.gpaScale) * 4 : 0`.
  - **Eligibility gate:** Checks `o.gpaMin` and `o.ieltsMin`:
    - Below floor -> `eligibility = "Not met"` (hard gate failure forces final `score = 0`).
    - Missing student value or `null` requirement -> `eligibility = "Unknown"` (unless another gate already failed).
    - Both present and met -> `eligibility = "Pass"`.
  - **Weighted Score Components (sum = 100):**
    - `academic` (weight **35**): average of `acadG` and `acadI` (`0.7` if criterion is `null`, `0.3` if student value is missing, else `min(1, student / min)`).
    - `research` (weight **30**): `min(1, 0.2 + overlap(field+interests+statement+projects, area+description) * 2)`.
    - `skills` (weight **15**): fraction of `o.skills` matched by substring or `overlap >= 0.5` (defaults to `0.5` if `o.skills` is empty).
    - `experience` (weight **20**): `min(1, 0.35 + (projects ? 0.38 : 0) + (statement ? 0.15 : 0))`.
  - Returns `{ score, eligibility, academic, research, skills, experience, reasons, gaps }` (each sub-score already scaled to its max weight).
- **`scoreProfessor(p: Profile, prof: Professor): number`**: `round(min(90, max(35, 45 + overlap(studentText, topics + paper) * 57)))`.
- **`tier(score)`**: `>= 72` -> `"Match"`, `>= 55` -> `"Explore"`, `< 55` -> `"Reach"`.
- **`gapActions(profile, items)`**: Counts eligible opportunities with `score >= 60`, simulates 3 patches (`ielts >= 7`, `gpa >= 3.5/4.0`, adding `"Python NLP research machine learning"` to `projects`), and sorts descending by `impact` (delta unlocked).
- **`profileStrength(p)`**: Percentage (`0–100`) across 9 fields (`name` not `"Demo Student"`, valid `email`, `gpa > 0`, `ielts > 0`, non-empty `skills`, `interests`, `projects`, `statement`, `targetCountries`).
- **`extractBasicCV(text)`**: Regex extraction for GPA/CGPA, IELTS, email, and a fixed 15-item skill keyword list.
- **`buildDraft(p, prof)`**: Generates `{ subject, body }` referencing matching/first topic, `p.projects`, and `p.interests` without claiming open supervision or real email addresses.

### [`lib/scholar-matching.ts`](../lib/scholar-matching.ts), [`lib/scholar-runner.ts`](../lib/scholar-runner.ts) & [`scripts/scholar_scraper.py`](../scripts/scholar_scraper.py)
- **`scholar_scraper.py`**:
  - `validate_scholar_profile_url(url)`: Allows only `https://scholar.google.com/citations?user=<ID>` (prevents SSRF).
  - `parse_profile_html(html, url)`: BeautifulSoup parser extracting `name`, `affiliation`, `hIndex`, `citedBy`, `verifiedDomain`, `homepageUrl`, `recentPaper`, and up to 5 `interests`.
  - `discover_candidates(tags, per_tag, min_delay=5.0, max_delay=10.0, enrich_top=0)`: Queries `mauthors=label:<slug>` with `time.sleep(random.uniform(5, 10))` between requests, deduplicates by `scholarId`, optionally enriches top verified matches with individual `hIndex` pages, and stops immediately if Google Scholar returns `403`/`429` or human-verification HTML (`ScholarBlockedError`).
- **`runScholarScraper(args, timeoutMs)`** ([`lib/scholar-runner.ts`](../lib/scholar-runner.ts)): `server-only` `execFile` runner executing `scripts/scholar_scraper.py` without shell interpolation; surfaces `ScholarWorkerError` (`429` on block, `503` if Python missing, `504` on timeout).
- **Filtering & Ranking** ([`lib/scholar-matching.ts`](../lib/scholar-matching.ts)):
  - `hasVerifiedEmailDomain(candidate)`: Hard filter requiring a valid `Verified email at <domain>` entry.
  - `scoreInterestOverlap(userTags, candidateTags)`: Matches exact tags (`+1.0`) and canonical synonym-cluster or high-token-overlap tags (`+0.75`), assigning `"High Priority"` (`>= 2` matches), `"Medium Priority"` (`1` match), or `"Low Priority"`.
  - `rankScholarCandidates(candidates, userTags, { sortMode, userHIndex })`: Applies hard filter, scores tag overlap, and sorts ties by `"highest_hindex"` (descending, fallback to `citedBy`) or `"peer_proximity"` (closest `|candidate.hIndex - userHIndex|`).
  - `scholarCandidateToProfessor(candidate)`: Maps a candidate to `Professor` (`source: "scholar"`) for `/outreach`, `/applications`, and `/professors/[id]`.

### [`lib/workspace-validation.ts`](../lib/workspace-validation.ts)
- **`isValidProfile(value)`**: Checks field types, string lengths (`name` 2..100, `email` valid & <=254, `projects`/`statement` <=10000, `graduationYear` optional 1950..2100, optional `scholarUrl` <=500, optional `hIndex` 0..1000), `degree` in `["Master's", "PhD"]`, `gpaScale` in `[4, 5, 10, 100]`, `0 <= gpa <= gpaScale`, `0 <= ielts <= 9`, boolean `fundingRequired`.
- **`isValidWorkspace(value)`**: Validates `profile`, `tracked` (max 500, stage in 5 valid values, kind `"opportunity" | "professor"`), `recipients` (max 500), optional `customProfessors` (max 200, `source` in `"sample" | "openalex" | "scholar" | "user"`, `accepting === "Unknown"`), and total serialized size `<= 1,000,000` bytes.

---

## 6. App Router Pages & Access Matrix

`next.config.ts` permanently redirects legacy `/dashboard/profile`, `/dashboard/opportunities/:path*`, `/dashboard/professors/:path*`, `/dashboard/outreach`, `/dashboard/applications`, `/dashboard/settings` to root-level paths.

| URL | File | Access Rule | Component Rendered |
|---|---|---|---|
| `/` | `app/page.tsx` | Public | Server redirect -> `/dashboard` |
| `/sign-in` | `app/sign-in/page.tsx` | Public | `AuthForm` (`mode="signin"`) |
| `/sign-up` | `app/sign-up/page.tsx` | Public | `AuthForm` (`mode="signup"`) |
| `/dashboard` | `app/(protected)/dashboard/page.tsx` | Student (`!isAdmin`) | `OverviewScreen` |
| `/profile` | `app/(protected)/profile/page.tsx` | Student (`!isAdmin`) | `ProfileScreen` (includes `AccountProfile`) |
| `/opportunities` | `app/(protected)/opportunities/page.tsx` | Student (`!isAdmin`) | `OpportunitiesScreen` |
| `/opportunities/[id]` | `app/(protected)/opportunities/[id]/page.tsx` | Student (`!isAdmin`) | `OpportunityDetail` |
| `/professors` | `app/(protected)/professors/page.tsx` | Student (`!isAdmin`) | `ProfessorsScreen` |
| `/professors/[id]` | `app/(protected)/professors/[id]/page.tsx` | Student (`!isAdmin`) | `ProfessorDetail` |
| `/outreach` | `app/(protected)/outreach/page.tsx` | Student (`!isAdmin`) | `OutreachScreen` |
| `/applications` | `app/(protected)/applications/page.tsx` | Student (`!isAdmin`) | `ApplicationsScreen` |
| `/settings` | `app/(protected)/settings/page.tsx` | Student (`!isAdmin`) | `SettingsScreen` |
| `/admin` | `app/(admin)/admin/page.tsx` | Admin (`isAdmin`) | `AdminPanel` (`section="overview"`) |
| `/admin/users` | `app/(admin)/admin/users/page.tsx` | Admin (`isAdmin`) | `AdminPanel` (`section="users"`) |
| `/admin/cvs` | `app/(admin)/admin/cvs/page.tsx` | Admin (`isAdmin`) | `CvProfiles` |
| `/admin/professors` | `app/(admin)/admin/professors/page.tsx` | Admin (`isAdmin`) | `AdminPanel` (`section="professors"`) |
| `/admin/website` | `app/(admin)/admin/website/page.tsx` | Admin (`isAdmin`) | `AdminPanel` (`section="website"`) |
| `/admin/exports` | `app/(admin)/admin/exports/page.tsx` | Admin (`isAdmin`) | `AdminPanel` (`section="exports"`) |

---

## 7. API Endpoints Reference (`app/api/`)

| Endpoint | Methods | Auth | Request & Validation | Response & Status Codes |
|---|---|---|---|---|
| `/api/auth/signup` | `POST` | Public | `name` (2–100), `email` (valid, <=254), `password` (8–128), optional `confirmPassword` | `200` `{ user }` + cookie (or `303` `/dashboard`); `400` validation; `409` duplicate email (`23505`); `503` DB error |
| `/api/auth/signin` | `POST` | Public | `email`, `password` (1–128) | `200` `{ user }` + cookie (or `303` `/admin` or `/dashboard`); `401` invalid; `503` DB error |
| `/api/auth/signout` | `POST` | Session optional | Reads cookie & deletes DB session | `200` `{ success: true }` + clears cookie; `503` DB error |
| `/api/auth/account` | `POST` | Signed-in | `name`, `email`, `currentPassword` | `200` `{ user }`; `400` validation; `401` expired or wrong password; `409` duplicate email; `503` DB error |
| `/api/auth/password` | `POST` | Signed-in | `currentPassword`, `newPassword` (8–128), `confirmPassword` | `200` `{ user }` + rotated session cookie; `400` validation; `401` wrong password; `503` DB error |
| `/api/workspace` | `GET` | Signed-in | Loads `user_workspaces` row + `getPlatformCatalog()` | `200` `{ workspace, opportunities, professors }`; `401` unauth; `503` DB/validation error |
| `/api/workspace` | `PUT` | Signed-in | JSON `{ workspace }` <= 1 MB validated via `isValidWorkspace` | `200` `{ saved: true }`; `400` invalid JSON/schema; `401` unauth; `413` >1 MB; `503` DB error |
| `/api/openalex` | `GET` | Signed-in | Query `?q=` (>=3 chars, max 100); queries OpenAlex `/works` since `2022-01-01`, `per_page=30`, `revalidate: 3600`, 12s timeout | `200` `{ professors[<=18], fetchedAt, note }`; `400` short query; `401` unauth; `502` upstream failure |
| `/api/scholar/profile` | `POST` | Signed-in | JSON `{ url }` matching `https://scholar.google.com/citations?user=...`; runs Python `profile` parser | `200` `{ profile, fetchedAt }`; `400` invalid URL; `401` unauth; `429` Scholar blocked; `502`/`503` worker error |
| `/api/scholar/discover` | `POST` | Signed-in | JSON `{ tags[1..5], userHIndex?, sortMode?, perTag?, enrichTop? }`; runs throttled Python `discover` + `rankScholarCandidates` | `200` `{ candidates, filteredOutCount, totalDiscovered, queriedLabels, fetchedAt, note }`; `400`/`401`/`429`/`502`/`503`/`504` |
| `/api/ai/extract` | `POST` | Signed-in | `FormData` `file` (`.pdf`, `.docx`, `.txt`, `.md`, <= 5 MB); requires `ANTHROPIC_API_KEY`; 30s timeout | `200` `{ profile, note }`; `400`/`413`/`415` file errors; `401` unauth; `502` Claude error; `503` key missing |
| `/api/admin` | `GET` | Admin | Optional `?userId=` numeric | `200` `{ users }` summary list or `{ user }` with full `workspace`; `400`/`403`/`404`/`503` |
| `/api/admin` | `PATCH` | Admin | `{ userId, isAdmin?, name?, email?, projects?, profile? }` | Transactional update across `users` + `user_workspaces`; blocks demoting self or last admin (`409`) |
| `/api/admin` | `DELETE` | Admin | `{ userId }` | Cascades deletion of `users`, `auth_sessions`, `user_workspaces`; blocks deleting self or last admin (`409`) |
| `/api/admin/catalog` | `GET`, `PUT` | Admin | `PUT` validates `opportunities` (<=500) & `professors` (<=500, `source` in `"sample"|"openalex"`) with unique IDs | `200` `{ opportunities, professors }` or `{ saved: true }`; `400`/`403`/`503` |
| `/api/admin/cvs` | `GET` | Admin | Reads all `users LEFT JOIN user_workspaces` with `Cache-Control: no-store` | `200` `{ profiles: [{ id, accountName, accountEmail, createdAt, profile }] }`; `403`/`503` |
| `/api/admin/export` | `GET` | Admin | Query `?type=personal` or `academic` | `200` `text/csv` attachment with UTF-8 BOM and formula-injection prefix (`'`) for `=`, `+`, `-`, `@`; `400`/`403`/`503` |

---

## 8. Frontend Logic, Synchronization & State Flow

### `ScholarMatchProvider` ([`components/scholarmatch/provider.tsx`](../components/scholarmatch/provider.tsx))
All `(protected)` and `(admin)` pages sit inside `ScholarMatchProvider`, which receives `{ userId, userName, userEmail, isAdmin }` from the server layout:
1. **Hydration & First-Login Migration:**
   - Reads `localStorage` key `scholarmatch-demo-v2-${userId}-${encodeURIComponent(email)}` via `localStore()`.
   - Fetches `GET /api/workspace`:
     - If server has `data.workspace`, loads it into React `store` and refreshes `opportunityCatalog` & `professorCatalog` from `platform_catalog`.
     - If server has `null` workspace (first login), automatically executes `PUT /api/workspace` to migrate the browser `local` store to PostgreSQL.
     - Sets `workspaceSyncReady = true` only after successful `GET` (and initial `PUT` if needed), preventing failed loads from overwriting server data.
2. **Auto-Save Pipeline:**
   - Every `store` change after `hydrated` writes to `localStorage`.
   - Every `store` change when `hydrated && workspaceSyncReady` validates with `isValidWorkspace(store)` and queues sequential `PUT /api/workspace` requests via `workspaceSaveQueue` (`useRef(Promise.resolve())`) to avoid race conditions.
   - If invalid, sets `workspaceSyncError` without sending bad data to the API.
3. **Catalog Hot-Refresh:**
   - Listens to `window` custom event `"scholarmatch-catalog-updated"` (dispatched by `AdminPanel` on catalog save) to re-fetch `/api/workspace`.
4. **OpenAlex & Google Scholar Cache & Ranking:**
   - `liveProfessors` persists in `sessionStorage` under `"scholarmatch-live-professors-v1"`.
   - `scholarRawCandidates` persists in `sessionStorage` under `"scholarmatch-scholar-candidates-v1"` and re-ranks client-side via `rankScholarCandidates` whenever `scholarSortMode` (`"highest_hindex"` vs `"peer_proximity"`), `activeScholarTags`, or `p.hIndex` changes.
   - `importScholarProfile` calls `POST /api/scholar/profile` from `/profile`; `discoverScholar` calls `POST /api/scholar/discover` from `/professors`.
   - Combined `professors` list uses `(liveProfessors.length ? liveProfessors : professorCatalog)`, `scholarProfessors`, and `store.customProfessors`.
   - Memoized derivations: `matchList` (sorted descending by `scoreOpportunity`), `eligible`, `strong` (`score >= 60`), `actions` (`gapActions`), `ranked` (sorted by `scoreProfessor`), `shownOpp` (filtered by `oppQuery`, `country`, `fundedOnly`).

### `AdminPanel` & `CvProfiles` ([`components/admin/`](../components/admin/admin-panel.tsx))
- `AdminPanel` accepts `currentUserId` and `section` (`overview`, `users`, `professors`, `website`, `exports`) and loads `/api/admin` + `/api/admin/catalog` concurrently on mount.
- Prevents administrators from deleting or demoting themselves in UI (`disabled={busy || selectedUser.id === currentUserId}`) as well as on the server (`409`).
- `CvProfiles` fetches `/api/admin/cvs` with `cache: "no-store"` and filters across all profile string fields client-side.

### `DashboardShell` ([`components/scholarmatch/dashboard-shell.tsx`](../components/scholarmatch/dashboard-shell.tsx))
- Switches navigation links based on `isAdmin` (`adminNav` vs student `nav` from `ui.tsx`).
- Locks body scroll on mobile (`<= 780px`) when the drawer menu opens and restores scroll position on close.
- Displays live badge counts on `Application Tracker` (`store.tracked.length`) and `Outreach` (`store.recipients.length`), `workspaceSyncError` banner, sign-out button (`POST /api/auth/signout`), and toast notifications.

---

## 9. Debugging & Bug-Fix Quick Reference

| Area / Symptom | Primary Files to Inspect |
|---|---|
| **PostgreSQL connection fails / env error** | [`lib/db.ts`](../lib/db.ts), `.env.local`, [`database/schema.sql`](../database/schema.sql) |
| **Login/signup loop, cookie or redirect bug** | [`lib/auth.ts`](../lib/auth.ts), [`lib/auth-http.ts`](../lib/auth-http.ts), [`app/api/auth/signin/route.ts`](../app/api/auth/signin/route.ts), [`app/(protected)/layout.tsx`](../app/%28protected%29/layout.tsx), [`app/(admin)/layout.tsx`](../app/%28admin%29/layout.tsx) |
| **Workspace changes not saving or `Sync unavailable`** | [`lib/workspace-validation.ts`](../lib/workspace-validation.ts), [`app/api/workspace/route.ts`](../app/api/workspace/route.ts), [`components/scholarmatch/provider.tsx`](../components/scholarmatch/provider.tsx) |
| **Wrong opportunity/professor score or eligibility** | [`lib/matching.ts`](../lib/matching.ts), [`lib/data.ts`](../lib/data.ts) |
| **CV upload / Claude extraction errors** | [`app/api/ai/extract/route.ts`](../app/api/ai/extract/route.ts), [`components/scholarmatch/screens/profile.tsx`](../components/scholarmatch/screens/profile.tsx) |
| **OpenAlex search fails or empty results** | [`app/api/openalex/route.ts`](../app/api/openalex/route.ts), [`components/scholarmatch/screens/recommendations.tsx`](../components/scholarmatch/screens/recommendations.tsx) |
| **Google Scholar import, discovery or ranking bugs** | [`scripts/scholar_scraper.py`](../scripts/scholar_scraper.py), [`lib/scholar-runner.ts`](../lib/scholar-runner.ts), [`lib/scholar-matching.ts`](../lib/scholar-matching.ts), [`app/api/scholar/profile/route.ts`](../app/api/scholar/profile/route.ts), [`app/api/scholar/discover/route.ts`](../app/api/scholar/discover/route.ts) |
| **Admin user edit/delete/catalog/CSV bugs** | [`app/api/admin/route.ts`](../app/api/admin/route.ts), [`app/api/admin/catalog/route.ts`](../app/api/admin/catalog/route.ts), [`app/api/admin/export/route.ts`](../app/api/admin/export/route.ts), [`components/admin/admin-panel.tsx`](../components/admin/admin-panel.tsx), [`lib/catalog.ts`](../lib/catalog.ts) |
| **Sidebar / mobile menu / route highlight bug** | [`components/scholarmatch/dashboard-shell.tsx`](../components/scholarmatch/dashboard-shell.tsx), [`components/scholarmatch/routes.ts`](../components/scholarmatch/routes.ts), [`next.config.ts`](../next.config.ts), [`app/globals.css`](../app/globals.css) |

---

## 10. Planned Priority Pipeline (Sprint 4 — Not Yet Implemented)

Steps 1–3 (Google Scholar URL parsing, throttled `label:` discovery, and verified-domain/tag-overlap/`h-index` ranking) are live in [`scripts/scholar_scraper.py`](../scripts/scholar_scraper.py), [`lib/scholar-matching.ts`](../lib/scholar-matching.ts), and `/api/scholar/*`. The remaining **Sprint 4** outreach modules below are planned next:

```mermaid
flowchart TD
    Shortlist["Top 10-15 Ranked Candidates (from Sprint 3)"] --> EmailLayer1["4A. Default Email Finder\nHomepage regex scrape\nelse latest arXiv/Semantic Scholar PDF + pypdf"]
    EmailLayer1 -- "Not found" --> EmailLayer2["4B. Fallback Search Dorking\nResearcher Name + verified domain + email\n(googlesearch-python / DuckDuckGo)"]
    EmailLayer1 -- "Found" --> SheetTracker["5. Google Sheet Central Dashboard\nPending -> Requested -> Replied -> Collaborating"]
    EmailLayer2 --> SheetTracker
    SheetTracker -- "Approval Checkbox ticked" --> AppsScript["Google Apps Script Trigger\nSend personalized Gmail & set status = Requested"]
```

