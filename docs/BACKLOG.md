# ScholarMatch Backlog & Sprint Tracker

Status legend: `[x]` Done in current codebase · `[ ]` Not yet done

**Prioritization Strategy:** Immediate upcoming sprints (**Sprint 3 & Sprint 4**) focus on the **5-step Google Scholar Matching, Dual-Layer Email Extraction & Approval-Gated Gmail Automation pipeline**. Extra platform features (automated scholarship crawlers, `pgvector`, multi-provider AI, Document Vault, native OAuth reply sync, PWA) are scheduled in later sprints (**Sprint 5 & Sprint 6**).

---

## 1. Master Product Backlog

### Epic 1 — Foundation, Auth & Database (Implemented)
- [x] Next.js 16 App Router + React 19 + TypeScript workspace setup
- [x] Responsive UI shell (desktop sidebar, mobile bottom nav, toast notifications)
- [x] PostgreSQL connection pooling via `pg` (`DATABASE_URL` — Local PostgreSQL or Supabase)
- [x] Core PostgreSQL schema (`users`, `auth_sessions`, `user_workspaces`, `platform_catalog`)
- [x] Sign-up, sign-in, sign-out, account details, and password change (`scrypt` + HTTP-only cookie sessions)
- [x] Role-guarded route groups (`app/(protected)` for students, `app/(admin)` for admins)
- [x] Demo account seeding scripts (`create-demo-user`, `create-demo-accounts`)

### Epic 2 — Priority Core: Google Scholar Input Parsing & `label:` Discovery
- [ ] **Step 1 — User Profile Parsing:** Accept user's Google Scholar profile URL as input
- [ ] Python parser (`BeautifulSoup` or `scholarly`) to extract user name, affiliation, `h-index`, and 3–5 Research Interest tags
- [ ] Sync extracted Google Scholar tags, affiliation, and `h-index` into the user profile / matching input
- [ ] **Step 2 — Candidate Discovery:** Query Google Scholar `label:` search URL per user interest tag to collect top 20–30 researchers per tag (name, profile URL, tags, verified email domain text)
- [ ] Anti-block throttling (`time.sleep(5–10)` between requests), request headers/retries, and candidate caching

### Epic 3 — Priority Core: Filtering & Ranking Engine
- [ ] **Step 3.1 — Hard Filter:** Exclude candidates without a verified email domain (`Verified email at ...`)
- [ ] **Step 3.2 — Primary Match (Interest Overlap):** Compute match score from exact + synonym Research Interest tag overlaps (e.g., 2+ shared tags = High Priority)
- [ ] **Step 3.3 — Secondary Sorting (`h-index`):** Sort tied-score researchers by `h-index` (with toggle for peer-level proximity to the user's `h-index`)
- [ ] Shortlist top 10–15 ranked researchers for email extraction and outreach

### Epic 4 — Priority Core: Dual-Layer Email Finder
- [ ] **Step 4.1 — Default Layer (Homepage Scraping):** Follow candidate's Google Scholar "Homepage" link (university/personal site) and extract email via regex
- [ ] **Step 4.2 — Default Layer (Latest Paper PDF):** When no homepage email is found, query free arXiv / Semantic Scholar API for the candidate's latest paper PDF and scan page 1 (`pypdf`) for Corresponding Author email
- [ ] **Step 4.3 — Fallback Layer (Search Dorking):** Query free search (`googlesearch-python` or DuckDuckGo) using `"Researcher Name" "@verified_domain" "email"` and extract email from result snippets
- [ ] Validate extracted email syntax and match against the researcher's verified domain

### Epic 5 — Priority Core: Outreach Automation & Personal Dashboard (Google Sheet + Apps Script)
- [ ] **Step 5 — Google Sheet Central Tracker:** Export/sync shortlisted candidates (Name, Affiliation, `h-index`, Matched Interests, Verified Domain, Extracted Email, Approval Checkbox, Status: `Pending` / `Requested` / `Replied` / `Collaborating`)
- [ ] **Google Apps Script Trigger:** Watch Approval Checkbox column (`onEdit`); when ticked, automatically send a personalized collaboration/supervision email from the user's Gmail citing matching interests
- [ ] Auto-update row status from `Pending` to `Requested` after send and prevent duplicate sends
- [ ] Optional bridge syncing Google Sheet statuses back into the ScholarMatch web tracker (`/applications`)

### Epic 6 — Existing Web MVP Features (Implemented)
- [x] Editable academic profile, completeness ring (`profileStrength`), regex CV parser (`extractBasicCV`), and optional Claude CV extraction (`POST /api/ai/extract`)
- [x] Server-synced workspace (`GET`/`PUT /api/workspace`) with `localStorage` backup, JSON export, and reset
- [x] Heuristic opportunity matching (`scoreOpportunity` 35/30/15/20), filters, detail page (`/opportunities/[id]`), and gap simulator (`gapActions`)
- [x] Live OpenAlex `/works` search (`GET /api/openalex`), keyword professor ranking (`scoreProfessor`), and private custom professors
- [x] Copy-ready outreach draft generator (`/outreach`) and 5-stage application tracker (`/applications`)
- [x] Admin Center: user/role management, CV profile viewer, shared catalog CRUD, route directory, and personal/academic CSV exports (`/admin/*`)

### Epic 7 — Extra / Deferred Platform Features (Later Sprints)
- [ ] Persistent Document Vault (versioned CV, SOP, transcripts, LoRs in S3 / Supabase Storage)
- [ ] Scanned transcript OCR fallback & GitHub public API project/skills import
- [ ] Automated scholarship crawlers (EURAXESS, DAAD, FindAPhD, jobs.ac.uk, Chevening/Fulbright/MEXT) + deduplication
- [ ] LLM requirement parser with per-field confidence score & source sentence citations
- [ ] True vector embeddings & `pgvector` research-fit similarity + University Compare view
- [ ] Multi-provider AI adapter layer (Claude, OpenAI, Gemini, OpenRouter/Ollama fallback chain)
- [ ] SOP review, CV bullet rewrite suggestions, and zero-hallucination AI advisor chat
- [ ] Native Gmail API (Pub/Sub) & Microsoft Graph OAuth reply sync, AI reply classification, and 10–14 day follow-up scheduler
- [ ] Deadline calendar export (ICS / Google Calendar), weekly digest, rate limiting, consent/retention policies, PWA offline/push, and E2E tests

---

## 2. Sprint Design & Feature Tracker

### Sprint 1 — Core App, Auth & PostgreSQL Foundation `[x]`
Goal: Deliver the Next.js App Router scaffold, PostgreSQL schema, authentication, and synced workspace.
- [x] App shell, responsive sidebar/bottom nav, and custom CSS system (`app/globals.css`)
- [x] PostgreSQL schema (`database/schema.sql`) and `pg` connection pool (`lib/db.ts`)
- [x] Server-side `scrypt` auth & HTTP-only session cookies (`lib/auth.ts`, `/sign-in`, `/sign-up`)
- [x] Protected student (`app/(protected)`) and admin (`app/(admin)`) route groups
- [x] Student workspace sync (`GET`/`PUT /api/workspace`) + `localStorage` backup + demo seed scripts

### Sprint 2 — Web MVP Discovery, Matching & Admin Center `[x]`
Goal: Complete the initial interactive student prototype and platform administration tools.
- [x] Profile editor, completeness ring, regex extractor, and optional Claude PDF/DOCX extraction
- [x] Account & password management (`components/scholarmatch/account-profile.tsx`)
- [x] 35/30/15/20 sample opportunity scoring engine and gap impact simulator (`lib/matching.ts`)
- [x] Live OpenAlex `/works` search + custom private professor creation (`/professors`)
- [x] Draft-only outreach generator (`/outreach`) and 5-stage application tracker (`/applications`)
- [x] Full Admin Center (`/admin/*`: users, roles, CVs, catalog CRUD, routes, CSV exports)

### Sprint 3 (Priority Next) — Google Scholar Parser, `label:` Discovery & Ranking `[ ]`
Goal: Implement Steps 1–3 of the priority pipeline to turn a user's Google Scholar URL into a ranked list of verified-domain researchers.
- [ ] Build Python Google Scholar profile parser (`BeautifulSoup` / `scholarly`) extracting name, affiliation, `h-index`, and 3–5 interest tags
- [ ] Build `label:` candidate discovery script querying Google Scholar for top 20–30 profiles per tag with `time.sleep(5–10)` throttling
- [ ] Implement Hard Filter (`Verified email at ...` domain required)
- [ ] Implement Primary Match engine (exact + synonym Research Interest tag overlap scoring, High Priority for 2+ tag matches)
- [ ] Implement Secondary Sorting by `h-index` (with peer-proximity sorting option) and connect to UI/API endpoint

### Sprint 4 (Priority) — Dual-Layer Email Finder & Google Sheet Gmail Automation `[ ]`
Goal: Implement Steps 4–5 + Personal Research Dashboard to find emails for the top 10–15 matches and automate approval-gated Gmail outreach.
- [ ] Build Layer 1A Homepage scraper (regex email extraction from linked personal/university sites)
- [ ] Build Layer 1B Paper PDF extractor (arXiv / Semantic Scholar API lookup + page-1 `pypdf` Corresponding Author email scan)
- [ ] Build Layer 2 Search Engine Dorking fallback (`"Researcher Name" "@verified_domain" "email"` via `googlesearch-python` / DuckDuckGo)
- [ ] Create Google Sheet tracker template (`Pending`, `Requested`, `Replied`, `Collaborating` + Approval Checkbox) & export/sync flow
- [ ] Write Google Apps Script automation triggered on Approval Checkbox tick to send personalized Gmail outreach and mark status `Requested`

### Sprint 5 — Verified Opportunity Ingestion, Document Vault & Vector AI `[ ]`
Goal: Expand beyond the core outreach pipeline with automated scholarship ingestion, document storage, and semantic embeddings.
- [ ] Add object storage (S3 / Supabase Storage) & `documents` table for versioned CV/SOP/transcripts + OCR fallback + GitHub API import
- [ ] Build ingestion workers (EURAXESS, DAAD, FindAPhD, government portals) with deduplication and LLM requirement citations
- [ ] Enable `pgvector` embeddings for research-fit scoring and add university Compare view
- [ ] Refactor AI calls into a plug-and-play multi-provider adapter layer (Claude, OpenAI, Gemini, OpenRouter/Ollama)

### Sprint 6 — Native Multi-Inbox Sync, Writing Assistants & Production Hardening `[ ]`
Goal: Add advanced AI writing tools, native OAuth reply tracking, and production security/PWA polish.
- [ ] Add native Gmail API (Pub/Sub) & Microsoft Graph OAuth reply sync, AI reply classification, and 10–14 day follow-up scheduler
- [ ] Implement SOP review, CV bullet rewrite suggestions, and grounded AI advisor chat
- [ ] Add deadline calendar export (ICS / Google Calendar) and weekly digest alerts
- [ ] Add API rate limiting, consent/retention policies, automated unit/E2E tests, and PWA offline/push support
