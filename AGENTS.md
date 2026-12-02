<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository Documentation & Git Workflow Rules

After making any code, schema, route, or structural changes in this repository:

1. **Regenerate `docs/CODEBASE_MAP.md`:** Keep the project file tree (first section), visual Mermaid knowledge graphs, database schema map, backend symbol documentation, API reference, and frontend state/component wiring completely in sync with the actual code.
2. **Update `docs/BACKLOG.md` & `docs/ABOUT_PROJECT.md`:** Check off completed `[x]` / pending `[ ]` items and sprint progress in `docs/BACKLOG.md`, and update `docs/ABOUT_PROJECT.md` whenever core features or architecture change.
3. **Verify before committing:** Run typecheck (`npm run typecheck` or `npm.cmd run typecheck`) and relevant checks; never stage or commit `.env*` files, secrets, or `node_modules/`.
4. **Commit and push to GitHub:** Stage, commit, and push your changes to the remote branch (`git push`).
5. **Natural commit messages only:** Write every commit message as a short, natural human phrase of **2 to 5 words** (for example: `login and registration`, `update professor matching filter`, `fix workspace sync check`). Never use conventional-commit prefixes, colons, AI tags, or template prefixes such as `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, or multi-line summaries.

