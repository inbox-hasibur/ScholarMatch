# About ScholarMatch

ScholarMatch is a research supervisor and opportunity matching workspace that helps students and researchers discover aligned collaborators/professors from a **Google Scholar profile URL** or **CV/academic profile**, rank best-fit verified matches, uncover missing requirements, find contact emails, and run approval-gated Gmail outreach.

## The Problem
- **Manual supervisor discovery:** Finding professors or collaborators who share your exact research sub-topics across Google Scholar and university pages takes hours.
- **Hidden contact info & requirements:** Google Scholar hides direct emails (showing only verified domains), while scholarship GPA/IELTS rules are scattered across portals.
- **Blind or generic outreach:** Generic cold emails get ignored; students lack a lightweight way to extract verified contacts, personalize emails with matching topics, and track replies.

## The Solution
1. **Priority Pipeline (Google Scholar -> Match -> Email -> Outreach):**
   - **Input Parsing:** User submits a Google Scholar profile link; Python (`BeautifulSoup` / `scholarly`) extracts name, affiliation, `h-index`, and 3–5 Research Interest tags.
   - **Candidate Discovery:** Query Google Scholar `label:` search (`time.sleep(5–10)` rate-limited) for top 20–30 researchers per interest tag.
   - **Filtering & Ranking:** Hard-filter for a `Verified email at ...` domain, rank by exact/synonym interest tag overlap, and sort ties by `h-index` (or peer `h-index` proximity).
   - **Dual-Layer Email Finder:** Check the candidate's Homepage with regex or extract Corresponding Author email from their latest arXiv / Semantic Scholar paper PDF (`pypdf`), falling back to search snippet lookup (`"Name" "@verified_domain" "email"`).
   - **Approval-Gated Outreach & Tracker:** Track shortlisted researchers (`Pending` → `Requested` → `Replied` → `Collaborating`) in a Google Sheet / ScholarMatch tracker, triggering personalized Gmail sends via Google Apps Script only when the Approval Checkbox is ticked.
2. **Opportunity Eligibility & Profile Workspace (Live Web App):**
   - Next.js + PostgreSQL dashboard supporting CV/profile editing, optional Claude CV parsing, OpenAlex lookup, 35/30/15/20 heuristic opportunity scoring, gap simulation, and admin catalog management.

## Tech Stack

| Layer | Technology |
|---|---|
| **Web App & UI** | Next.js 16 (App Router), React 19, TypeScript 5, Custom CSS, `lucide-react` |
| **Database & Auth** | PostgreSQL (`pg` pool; Local PostgreSQL or Supabase), `scrypt` + HTTP-only cookie sessions |
| **Discovery & Extraction (Web)** | OpenAlex `/works` API, `mammoth` (DOCX), optional Anthropic Claude API |
| **Scholar Pipeline (Sprint 3 Live)** | Python (`BeautifulSoup`, `requests`, `time.sleep(5–10)`), TypeScript ranking (`lib/scholar-matching.ts`) |
| **Outreach Automation (Sprint 4 Next)** | Python (`pypdf`, arXiv / Semantic Scholar, search fallback), Google Sheets + Apps Script (`onEdit` -> Gmail) |

## Core Features

### Live in Current Build
- **Auth & Roles:** PostgreSQL registration/sign-in and separated Student (`/dashboard`) and Admin (`/admin`) portals.
- **Google Scholar Import & Discovery:** Paste a Google Scholar profile URL (`/profile`) to import affiliation, `h-index`, and 3–5 interest tags via Python (`BeautifulSoup`), then run throttled `label:` candidate discovery on `/professors`.
- **Verified-Domain, Tag-Overlap & `h-index` Ranker:** Hard-filters for `Verified email at ...`, scores exact and synonym tag matches (`High Priority` for 2+ matches), and sorts ties by highest `h-index` or peer proximity.
- **Profile, CV & OpenAlex:** Editable academic profile, regex + optional Claude CV parser, live OpenAlex author search, and private custom professor entries.
- **Heuristic Matching & Tracker:** 35/30/15/20 sample opportunity scoring, gap action simulator, copy-ready outreach drafts, 5-stage tracker, and Admin CSV exports.

### Priority Next (Sprint 4)
- **Dual-Layer Email Finder & Apps Script Automation:** Homepage regex / paper PDF (`pypdf`) + search-dork email extraction feeding a Google Sheet approval-triggered Gmail sender.

### Later Roadmap (Sprints 5–6)
- Automated scholarship crawlers (EURAXESS, DAAD), `pgvector` embeddings, multi-provider AI adapters, Document Vault, SOP review, and native Gmail/Outlook OAuth reply sync.

## Related Docs
- [`CODEBASE_MAP.md`](./CODEBASE_MAP.md) — Current project file tree, Mermaid graphs, schemas, APIs, and code logic
- [`BACKLOG.md`](./BACKLOG.md) — Prioritized product backlog and Sprint 1–6 tracker
- [`ORIGINAL_PROJECT_PLAN.md`](./ORIGINAL_PROJECT_PLAN.md) — Original detailed project specification
- [`README.md`](../README.md) — Setup guide (Local PostgreSQL / Supabase) and scripts
