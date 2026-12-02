# ScholarMatch Backlog & Sprint Tracker

Status legend: `[x]` Done in current codebase · `[ ]` Not yet done

---

## 1. Master Product Backlog

### Epic A — Foundation, Auth & Database
- [x] Next.js 16 App Router + React 19 + TypeScript workspace setup
- [x] Responsive UI shell (desktop sidebar, mobile bottom nav, toast notifications)
- [x] PostgreSQL connection pooling via `pg` (`DATABASE_URL`)
- [x] Core PostgreSQL schema (`users`, `auth_sessions`, `user_workspaces`, `platform_catalog`)
- [x] Sign-up, sign-in, and sign-out API routes + UI forms (`scrypt` password hashing, HTTP-only session cookie)
- [x] Role-guarded route groups (`app/(protected)` for students, `app/(admin)` for admins)
- [x] Account profile update (name/email) and password change with session invalidation
- [x] Local demo seeding scripts (`create-demo-user`, `create-demo-accounts`)
- [ ] Email verification and password reset flow
- [ ] Google / Microsoft OAuth sign-in
- [ ] API rate limiting, privacy consent/retention tracking, and security audit logs

### Epic B — Student Profile, CV Parsing & Workspace Sync
- [x] Editable academic & personal profile form with instant live rescoring
- [x] Profile completeness score ring and missing-field checklist
- [x] Basic local regex CV text extractor (`extractBasicCV` for GPA, IELTS, email, skills)
- [x] Optional Claude AI CV extractor (`POST /api/ai/extract`) supporting PDF, DOCX (`mammoth`), TXT, MD up to 5 MB
- [x] Server-synced workspace (`GET`/`PUT /api/workspace`) with JSON validation (`isValidWorkspace`)
- [x] Browser `localStorage` backup, first-login server migration, JSON export, and demo reset
- [ ] Persistent Document Vault (versioned CV, SOP, transcripts, LoRs, certificates in S3/Supabase Storage)
- [ ] OCR fallback for scanned PDF transcripts and structured transcript grade parsing
- [ ] Public GitHub profile/repo import for technical skills and project evidence
- [ ] Multi-provider AI service abstraction (Claude, OpenAI, Gemini, OpenRouter/Ollama fallback chain)

### Epic C — Matching Engine, Opportunities & Gap Analysis
- [x] Hard eligibility gating (GPA/IELTS floor -> `Pass`, `Not met`, `Unknown`)
- [x] 35/30/15/20 weighted scoring engine (`scoreOpportunity`: Academic 35, Research 30, Skills 15, Experience 20)
- [x] Opportunity explorer (`/opportunities`) with search, country filter, funded-only toggle, and inline breakdown
- [x] Dedicated opportunity detail page (`/opportunities/[id]`)
- [x] Actionable gap impact simulator (`gapActions` showing additional matches unlocked)
- [ ] Hand-curated verified evaluation test set (30 real opportunities + 20 professor pages)
- [ ] Automated ingestion workers (EURAXESS, DAAD, FindAPhD, jobs.ac.uk, Chevening/Fulbright/MEXT)
- [ ] Listing deduplication, deadline extraction, freshness timestamps, and stale-source flagging
- [ ] LLM requirement parser with per-field confidence score and source URL/quote citations
- [ ] True vector embeddings (Voyage/OpenAI/Gemini) + `pgvector` cosine similarity for research fit
- [ ] University-level aggregate scoring and side-by-side Compare view (2–3 targets)
- [ ] Deadline alerts (14/7/2 days), weekly email digest, and Google Calendar / ICS export

### Epic D — Professor Discovery & Recommendations
- [x] Live OpenAlex `/works` search (`GET /api/openalex`) with 1-hour server revalidation & sessionStorage cache
- [x] Topic-overlap professor scoring (`scoreProfessor`) and tier helper (`tier`: `Match` / `Explore` / `Reach`)
- [x] Private student-added custom professor creation (`customProfessors` in workspace store)
- [x] Dedicated professor detail page (`/professors/[id]`)
- [ ] Semantic Scholar, ORCID, and Crossref enrichment (abstracts, verified affiliations, corresponding-author contact)
- [ ] University lab directory parser for `"Accepting students"` status (`Yes` / `No` / `Unknown` with timestamp)
- [ ] AI-generated evidence-cited `"Why this fits you"` recommendation summaries
- [ ] Selectivity proxy calibration for Reach / Match / Safe buckets

### Epic E — Outreach & Application Tracker
- [x] 5-stage application pipeline (`/applications`: `Interested`, `Preparing`, `Applied`, `Interview`, `Result`)
- [x] Per-researcher fact-based outreach draft builder (`buildDraft`)
- [x] Draft review/approval checkboxes, recipient removal, and copy-to-clipboard (`/outreach`)
- [ ] Per-application required-documents checklist linked to Document Vault
- [ ] Gmail API (OAuth + Pub/Sub) and Microsoft Graph (OAuth + change notifications) mailbox connection
- [ ] Contact email syntax + MX server verification (zero-guessing policy)
- [ ] AI per-recipient unique drafting + near-duplicate rejection + SOP review & CV bullet rewrite tools
- [ ] Staggered campaign sending with daily cap (10–20/day), max 2/department/week guard, and do-not-contact list
- [ ] Automatic reply sync, AI reply classification (`Interested`, `More info`, `Not accepting`, `Referral`, `Auto-reply`), single follow-up scheduler, and campaign analytics

### Epic F — Admin Center & Platform Operations
- [x] Admin overview metrics and recent account list (`/admin`)
- [x] Account directory, role toggle (last-admin protected), profile/project editor, and cascading account delete (`/admin/users`)
- [x] Saved CV profile inspection view (`/admin/cvs`)
- [x] Shared opportunity & professor catalog CRUD publishing directly to student workspaces (`/admin/website`, `/admin/professors`)
- [x] Website route and access-boundary directory (`/admin/website`)
- [x] Separate personal & academic CSV exports with CSV formula-injection escaping (`/admin/exports`)
- [ ] Admin AI provider/model configuration panel with per-task cost and latency metrics
- [ ] AI Advisor chat grounded strictly in verified student profile, professor, and opportunity records
- [ ] PWA manifest, offline shell, push notifications, and automated unit/integration/E2E test suite

---

## 2. Sprint Design & Feature Tracker

### Sprint 1 — Core Prototype & Auth Foundation `[x]`
Goal: Stand up the Next.js App Router application, PostgreSQL persistence, authentication, and synced student workspace.
- [x] App Router layout, responsive sidebar/bottom nav, and CSS design system (`app/globals.css`)
- [x] PostgreSQL schema (`database/schema.sql`) and `pg` connection pool (`lib/db.ts`)
- [x] Server-side auth with `scrypt` + HTTP-only cookie sessions (`lib/auth.ts`, `lib/auth-http.ts`, `/sign-in`, `/sign-up`)
- [x] Protected student layout guard (`app/(protected)/layout.tsx`) and admin layout guard (`app/(admin)/layout.tsx`)
- [x] Student state provider with PostgreSQL sync + `localStorage` fallback (`components/scholarmatch/provider.tsx`, `/api/workspace`)
- [x] Demo user & admin CLI seed scripts (`scripts/create-demo-accounts.mjs`, `scripts/create-demo-user.mjs`)

### Sprint 2 — Student Discovery, Matching & Admin Center `[x]`
Goal: Deliver the complete interactive student loop (profile -> matches -> professors -> drafts -> tracker) plus platform administration.
- [x] Profile editor, completeness ring, regex CV extractor, and optional Claude PDF/DOCX extraction (`/profile`, `/api/ai/extract`)
- [x] Account details & password management (`components/scholarmatch/account-profile.tsx`, `/api/auth/account`, `/api/auth/password`)
- [x] 35/30/15/20 scoring engine, eligibility rules, and gap simulation (`lib/matching.ts`, `/dashboard`, `/opportunities`, `/opportunities/[id]`)
- [x] OpenAlex live publication-author search + private custom professor form (`/api/openalex`, `/professors`, `/professors/[id]`)
- [x] Draft-only outreach generator & 5-stage tracker (`/outreach`, `/applications`, `/settings`)
- [x] Admin panel: user management, CV profiles, shared catalog CRUD, route map, and CSV export (`/admin/*`, `/api/admin/*`)

### Sprint 3 — Verified Data Ingestion, Document Vault & Vector Search `[ ]`
Goal: Replace illustrative sample listings with verified data ingestion, document storage, and semantic similarity.
- [ ] Create evaluation test dataset (30 real opportunities + 20 professor pages JSON)
- [ ] Add object storage (Supabase Storage or S3) and `documents` table for Document Vault (CV/SOP/transcript/LoR versions)
- [ ] Enable `pgvector` extension + `professor_papers` embedding pipeline for research-fit similarity
- [ ] Build scheduled ingestion workers (Vercel Cron / Inngest) for EURAXESS, DAAD, and university portals
- [ ] Add LLM requirement parser with confidence scores and source sentence citations
- [ ] Add university aggregate cards, side-by-side Compare view, deadline alerts, and ICS / Google Calendar export

### Sprint 4 — Multi-Provider AI Service, SOP Review & Advisor `[ ]`
Goal: Decouple AI calls into a plug-and-play provider layer and add high-value writing/advisor features.
- [ ] Build provider-independent AI adapter layer (Anthropic, OpenAI, Gemini, OpenRouter/Ollama) with fallback chain
- [ ] Add scanned transcript OCR fallback and structured test score parsing
- [ ] Implement SOP review against program requirements and professor topics
- [ ] Implement evidence-only CV bullet rewrite suggestions
- [ ] Build AI Advisor chat grounded in verified DB records (zero-hallucination guardrails)
- [ ] Admin AI provider/model switcher and evaluation accuracy benchmark runner

### Sprint 5 — Mailbox OAuth & Outreach Campaign Automation `[ ]`
Goal: Enable safe, user-approved, staggered email sending from the student's real inbox with reply tracking.
- [ ] Gmail API (OAuth + Pub/Sub) and Microsoft Graph (OAuth + change notifications) mailbox connection
- [ ] Encrypted OAuth token storage (`mailboxes`) and disconnect/wipe flow
- [ ] Crossref / lab directory contact email extraction + syntax/MX verification
- [ ] Batch campaign builder, per-recipient AI drafting, and near-duplicate uniqueness check
- [ ] Staggered sender worker with daily cap (10–20/day), max 2/department/week limit, and `do_not_contact` enforcement
- [ ] Reply classification worker, single 10–14 day follow-up scheduler, and campaign analytics UI

### Sprint 6 — Security Hardening, Testing & Launch Readiness `[ ]`
Goal: Harden privacy, reliability, and quality for real student pilots.
- [ ] Add API rate limiting, CSRF/origin checks, privacy consent & data retention policies
- [ ] Add unit tests (matching, validation, auth) and Playwright E2E tests
- [ ] Add PWA manifest, service worker offline shell, and push notifications
- [ ] Mobile/tablet accessibility audit, error boundaries, and pilot feedback polish
