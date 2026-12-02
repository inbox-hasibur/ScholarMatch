# ScholarMatch Backlog & Sprint Tracker

Status legend: `[x]` Done · `[ ]` Not yet done

## Product Backlog

**Core App, Auth & Database**
- [x] Next.js 16 App Router, React 19, TypeScript, and responsive UI shell
- [x] PostgreSQL connection pool (`pg`) and schema (`users`, `auth_sessions`, `user_workspaces`, `platform_catalog`)
- [x] Registration, sign-in, sign-out, account update, and password change (`scrypt` + HTTP-only cookies)
- [x] Role-guarded student (`app/(protected)`) and admin (`app/(admin)`) routes
- [x] Demo seed scripts (`create-demo-user`, `create-demo-accounts`)

**Web Profile, Discovery & Admin MVP**
- [x] Academic profile editor, completeness ring, local regex CV parser, and optional Claude CV extraction
- [x] Server-synced workspace (`GET`/`PUT /api/workspace`) with `localStorage` backup and JSON export
- [x] Heuristic opportunity scoring (35/30/15/20), gap simulation, and opportunity detail views
- [x] Live OpenAlex `/works` search, private custom professor creation, and professor detail views
- [x] Copy-ready outreach draft builder and 5-stage application tracker
- [x] Admin Center: user/role management, CV profile viewer, shared catalog CRUD, route map, and CSV exports

**Google Scholar Profile Parsing & Discovery (Priority)**
- [x] Accept user's Google Scholar profile URL as input (`/profile`)
- [x] Python parser (`BeautifulSoup`) to extract name, affiliation, `h-index`, and 3–5 Research Interest tags (`scripts/scholar_scraper.py`)
- [x] Google Scholar `label:` search discovery fetching top 20–30 researchers per tag (name, profile URL, tags, verified domain)
- [x] Request throttling (`time.sleep(5–10)`) and rate-limit / verification block handling

**Matching & Ranking Engine (Priority)**
- [x] Hard Filter: keep only candidates with a verified email domain (`Verified email at ...`)
- [x] Primary Match (Interest Overlap): score exact + synonym tag matches (`High Priority` for 2+ shared tags)
- [x] Secondary Sorting (`h-index`): sort ties by `h-index` (plus peer-level mode near the user's `h-index`)
- [ ] Shortlist top 10–15 ranked researchers for email discovery & export

**Dual-Layer Email Finder & Outreach Automation (Priority)**
- [ ] Default email layer 1: scrape researcher Homepage link using regex
- [ ] Default email layer 2: fetch latest paper PDF via arXiv / Semantic Scholar API and scan page 1 (`pypdf`) for Corresponding Author email
- [ ] Fallback email layer: search snippets (`"Researcher Name" "@verified_domain" "email"`) via `googlesearch-python` or DuckDuckGo
- [ ] Google Sheet central tracker (`Pending`, `Requested`, `Replied`, `Collaborating` + Approval Checkbox)
- [ ] Google Apps Script `onEdit` trigger: send personalized Gmail when Approval Checkbox is ticked and set status to `Requested`

**Deferred Platform Extras**
- [ ] Persistent Document Vault (S3 / Supabase Storage), transcript OCR fallback, and GitHub repo import
- [ ] Automated scholarship ingestion (EURAXESS, DAAD, FindAPhD, government portals) and deadline ICS calendar export
- [ ] Multi-provider AI adapter layer (Claude, OpenAI, Gemini, OpenRouter/Ollama) and `pgvector` semantic similarity
- [ ] SOP review, CV bullet rewrite, AI advisor chat, and university Compare view
- [ ] Native Gmail Pub/Sub & Microsoft Graph OAuth reply tracking, follow-up scheduler, rate limiting, tests, and PWA offline/push

---

## Sprint Design & Feature Tracker

**Sprint 1 — Core App, Auth & PostgreSQL Foundation** `[x]`
- [x] App Router shell, responsive sidebar/bottom nav, and custom CSS system
- [x] PostgreSQL schema (`users`, `auth_sessions`, `user_workspaces`, `platform_catalog`) and `pg` pool
- [x] Server-side `scrypt` authentication, HTTP-only session cookies, and role separation
- [x] Student workspace sync (`/api/workspace`), `localStorage` fallback, and demo account scripts

**Sprint 2 — Web MVP Discovery, Matching & Admin Center** `[x]`
- [x] Profile editor, completeness ring, regex CV parser, and optional Claude PDF/DOCX extraction
- [x] Account & password management (`components/scholarmatch/account-profile.tsx`)
- [x] 35/30/15/20 heuristic opportunity matching and gap impact simulator
- [x] Live OpenAlex `/works` search, custom private professors, copy-ready outreach drafts, and 5-stage tracker
- [x] Full Admin Center (`/admin/*`: users, roles, CVs, catalog CRUD, routes, CSV exports)

**Sprint 3 (Priority — Implemented)** `[x]`
- [x] Python Google Scholar profile parser (`BeautifulSoup`) extracting name, affiliation, `h-index`, and 3–5 interest tags (`scripts/scholar_scraper.py`)
- [x] Throttled `label:` candidate discovery (`time.sleep(5–10)`) fetching researchers per tag with verified domain extraction
- [x] Hard Filter (`Verified email at ...`) + exact/synonym tag-overlap scoring (`High Priority` for 2+ shared tags) in `lib/scholar-matching.ts`
- [x] Secondary Sorting by `h-index` (with peer-proximity mode) and UI integration in `/profile` and `/professors`

**Sprint 4 (Priority Next) — Dual-Layer Email Finder & Google Sheet Automation** `[ ]`
- [ ] Homepage regex scraper and arXiv / Semantic Scholar latest paper PDF (`pypdf`) email extractor
- [ ] Search-snippet dorking fallback (`googlesearch-python` / DuckDuckGo)
- [ ] Google Sheet research dashboard template (`Pending`, `Requested`, `Replied`, `Collaborating` + Approval Checkbox)
- [ ] Google Apps Script Gmail sender triggered by Approval Checkbox (`onEdit`)

**Sprint 5 — Verified Scholarship Ingestion, Document Vault & Vector AI** `[ ]`
- [ ] Persistent Document Vault, transcript OCR fallback, and GitHub API import
- [ ] Automated ingestion workers (EURAXESS, DAAD, FindAPhD) with LLM requirement citations
- [ ] `pgvector` semantic similarity, university Compare view, and multi-provider AI adapter layer

**Sprint 6 — Native Multi-Inbox Sync, Writing Assistants & Production Hardening** `[ ]`
- [ ] Native Gmail OAuth Pub/Sub & Microsoft Graph OAuth reply sync, classification, and follow-up scheduler
- [ ] SOP review, CV bullet rewrite, grounded AI advisor chat, ICS calendar export, and weekly digest
- [ ] Rate limiting, privacy consent/retention policies, automated E2E suite, and PWA offline/push
