# CLAUDE.md — Permanent Development Rules for PLACIVO

This file is the enforceable ruleset for any AI-assisted work on this repository. It is deliberately short and directive — full rationale lives in `docs/PROJECT_SPECIFICATION.md` (what to build) and `docs/ARCHITECTURE.md` (how the repo is organized and why). When this file and a stale assumption conflict, this file wins; when this file is silent, defer to those two documents rather than improvising a new pattern.

**Current phase:** implementation. `docs/PROJECT_SPECIFICATION.md` and `docs/ARCHITECTURE.md` exist; `apps/web`, `apps/api`, and `apps/ai` have real, working code and a live Prisma schema/migrations (`docs/DATABASE.md` itself was never produced as a separate document — the schema shipped directly, a gap worth closing but not a reason to treat the schema as not existing). Auth/login is still deliberately unbuilt (mock student auth only) — treat that as the one remaining pre-implementation boundary, not the whole app.

---

## 1. Architecture Rules

- This is a **monorepo**: `apps/web` (Next.js), `apps/api` (Node/Express modular monolith), `apps/ai` (Python/FastAPI), plus `packages/*`. Do not create a fourth top-level app or a new package without updating `docs/ARCHITECTURE.md` first.
- `apps/api` is a **modular monolith**. Every backend domain lives in `apps/api/src/modules/<domain>/` with the standard shape: `routes → service → repository`, plus `schema.ts`, `types.ts`, `index.ts` (public barrel), `__tests__/`.
- **A module's public surface is its `index.ts` only.** Never import another module's `*.repository.ts`, `*.schema.ts`, or route files directly. If module A needs data owned by module B, call B's exported service function.
- **A module's repository is the only code that queries that module's own tables.** No cross-module joins in application code, even though FKs may exist at the DB level for integrity.
- New cross-module side effects (e.g., "job published → notify students") go through the in-process **domain event bus** (`apps/api/src/shared/events`), not a direct service-to-service call, unless the calling module genuinely needs a synchronous answer.
- Before creating a new backend module, check `docs/ARCHITECTURE.md` §8.1 — most candidate domains (academic, skills, projects, certifications, hackathons, open-source, experience) are **submodules of `talent-profile`**, not standalone modules. Verification logic belongs in the `evidence` module, not reimplemented per domain.
- `apps/web` is organized by **feature/domain** (`features/<domain>/`), not by generic file type. `app/` route files compose `features/*` — they do not contain business or display logic themselves. `components/` holds only UI with zero domain knowledge.

## 2. Dependency Rules (hard boundaries — see `docs/ARCHITECTURE.md` §18 for full detail)

Enforce these directions. Never reverse them:

```
Frontend:  app/ → features/<domain> → lib/api-client → apps/api (HTTP)
Backend:   routes → service → repository → database client
AI calls:  any apps/api module → shared/ai-client (HTTP) → apps/ai api/ → apps/ai services/ → apps/ai providers/ → LLM SDK
External:  external-profiles.service → adapters/<platform> → provider SDK/HTTP
Packages:  packages/* may be imported by apps/web and apps/api. packages/* NEVER imports from apps/*.
```

Explicitly forbidden, no exceptions without updating `docs/ARCHITECTURE.md` first:
- frontend → database (direct)
- frontend → `apps/ai` (direct) — always through `apps/api`
- controller/route → repository (skipping service)
- any module → another module's repository/schema internals (deep import)
- any `apps/api` code → an LLM SDK directly (must go through `apps/ai`)
- any `apps/ai` router constructing a prompt inline (must go through `services/` + `prompts/`)
- any module importing a third-party provider SDK (GitHub/LinkedIn/coding-platform client libs) outside `external-profiles/adapters/`

## 3. Coding Standards

- TypeScript: strict mode on, no `any` without a comment justifying it. Prefer explicit return types on exported functions.
- Python: type hints required on all function signatures in `apps/ai`.
- No business logic in `packages/*` — shared packages hold types, validation schemas, enums/constants, and error definitions only (see `docs/ARCHITECTURE.md` §13/15... i.e. the "Shared Packages" section). If you're tempted to put a formula or rule engine in `packages/`, it belongs in the owning domain module instead.
- Don't add abstractions, config flags, or "future-proofing" beyond what the current spec requirement calls for. Match `docs/PROJECT_SPECIFICATION.md` §14 (MVP vs Future Scope) — do not build future-scope items inside an MVP module.

## 4. Security Rules

- **Never trust a client-supplied `studentId` (or any ownership identifier) for data scoping.** Always derive it from the verified JWT server-side. Use the shared `requireSelfOrAdmin` middleware pattern for every student-scoped route.
- Every route enforces RBAC explicitly (`requireRole(...)`) — there is no "default open" route.
- File uploads (resumes, certificates) go through `shared/security/file-validation.ts` (type/size checks) before ever reaching a parser or storage.
- Files never go through the database as blobs. Metadata in Postgres, bytes through the `shared/storage` abstraction only (see `docs/ARCHITECTURE.md` §12).
- No secrets in source control, ever — not in code, not in committed `.env` files, not in test fixtures. Use `.env.example` for documenting required variables without values.
- Every T&P Admin override, evidence verification decision, and denied cross-student access attempt must write an `AuditLog` entry (`apps/api/src/modules/audit`).

## 5. AI Rules

- **Hard eligibility criteria (CGPA, branch, backlog, graduation year) are never decided by an LLM.** Deterministic rules only, per `docs/PROJECT_SPECIFICATION.md` §7's binding rule. The LLM may extract, interpret soft/free-text matches, or phrase an explanation — never output "eligible/not eligible" for hard criteria itself.
- Same determinism rule applies to: DSA/OA/MCQ scoring, the Placement Readiness formula, and Profile Completeness scoring. These are documented formulas in `apps/api`, not AI-service responsibilities.
- Every AI call whose output feeds a downstream decision **must validate against a schema** (`apps/ai/app/schemas`) before being persisted or returned. A schema-validation failure is a logged failure state, not a silently-accepted malformed result.
- Prompts live in `apps/ai/app/prompts/<capability>/v{n}.py`, versioned. Never write a prompt string inline in a service or router.
- AI-extracted or API-imported profile data is **never** auto-marked `VERIFIED`. Verification is either an explicit T&P Admin action (via the `evidence` module) or a narrowly-defined `TrustedSourceRule` — never a default.
- Every call through `shared/ai-client` writes one `AIInteractionLog` entry. Don't bypass the client to call `apps/ai` directly from a module.
- AI-generated content shown to a user (resume text, chatbot responses, interview feedback, eligibility explanations) must be visibly disclosed as AI-generated in the UI.

## 6. Database Rules

- A module's repository owns its module's tables exclusively — see Architecture Rules above.
- Migrations are globally ordered but module-scoped by filename (`NNNN_<module>_<change>.sql`). Every schema change is a new migration file — never hand-edit a prior migration once merged.
- No raw SQL outside the repository layer. Services and routes never construct queries directly.
- Indexes are defined in the migration that creates the table, not bolted on separately later without a migration.
- Do not implement database schema until `docs/DATABASE.md` exists and has been approved — this repository is currently in the architecture phase.

## 7. Testing Rules

- A new domain module is not complete without unit tests in its own `__tests__/` folder (service + repository).
- A new AI capability is not complete without a mocked unit test in `apps/ai/tests/`, and — where `docs/PROJECT_SPECIFICATION.md` §12 defines a target metric for it — an entry in `apps/ai/app/evaluation/`.
- External-integration adapters are tested against fixtures/mocks in `tests/integration-contracts/`, never against live third-party APIs in CI (rate limits, ToS).
- Security boundary tests (e.g., "student A cannot fetch student B's data") live in `tests/security/` and must exist for every student-scoped route.
- Do not skip or comment out a failing test to unblock a commit. Fix the code or fix the test — never silence it.

## 8. Dependency (package) Rules

- Don't add a new npm/PyPI dependency for something the standard library or an already-installed dependency can do.
- New shared dependencies (used by ≥2 apps) should be hoisted to the workspace root where the tooling supports it; app-specific dependencies stay in that app's `package.json`/`pyproject.toml`.
- Don't introduce a second library that duplicates the role of one already chosen in `docs/ARCHITECTURE.md` (e.g., a second validation library alongside Zod, a second ORM) without discussing the change with the user first.

## 9. Naming Conventions (full detail in `docs/ARCHITECTURE.md` §19)

- TS/JS files: `kebab-case.ts`; React components: `PascalCase.tsx`; classes/types: `PascalCase`; variables/functions: `camelCase`; constants: `UPPER_SNAKE_CASE`.
- Python files: `snake_case.py`; classes: `PascalCase`; functions/variables: `snake_case`.
- Every module's public barrel file is `index.ts`.
- Test files live in `__tests__/`, named `<subject>.test.ts` (TS) or `test_<subject>.py` (Python).
- API routes: kebab-case plural nouns, matching `docs/PROJECT_SPECIFICATION.md` §9 exactly.
- DB tables: `snake_case` plural; columns: `snake_case`; FK columns: `<referenced_singular>_id`.
- Top-level docs: `UPPER_SNAKE_CASE.md`. Per-item docs (`docs/DECISIONS/`, `docs/USER_FLOWS/`): `lower-kebab-case.md`.

## 10. Git Rules

- Branch names: `type/short-description` (e.g., `feat/eligibility-engine`, `fix/resume-upload-validation`).
- Commit messages follow Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Never commit directly to `main` without the user's explicit go-ahead for that workflow.
- Never use `--no-verify`, force-push, or amend a pushed commit unless the user explicitly asks.
- Only commit when the user asks you to — do not proactively commit finished work.

## 11. File Organization Rules

- New backend domain code goes in `apps/api/src/modules/<domain>/` following the standard shape (§1 above). Do not add files to `apps/api/src` root or to `shared/` unless the code is genuinely used by 3+ modules.
- New frontend domain code goes in `apps/web/features/<domain>/`. Do not add domain-aware components to `apps/web/components/`.
- New AI capability code goes in `apps/ai/app/{api,services,prompts,schemas}/<capability>` following the pattern in `docs/ARCHITECTURE.md` §12 — never a new top-level folder under `apps/ai/app/`.
- Shared types/validation/enums/errors go in the matching `packages/*` folder — never duplicated between `apps/web` and `apps/api`.
- Don't create documentation files speculatively. `docs/*.md` files listed as "planned" in `docs/ARCHITECTURE.md` §15 are created when their phase begins, not before.
- Don't create empty placeholder directories "for later." A folder is created when the first real file goes into it.

## 12. Process Rule

Follow the phase order the user has set:

```
PROJECT SPECIFICATION → SYSTEM ARCHITECTURE → REPOSITORY SCAFFOLDING → DATABASE ARCHITECTURE → IMPLEMENTATION
```

Do not jump ahead to implementation, database schema, or scaffolding without the user's explicit approval to move to that phase, even if a request seems to imply it. When in doubt about whether something is "architecture" or "implementation," treat it as implementation and ask.
