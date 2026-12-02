# About ScholarMatch

ScholarMatch is a Next.js and PostgreSQL web platform that helps university students match their academic profile and CV against funded Master's/PhD opportunities and potential research supervisors, identify concrete profile gaps, draft personalized professor outreach emails, and track applications in one workspace.

---

## The Problem

Students regularly miss scholarships, funded graduate positions, and research supervisions for structural reasons rather than lack of ability:

1. **Hidden or fragmented requirements:** GPA minimums, language scores (IELTS/TOEFL), required technical skills, and research alignment are scattered across hundreds of university pages and PDFs.
2. **Mismatched applications:** Students spend weeks applying to opportunities they cannot pass hard eligibility checks for while overlooking strong-fit programs.
3. **Unclear improvement priorities:** Applicants rarely know which single change (such as retaking IELTS or documenting a project) unlocks the largest number of opportunities.
4. **Slow, generic outreach:** Finding aligned researchers and writing non-generic first-contact emails to professors is time-consuming and manual.

---

## The Solution

Enter or extract your academic profile once. ScholarMatch:

- Evaluates hard eligibility gates and computes a transparent **0–100 weighted fit score** (Academic `35%`, Research `30%`, Skills `15%`, Experience `20%`).
- Surfaces **actionable gaps** and simulates how improving specific criteria changes your match count.
- Connects to live academic metadata via **OpenAlex** to find active publication authors by topic alongside curated researchers and private student-added professors.
- Generates **fact-based outreach email drafts** referencing your projects and a researcher's topics, and keeps everything organized in a **5-stage application tracker**.

---

## Target Users

| User | Primary Need |
|---|---|
| **Final-year undergraduate** | Find funded Master's/PhD positions and scholarships that fit current grades and skills |
| **Master's student** | Discover supervisors publishing in their thesis area and draft tailored first-contact emails |
| **Applicant improving a profile** | See exactly which score/skill gap blocks eligibility and what unlocks the most matches |
| **Platform administrator** | Curate shared opportunity/professor catalogs, review saved profiles, and export datasets |

---

## Core Features

### Implemented Now (Current Starter / MVP)
- **PostgreSQL Authentication & Roles:** Email/password registration and sign-in with `scrypt` password hashing, SHA-256 hashed HTTP-only session cookies, account/password management, and role separation between students (`/dashboard`, `/profile`, etc.) and administrators (`/admin/*`).
- **Academic Profile & CV Parsing:** Editable student profile (`university`, `graduationYear`, `degree`, `field`, `gpa`/`gpaScale`, `ielts`, `skills`, `interests`, `projects`, `targetCountries`, `fundingRequired`, `statement`), completeness ring, regex-based local CV extraction, and optional **Anthropic Claude API** extraction for PDF, DOCX (`mammoth`), TXT, and MD files (max 5 MB; files are not stored on disk).
- **Transparent Opportunity Scoring & Gap Simulation:** Filterable opportunity explorer (`/opportunities` and `/opportunities/[id]`) with rule-based eligibility (`Pass` / `Not met` / `Unknown`), component score bars, and simulated gap impact counts (`gapActions`).
- **Professor Discovery (OpenAlex + Custom):** Live publication-author search via OpenAlex `/works` (`GET /api/openalex`), keyword-overlap topic scoring, private student-added professors, and researcher detail pages (`/professors/[id]`).
- **Draft-Only Outreach Workspace:** Per-researcher fact-based email drafting (`buildDraft`) with review checkboxes and clipboard copy (`/outreach`).
- **Application Tracker & Sync:** 5-stage pipeline (`Interested`, `Preparing`, `Applied`, `Interview`, `Result`) synced to PostgreSQL (`user_workspaces`) with a browser `localStorage` backup and JSON export/reset.
- **Admin Center:** User and role management (with last-admin protection), saved CV profile browser, shared opportunity/professor catalog editor, route inventory, and formula-safe personal/academic CSV exports.

### Planned Roadmap (Full Production Spec)
- Automated scholarship/PhD ingestion workers (EURAXESS, DAAD, government portals), deduplication, and deadline calendar export (ICS / Google Calendar).
- Plug-and-play multi-provider AI adapter layer (Claude, OpenAI, Gemini, local/OpenRouter) with `pgvector` semantic research-fit embeddings and SOP/CV review.
- Gmail API & Microsoft Graph OAuth integration for staggered, capped outreach sending, reply classification, and automated single follow-ups.

> **Current Prototype Disclaimer:** Default opportunities and sample researchers are illustrative placeholders unless edited by an admin or retrieved from OpenAlex. Match scores are keyword/rule heuristics rather than admission guarantees, OpenAlex authorship does not verify supervision availability, and live email sending is intentionally disabled.

---

## Documentation Index

- [`docs/CODEBASE_MAP.md`](./CODEBASE_MAP.md) — File tree, visual architecture graphs, database schema, backend logic, API contracts, and frontend state map.
- [`docs/BACKLOG.md`](./BACKLOG.md) — Master feature backlog and sprint tracker (`[x]` done / `[ ]` pending).
- [`docs/ORIGINAL_PROJECT_PLAN.md`](./ORIGINAL_PROJECT_PLAN.md) — Original 60-day and 7-day product design specification.
- [`README.md`](../README.md) — Setup instructions (Local PostgreSQL & Supabase), scripts, and environment variables.
