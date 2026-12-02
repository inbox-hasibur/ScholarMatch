# About ScholarMatch

ScholarMatch is a full-stack academic matching workspace that helps students check eligibility for Master's/PhD opportunities and scholarships, discover aligned research supervisors, identify concrete profile gaps, and prepare tailored outreach drafts.

## The Problem
- **Scattered requirements:** GPA floors, IELTS bands, skills, and supervisor research topics are spread across university pages and PDFs.
- **Blind applications:** Students apply to programs they cannot pass hard eligibility checks for while missing strong-fit openings.
- **Unclear next steps:** Applicants rarely know which specific improvement unlocks the most opportunities.
- **Slow outreach:** Finding relevant professors and drafting non-generic emails takes hours of manual work.

## The Solution
Upload or enter your academic profile once. ScholarMatch evaluates hard eligibility rules, calculates a transparent **0–100 fit score** (Academic `35%`, Research `30%`, Skills `15%`, Experience `20%`), simulates gap improvements, searches real publication authors via **OpenAlex**, generates fact-based outreach drafts, and tracks applications in one synced pipeline.

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework & UI** | Next.js 16 (App Router), React 19, TypeScript 5 |
| **Styling & Icons** | Custom CSS (`app/globals.css`), `lucide-react` |
| **Database** | PostgreSQL (`pg` connection pool; works with Local PostgreSQL or Supabase) |
| **Authentication** | Custom `scrypt` password hashing + SHA-256 HTTP-only cookie sessions |
| **CV & AI Parsing** | `mammoth` (DOCX), native PDF base64, optional Anthropic Claude API (`/api/ai/extract`) |
| **Research Data** | OpenAlex `/works` REST API (`/api/openalex`) |

## Core Features

### Live in Current Build
- **Auth & Roles:** PostgreSQL-backed registration, sign-in, password/account management, and separated Student (`/dashboard`) and Admin (`/admin`) portals.
- **Profile & CV Extraction:** Editable academic profile, completeness ring, local regex parser, and optional Claude AI extraction (PDF, DOCX, TXT, MD up to 5 MB; files are not stored).
- **Matching & Gap Simulation:** Filterable opportunity explorer with `Pass` / `Not met` / `Unknown` gates, component score breakdown, and simulated gap impact counts.
- **Professor Discovery:** Live OpenAlex author search, keyword-overlap scoring, and private student-added professor profiles.
- **Outreach & Tracker:** Fact-based email draft generator (copy-ready, draft-only) and a 5-stage tracker (`Interested` → `Result`) synced to PostgreSQL + `localStorage`.
- **Admin Center:** User/role management, CV profile viewer, shared catalog editor, route inventory, and personal/academic CSV exports.

### Planned Roadmap
- Automated opportunity ingestion (EURAXESS, DAAD, government portals) and calendar export (ICS).
- Multi-provider AI layer with `pgvector` semantic similarity, SOP review, and AI advisor chat.
- Gmail / Outlook OAuth mailbox sync for staggered, user-approved outreach campaigns and reply tracking.

> **Scope Note:** Default catalog listings are illustrative placeholders until curated by an admin. Match scores use rule/keyword heuristics, OpenAlex verifies authorship (not supervision availability), and automated email sending is not yet connected.

## Related Docs
- [`CODEBASE_MAP.md`](./CODEBASE_MAP.md) — File tree, Mermaid architecture graphs, schemas, APIs, and code logic
- [`BACKLOG.md`](./BACKLOG.md) — Full product backlog and Sprint 1–6 tracker
- [`ORIGINAL_PROJECT_PLAN.md`](./ORIGINAL_PROJECT_PLAN.md) — Original detailed project plan
- [`README.md`](../README.md) — Setup guide (Supabase / Local PostgreSQL) and scripts
