# PLACIVO — Implementation Roadmap

**Status:** Draft v1.0 — Phase 3 deliverable. Built on `docs/PROJECT_SPECIFICATION.md` (v1.1, *what* to build) and `docs/ARCHITECTURE.md` (v1.0, *how the repo is organized*). This document is *when/in-what-order*, broken into independently buildable modules. No code has been written from this document — it is a planning artifact only.

## How to use this document

- Every unit of work has a stable **Module ID** (`PREFIX-NNN`). Reference it directly: "Implement `TALENT-007`" is enough context for any future session to know exactly what to build, using this doc plus `PROJECT_SPECIFICATION.md`/`ARCHITECTURE.md` for detail.
- **Phases below mirror the epic groupings from the planning brief, for readability — a module's Phase number is *not* its build order.** Real build order is the **Implementation Waves** (§ near the end) and each module's **Dependencies** field. Where the two disagree (e.g., a basic Evidence data model is needed *inside* the Talent Profile wave even though "Evidence & Verification" is numbered as a later phase), the Waves section is authoritative and the reordering is called out explicitly where it happens.
- **Scoping decision for this draft:** modules in the core MVP chain — Foundation → Database → Auth → Student Profile → Talent Profile → External Integrations → Evidence → Company → Jobs → JD Analyzer → Eligibility → Job Discovery → Applications → Resume → Skill Gap → Preparation → Question Bank → DSA/OA → CS MCQ → Mock Interview → Placement Readiness (Phases 0–19 and 22) — get **full module cards** (every field the brief requires). Support/hardening/delivery phases (Chatbot, Notifications, Analytics, Dashboard integration, Security hardening, Observability, Testing consolidation, Performance, Deployment, Documentation — Phases 20–21 and 23–32) get a **condensed index** now (ID, name, one-line objective, dependencies, MVP tag, complexity, status) and are expanded to full cards when their wave begins. This is standard rolling-wave planning, not an omission — the core chain is what determines whether the MVP promise (opportunity → eligibility → profile → prep → resume → assessment → interview → readiness) actually works end to end, so it gets full detail first.
- Every module's `Status` starts at `NOT_STARTED`. Update it in place as work proceeds — this document is the tracker, not a separate system (see **Progress Tracking**, near the end).
- "Achievements" (named in the brief as its own category) is **not** a standalone module: per `PROJECT_SPECIFICATION.md` §8, achievements are captured as fields *within* Project, Experience, and Hackathon records, not a separate entity. Noted here once so it isn't mistaken for a missing module later.

## Module Card Fields (legend)

Each full card uses: **Objective**, **Scope**, **Out of Scope**, **Dependencies**, **Areas** (architecture location), **Backend**, **Frontend**, **Database**, **AI**, **External APIs**, **Security**, **Tests**, **Acceptance Criteria**, **Complexity** (XS/S/M/L/XL, relative sizing — not hours), **MVP Tag** (`MVP` / `POST-MVP` / `OPTIONAL` / `FUTURE`, per `PROJECT_SPECIFICATION.md` §14), **Status**.

---

## Implementation Progress Log

**Update 1 (this entry):** Student Profile + Student Dashboard implementation pass. Authentication (Phase 2) deliberately skipped per explicit instruction — a mock-auth middleware stands in (see `apps/api/src/shared/middleware/mock-auth.middleware.ts`), so every `AUTH-*` module below stays `NOT_STARTED`. Module-by-module status (only modules touched this pass are listed; everything else remains `NOT_STARTED` as originally drafted):

| Module | Status | Note |
|---|---|---|
| FOUND-001, 002, 005, 006, 007, 010, 011, 013 | **DONE** | Monorepo (pnpm+Turborepo), TS strict config, env config, packages/{error-definitions,enums-constants,validation-schemas} bootstrapped with real content, error middleware, test runners (Vitest, both apps), docker-compose (untested — see limitations), local file-storage provider. |
| FOUND-003, 004, 009, 012 | NOT_STARTED | No dependency-cruiser boundary lint, no `apps/ai` (out of scope this pass), no commit hooks, no CI pipeline. |
| DB-001, 002 (partial), 003, 004, 005 (partial) | **PARTIAL** | Prisma is the DB client/migration tool (a specific choice beyond what `ARCHITECTURE.md` mandated); connection, transaction pattern via Prisma's own client, and repository pattern are real and working. No live Postgres was available in the dev environment this was built in (see limitations) — migrations were never actually run, and the seed script was never executed against a real DB. |
| PROFILE-001 through PROFILE-005 | **DONE** | Core Student schema/API/validation/frontend, all working end-to-end (verified via `tsc`/`next build`/tests — not against a live DB, see limitations). |
| TALENT-001 through TALENT-018 | **DONE except evidence-linking (004/006/008/010/012, EVID-dependent) and TALENT-014's verification-state *transition* (EVID-006 doesn't exist yet)** | Academic history, Skills, Projects, Experience, Certifications (upload + default-UNVERIFIED state machine data model), Hackathons (+ certificate upload), Open Source, Profile Completeness (deterministic formula, tested), and both frontend integration passes are built. Evidence *linking* is schema-ready (all entities carry `source`) but the actual `evidence` module (EVID-001/002) was not built — see EVID row below. |
| INTEG-001, 002 | **PARTIAL** | The generic `ExternalPlatformProfile` model + manual-entry connect/disconnect API/UI exist for all 5 platforms. The `ExternalProfileAdapter` interface described in `ARCHITECTURE.md` §9 was **not** built as a formal interface — connect is a single manual-entry path for every platform right now, not yet adapter-per-platform. |
| INTEG-003 through INTEG-015 (GitHub/LinkedIn/LeetCode/CodeChef/HackerRank adapters, sync, rate-limiting) | NOT_STARTED | No live API calls to any platform — manual entry only, exactly as the brief required ("do not fake statistics"). |
| EVID-001, 002 | **NOT_STARTED (schema-only)** | `VerificationStatus` enum and the field exist on every claim-bearing table, but there is no dedicated `evidence` module, no `attachEvidence`/`getVerificationStatus` service, and no way for anything to ever become `VERIFIED` (correctly — there's no admin yet to do it). |
| RESUME-001, 002 | **DONE** | Upload, storage, version history (never overwritten), download, archive. |
| RESUME-003 through RESUME-012 | NOT_STARTED | No AI parsing/extraction/generation/ATS scoring — explicitly deferred per the brief ("AI resume parsing will be implemented later"). |
| STUDENTUI-001 through STUDENTUI-006 (conceptually) | **DONE** | `/dashboard` covers profile header, completeness, academic snapshot, external profiles grid, skills, projects, certifications, hackathons, open source, resume, and a new-user welcome state — built as one page rather than the roadmap's originally-separate widget modules, since they share one query. |
| Everything else (Companies, Jobs, Eligibility, Applications, Skill Gap, Preparation, Question Bank, DSA/OA, MCQ, Interviews, Chatbot, Notifications, Readiness, Analytics, Security hardening, Observability, Performance, Deployment, Docs) | NOT_STARTED | Untouched this pass, exactly as scoped. |

See the full implementation report delivered alongside this update for file-by-file detail, verification performed (type-checks, builds, and test runs — all green), and the recommended next module.

**Update 2:** Resume AI auto-fill pass — `apps/ai` stood up for the first time (FOUND-004), and RESUME-003 through RESUME-006 built end-to-end: upload → text extraction (pypdf/python-docx) → Anthropic-backed structured extraction (forced tool-use against a Pydantic schema) → `ResumeExtraction` pending-confirmation row → student review/edit UI → confirm writes through each talent-profile submodule's own service (never a direct table write). `shared/ai-client` (apps/api's only caller of apps/ai) and a narrow `audit` module (the `AIInteractionLog` piece only — not the broader admin-action `AuditLog` from AUDIT-001) were built alongside it, since both were prerequisites the roadmap assumed would already exist from JDAI-001. Note the resulting dependency inversion: the `providers/`/`prompts/`/`schemas/` pattern `ARCHITECTURE.md` describes JDAI-001 establishing first was instead established by RESUME-003, since JD Analysis wasn't in scope this pass — JDAI-001 can reuse it later, not the other way around.

| Module | Status | Note |
|---|---|---|
| FOUND-004 | **DONE** | `apps/ai` Python skeleton (`pyproject.toml`, ruff/mypy config, pytest, `python -m uvicorn` dev script) — built as part of RESUME-003 rather than standalone. |
| RESUME-003 | **DONE** | `apps/ai/app/{api,services,prompts,schemas,providers}/` for resume extraction. `providers/anthropic_provider.py` forces structured output via tool-use; `ANTHROPIC_API_KEY` unset degrades to a clean, logged `ProviderError` (verified: upload still succeeds, extraction row lands `FAILED` with a readable reason) rather than a crash. Unit-tested with a fake provider (mocked LLM, per `ARCHITECTURE.md` §14). |
| RESUME-004 | **DONE** | `ResumeExtraction` Prisma model (1:1 with `ResumeVersion`, `PENDING\|CONFIRMED\|DISCARDED\|FAILED`), migration applied. `resumes.service.upload` orchestrates the `ai-client` call and persists the result — talent-profile tables are untouched until confirm. |
| RESUME-005 | **DONE, simplified** | `features/student-profile/components/ResumeAutoFill.tsx` — one edit-and-confirm review screen per category (not per-field granular accept/reject toggles) with a remove-item action and enum-corrected dropdowns. Meets the "review before trust" boundary; a future pass could split this into true per-field accept/reject if needed. |
| RESUME-006 | **DONE** | `resumesService.confirmExtraction` calls `studentsService.updateProfile`/`skillsService.create`/`projectsService.create`/`experienceService.create`/`certificationsService.create`/`externalProfilesService.connect` — each module's own public service, imported only via its `index.ts` barrel. Unit-tested (`resumes.service.test.ts`), including the duplicate-skill-name conflict path. |
| RESUME-007 | NOT_STARTED | Deterministic ATS keyword-coverage scoring against a JD — still out of scope (no JD Analyzer yet). |
| RESUME-008 | NOT_STARTED | Resume analysis report UI — depends on RESUME-007. |
| RESUME-009 | **DONE (profile-driven variant)** | Not job-specific yet (no JD). `apps/ai` `resume_generation` capability rewrites the assembled Talent Profile into schema-validated ATS content; `resumesService.generateResume` persists it as a `ResumeVersion` (`source = GENERATED`, `generatedContent` JSON, `templateId`). Job targeting waits on JDAI-002. |
| RESUME-010 | **DONE (browser print)** | 4 HTML/CSS templates in `apps/web/features/resume-builder/templates/`; export is browser print-to-PDF (`@media print` in globals.css), not a server-rendered file — so `ResumeVersion.storageKey/fileType/fileSizeBytes` are now nullable. Server-side PDF/DOCX rendering deferred. |
| RESUME-011 | **PARTIAL** | `/resume-builder` page: generate → template picker → live preview → Download PDF. The upload/version-history/auto-fill UI still lives on `/profile/resumes` — not yet a single consolidated page. |
| RESUME-012 | **PARTIAL** | Unit tests for the generation service (`resumes.service.test.ts`), the AI capability (`apps/ai/tests/test_resume_generation_service.py`), and template rendering (`apps/web/features/resume-builder/__tests__`). No §12 formal metric (that one is JD-based, i.e. RESUME-007). |
| (AUDIT-001's `AIInteractionLog` slice) | **DONE (narrow)** | `apps/api/src/modules/audit` — `AIInteractionLog` table + `logAIInteraction`, wired into `shared/ai-client` so every AI call logs itself. The rest of AUDIT-001 (admin-action `AuditLog`, denied cross-student access logging) is still `NOT_STARTED` — there's no admin surface yet to generate those events. |

---

**Update 3:** ATS Resume Builder (profile-driven). New `apps/ai` capability `resume_generation` (schema + versioned prompt + service + router, mirroring `resume_extraction`) — rewrites the student's assembled Talent Profile into ATS-friendly resume content, schema-validated via forced tool-use, one `AIInteractionLog` per call (`RESUME_GENERATION` capability). `resumes` module gained `generateResume` / `getGeneratedContent` / `setTemplate`, `ResumeVersion` gained `generatedContent`/`templateId` and its file columns became nullable. Web: `/resume-builder` page + 4 HTML/CSS templates (Classic/Compact/Dense/Modern), export via browser print-to-PDF, AI-generated content disclosed in the UI per CLAUDE.md §5. Not job-specific (RESUME-009's JD path and RESUME-007's ATS score still need the JD Analyzer). Also this pass: profile-photo upload (`students` module, `photoStorageKey` column), dashboard layout changes, and a dark/light theme toggle.

# PHASE 0 — PROJECT FOUNDATION (Wave 1)

Everything required before any feature module can start. Corresponds to `ARCHITECTURE.md` §1–§5, §19.

### FOUND-001 — Monorepo & Workspace Initialization
**Objective:** Stand up the pnpm-workspace + Turborepo monorepo skeleton with `apps/web`, `apps/api`, `apps/ai`, `packages/*` as defined in `ARCHITECTURE.md` §3.
**Scope:** root `package.json` workspace config; `turbo.json` pipeline; per-app placeholder `package.json`/`pyproject.toml`; root `.gitignore`.
**Out of Scope:** actual app code; CI (FOUND-012); Docker (FOUND-011).
**Dependencies:** none
**Areas:** repo root
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** ensure `.gitignore` excludes `.env*`, `node_modules`, build output from day one.
**Tests:** `turbo run build` (no-op) succeeds against empty apps.
**Acceptance Criteria:** all three apps and all packages are recognized workspace members; a root script can target one app or all apps.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-002 — TypeScript Base Configuration
**Objective:** Shared, strict TypeScript config consumed by `apps/web`, `apps/api`, and every `packages/*` TS package.
**Scope:** `packages/config` base `tsconfig.json` (strict mode on, no implicit `any`); per-app `tsconfig.json` extending it.
**Out of Scope:** Python typing (FOUND-004).
**Dependencies:** FOUND-001
**Areas:** packages/config, apps/web, apps/api
**Backend:** tsconfig extends base. **Frontend:** tsconfig extends base. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a deliberately-typed-wrong sample file fails `tsc --noEmit`.
**Acceptance Criteria:** strict mode enforced repo-wide; no app can silently loosen it without an explicit override.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-003 — Linting, Formatting & Module-Boundary Rules
**Objective:** ESLint + Prettier baseline, plus the dependency-boundary lint rule that enforces `ARCHITECTURE.md` §6.3/§18 (no deep cross-module imports).
**Scope:** shared ESLint config in `packages/config`; Prettier config; `dependency-cruiser` (or equivalent) rule forbidding imports into `modules/*/` except via `index.ts`.
**Out of Scope:** Python linting (FOUND-004).
**Dependencies:** FOUND-002
**Areas:** packages/config, apps/web, apps/api
**Backend:** lint script wired into `apps/api`. **Frontend:** lint script wired into `apps/web`. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a deliberate deep cross-module import fails lint.
**Acceptance Criteria:** `pnpm lint` runs repo-wide; boundary violation is caught, not just style issues.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-004 — Python Project Configuration
**Objective:** `apps/ai` self-contained Python project setup per `ARCHITECTURE.md` §5/§12.
**Scope:** `pyproject.toml`; dependency manager (uv/poetry); ruff (lint) + black (format) + mypy (types) config.
**Out of Scope:** any AI capability code (Phase 9+, Phase 13, Phase 19 etc.).
**Dependencies:** FOUND-001
**Areas:** apps/ai
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** project skeleton only, no capability yet. **External APIs:** N/A
**Security:** N/A
**Tests:** `pytest` runs (zero tests, exits clean); `mypy` runs clean on skeleton.
**Acceptance Criteria:** `apps/ai` builds/runs independently of the JS toolchain, as required by the polyglot-monorepo decision.
**Complexity:** S **MVP Tag:** MVP **Status:** DONE (Update 2 — built as part of RESUME-003, not standalone)

### FOUND-005 — Environment & Secrets Configuration
**Objective:** Config-loading pattern and `.env.example` covering every app.
**Scope:** `shared/config` loader in `apps/api`; equivalent in `apps/ai` (`app/core/config.py`); root `.env.example` documenting required variables with no values.
**Out of Scope:** actual secret values; production secret storage (DEPLOY-008).
**Dependencies:** FOUND-001, FOUND-004
**Areas:** apps/api/src/shared/config, apps/ai/app/core
**Backend:** config loader, schema-validated env parsing. **Frontend:** Next.js public/server env convention documented. **Database:** connection string is a config value, not implemented yet. **AI:** provider key is a config value, not implemented yet. **External APIs:** N/A
**Security:** fails fast on missing required variable; never logs secret values.
**Tests:** missing-required-variable startup test.
**Acceptance Criteria:** every app boots from `.env.example` + placeholder values without crashing on config parsing.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-006 — Shared Packages Bootstrap
**Objective:** Wire `packages/contracts`, `packages/validation-schemas`, `packages/enums-constants`, `packages/error-definitions`, `packages/ui` as buildable, importable packages.
**Scope:** per-package `package.json`, build config, empty-but-exported entrypoint; workspace linking verified from `apps/web` and `apps/api`.
**Out of Scope:** actual shared types/schemas content (added incrementally by the modules that need them).
**Dependencies:** FOUND-001, FOUND-002
**Areas:** packages/*
**Backend:** import smoke-test from apps/api. **Frontend:** import smoke-test from apps/web. **Database:** N/A **AI:** N/A (Python can't import these directly — noted as a documented cross-language sync point, per `ARCHITECTURE.md` §13). **External APIs:** N/A
**Security:** `packages/*` lint rule: must never import from `apps/*` (one-directional dependency, per `ARCHITECTURE.md` §18).
**Tests:** boundary test asserting the one-directional import rule.
**Acceptance Criteria:** both `apps/web` and `apps/api` can import a trivial symbol from each package.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-007 — API Conventions & Error Handling Foundation
**Objective:** Standard response envelope and error-handling middleware skeleton.
**Scope:** `packages/error-definitions` base error classes (`NotFoundError`, `ValidationError`, `ForbiddenError`, etc.) + HTTP status mapping; `apps/api/src/shared/middleware/error.middleware.ts`.
**Out of Scope:** domain-specific errors (added per module as needed).
**Dependencies:** FOUND-006
**Areas:** packages/error-definitions, apps/api/src/shared/middleware
**Backend:** central error handler mounted in `app.ts`. **Frontend:** typed error-shape consumption convention. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** error responses never leak stack traces or internals outside dev mode.
**Tests:** each base error class maps to the correct HTTP status.
**Acceptance Criteria:** an unhandled route error returns a consistent JSON error shape, not a raw stack trace.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-008 — Logging Foundation
**Objective:** Structured logging in `apps/api` and `apps/ai`.
**Scope:** logger setup (e.g., pino in Node, structlog in Python); request-scoped log context (request ID).
**Out of Scope:** log aggregation/alerting (OBS phase).
**Dependencies:** FOUND-005
**Areas:** apps/api/src/shared, apps/ai/app/core
**Backend:** logger instance + request-ID middleware. **Frontend:** N/A **Database:** N/A **AI:** logger instance in apps/ai. **External APIs:** N/A
**Security:** logger never prints secrets/passwords/tokens by default; log field allow-list documented.
**Tests:** log output includes request ID; secret-shaped values (e.g., password field) redacted.
**Acceptance Criteria:** every request in `apps/api` produces one correlated log line.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-009 — Git Conventions & Repo Hygiene
**Objective:** Enforce the branch-naming and Conventional Commits rules from `CLAUDE.md` §10.
**Scope:** commit-message lint (commitlint) optional pre-commit hook; `CONTRIBUTING.md` note (or section in README) documenting branch/commit convention.
**Out of Scope:** CI enforcement (FOUND-012 can call this).
**Dependencies:** FOUND-001
**Areas:** repo root
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a malformed commit message fails the hook (if hook is enabled).
**Acceptance Criteria:** convention is documented and, if enabled, mechanically enforced.
**Complexity:** XS **MVP Tag:** OPTIONAL **Status:** NOT_STARTED

### FOUND-010 — Testing Foundation
**Objective:** Test runners wired for every app, with a trivial passing test proving the harness works.
**Scope:** Vitest/Jest config in `apps/web` and `apps/api`; pytest config in `apps/ai`; root `tests/` scaffolding (e2e/security/integration-contracts folders, empty).
**Out of Scope:** actual domain tests (added per module).
**Dependencies:** FOUND-002, FOUND-004
**Areas:** apps/web, apps/api, apps/ai, tests/
**Backend:** `pnpm test` runs. **Frontend:** `pnpm test` runs. **Database:** N/A **AI:** `pytest` runs. **External APIs:** N/A
**Security:** N/A
**Tests:** one smoke test per app.
**Acceptance Criteria:** `turbo run test` succeeds across the whole repo with placeholder tests.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-011 — Local Dev Orchestration
**Objective:** One-command local dev environment.
**Scope:** `infrastructure/docker/docker-compose.yml` running Postgres + `apps/api` + `apps/ai` + `apps/web`; per-app `Dockerfile` (dev-friendly, not yet production-hardened).
**Out of Scope:** production deployment (Phase 31).
**Dependencies:** FOUND-001, FOUND-005
**Areas:** infrastructure/docker
**Backend:** Dockerfile. **Frontend:** Dockerfile. **Database:** Postgres service in compose. **AI:** Dockerfile. **External APIs:** N/A
**Security:** dev-only credentials in compose, never reused in any other environment.
**Tests:** `docker compose up` yields all services healthy.
**Acceptance Criteria:** a fresh clone can run one command and get a working local stack.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-012 — CI Pipeline Skeleton
**Objective:** Path-filtered CI running lint/test/build per app, no deploy yet.
**Scope:** `infrastructure/ci/` pipeline definitions (e.g., GitHub Actions); path filters so a web-only change doesn't rerun `apps/ai`.
**Out of Scope:** deploy stage (DEPLOY-009).
**Dependencies:** FOUND-003, FOUND-010
**Areas:** infrastructure/ci
**Backend:** CI job. **Frontend:** CI job. **Database:** N/A **AI:** CI job. **External APIs:** N/A
**Security:** CI secrets (if any at this stage) stored in the CI provider's secret store, never in the repo.
**Tests:** CI passes on a trivial PR; fails on a deliberately broken one.
**Acceptance Criteria:** every PR gets automatic lint+test+build feedback.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### FOUND-013 — File Storage Abstraction
**Objective:** The `StorageProvider` interface and a local-disk implementation, per `ARCHITECTURE.md` §12.
**Scope:** `shared/storage/storage.interface.ts` (`upload`, `getSignedUrl`, `delete`, `exists`); `providers/local-provider.ts` for dev; namespaced key convention (`{domain}/{studentId}/{entityId}/{filename}`).
**Out of Scope:** S3/cloud provider implementation (DEPLOY-007); virus scanning (SEC-004).
**Dependencies:** FOUND-005
**Areas:** apps/api/src/shared/storage
**Backend:** interface + local provider. **Frontend:** N/A **Database:** N/A (metadata belongs to the consuming module, e.g. RESUME-002). **AI:** N/A **External APIs:** N/A
**Security:** signed/expiring URL pattern designed in from the start, even though local provider fakes it.
**Tests:** upload → read-back → delete round-trip.
**Acceptance Criteria:** any future module can store a file via this interface without touching disk/S3 APIs directly; provider swap requires no consumer code change.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 1 — DATABASE FOUNDATION (Wave 1)

Only the cross-cutting DB *infrastructure* lives here. Per-entity schemas (users, students, academic records, skills, jobs, etc.) are each delivered as a module inside the epic that first needs them — building all ~25 entities upfront before any feature needs them would violate the brief's own instruction not to assume every entity must be implemented at once. This phase exists so that infrastructure is ready before the first entity (Phase 2's `users` table) arrives.

### DB-001 — Database Connection & Pooling
**Objective:** Postgres connection/pool singleton used by every module's repository.
**Scope:** `shared/database/client.ts`; connection retry/backoff on startup; health-check query.
**Out of Scope:** any table/entity (owned by consuming modules).
**Dependencies:** FOUND-005, FOUND-011
**Areas:** apps/api/src/shared/database
**Backend:** pool client, `/health` DB check. **Frontend:** N/A **Database:** Postgres instance (local, via FOUND-011). **AI:** N/A **External APIs:** N/A
**Security:** connection string only from config, never hardcoded.
**Tests:** connect/disconnect; health check reflects DB down.
**Acceptance Criteria:** any module's repository can obtain a connection through this client and nothing else.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DB-002 — Migration Tooling Setup
**Objective:** Establish the migration runner and the global-ordered, module-scoped filename convention from `ARCHITECTURE.md` §13.
**Scope:** migration tool choice (e.g., node-pg-migrate/Prisma Migrate/Knex); `apps/api/migrations/` folder; `NNNN_<module>_<change>.sql` naming convention documented; up/down migration support.
**Out of Scope:** any actual migration content.
**Dependencies:** DB-001
**Areas:** apps/api/migrations
**Backend:** `migrate up`/`migrate down` scripts. **Frontend:** N/A **Database:** migration history table. **AI:** N/A **External APIs:** N/A
**Security:** migrations run with a distinct (non-superuser) DB role where possible.
**Tests:** apply + rollback a trivial no-op migration.
**Acceptance Criteria:** a new migration file, once added, applies cleanly on a fresh DB and rolls back cleanly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DB-003 — Transaction Helper
**Objective:** Cross-repository transaction helper for a single module's service (e.g., Applications creating a row + emitting a Notifications event atomically).
**Scope:** `shared/database/transaction.ts` wrapping a unit-of-work in one DB transaction.
**Out of Scope:** cross-module distributed transactions (explicitly not needed — modular monolith, single DB, per `ARCHITECTURE.md` §6.1).
**Dependencies:** DB-001
**Areas:** apps/api/src/shared/database
**Backend:** transaction wrapper util. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a failing operation mid-transaction rolls back all writes.
**Acceptance Criteria:** any service can wrap multiple repository calls in one atomic transaction.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DB-004 — Base Repository Pattern & Boundary Enforcement
**Objective:** A documented, consistent repository base pattern, plus the convention check that a module's repository only ever touches its own tables (code-review checklist item now; automatable later).
**Scope:** example/reference repository showing the standard shape from `ARCHITECTURE.md` §8; naming convention for table/column names (`snake_case`, per `ARCHITECTURE.md` §19).
**Out of Scope:** any real entity repository.
**Dependencies:** DB-001, DB-003
**Areas:** apps/api/src/modules/<domain>/<domain>.repository.ts (pattern only)
**Backend:** reference implementation/template. **Frontend:** N/A **Database:** naming convention doc. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** N/A (pattern, not code)
**Acceptance Criteria:** every subsequent entity module follows the same repository shape without reinventing it.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### DB-005 — Seed Runner Foundation
**Objective:** Fixture/seed data runner, one file per domain, per `ARCHITECTURE.md` §13.
**Scope:** `apps/api/seeds/` runner script; convention for idempotent seed files.
**Out of Scope:** actual seed content (added per module, e.g. QBANK-005).
**Dependencies:** DB-002
**Areas:** apps/api/seeds
**Backend:** seed runner script. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** seed runner refuses to run against a production-flagged environment by default.
**Tests:** running the (empty) seed set twice is a no-op the second time.
**Acceptance Criteria:** a new domain's seed file can be dropped in and picked up by the runner with no code change.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 2 — AUTHENTICATION & AUTHORIZATION (Wave 2)

### AUTH-001 — User & Role Data Model
**Objective:** The `User` table (credentials, role) and role enum that every other identity concept builds on.
**Scope:** `users` table (email, password hash, role, timestamps); `Role` enum in `packages/enums-constants` (STUDENT, TP_ADMIN, SUPER_ADMIN, per `PROJECT_SPECIFICATION.md` §2).
**Out of Scope:** Student/Admin profile detail tables (PROFILE-001, AUTH-002's admin extension).
**Dependencies:** DB-002, DB-004, FOUND-006
**Areas:** apps/api/src/modules/auth
**Backend:** `users` migration + repository. **Frontend:** N/A **Database:** `users` table, unique index on email. **AI:** N/A **External APIs:** N/A
**Security:** password hash column only, never plaintext; email uniqueness enforced at DB level.
**Tests:** unique-email constraint violated → clean error, not a raw DB exception.
**Acceptance Criteria:** a `User` row can exist with a role and hashed credential; no other module owns this table.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-002 — Registration
**Objective:** Student self-registration; Super-Admin-driven T&P Admin account creation (per `PROJECT_SPECIFICATION.md` §2.3).
**Scope:** student signup endpoint; admin-provisioning endpoint (Super Admin only); duplicate-email handling.
**Out of Scope:** email/OTP verification (AUTH-008, OPTIONAL).
**Dependencies:** AUTH-001
**Areas:** apps/api/src/modules/auth, apps/api/src/modules/users
**Backend:** registration routes/services. **Frontend:** signup form (wired fully in AUTH-011). **Database:** writes to `users`. **AI:** N/A **External APIs:** N/A
**Security:** password strength validation; no role field accepted from an unauthenticated student-signup request body (role fixed server-side).
**Tests:** duplicate email rejected; weak password rejected; student cannot self-register as admin.
**Acceptance Criteria:** a student can sign up; a Super Admin can provision a T&P Admin; neither path lets a client choose its own role arbitrarily.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-003 — Password Hashing & Storage
**Objective:** Secure password hashing utility used only by the auth module.
**Scope:** `shared/security/password.ts` (bcrypt/argon2 hash + verify).
**Out of Scope:** password reset flow (AUTH-007).
**Dependencies:** AUTH-001
**Areas:** apps/api/src/shared/security
**Backend:** hash/verify utility. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** salted hash, tunable work factor; utility is the *only* place password hashing logic exists.
**Tests:** hash→verify round-trip; wrong password fails verify.
**Acceptance Criteria:** no module other than `auth` ever hashes/compares a password directly.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-004 — Login & Session Issuance
**Objective:** Authenticate a user and issue a short-lived JWT access token.
**Scope:** credential verification; JWT issuance with role claim; login rate limiting; generic failure message (no user-enumeration).
**Out of Scope:** refresh rotation (AUTH-005); OTP (AUTH-008).
**Dependencies:** AUTH-001, AUTH-003, DB-001
**Areas:** apps/api/src/modules/auth
**Backend:** login route/service, JWT signing. **Frontend:** login form (AUTH-011). **Database:** reads `users`. **AI:** N/A **External APIs:** N/A
**Security:** rate-limited attempts; passwords never logged; generic invalid-credential error.
**Tests:** valid/invalid credential cases; rate-limit trigger; token claim shape.
**Acceptance Criteria:** valid login returns a correctly-claimed JWT; invalid login reveals nothing about which field was wrong.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-005 — Refresh Token Rotation
**Objective:** Refresh-token issuance/rotation so access tokens can stay short-lived.
**Scope:** refresh token storage/rotation endpoint; revocation on rotation (old token invalidated).
**Out of Scope:** logout (AUTH-006).
**Dependencies:** AUTH-004
**Areas:** apps/api/src/modules/auth
**Backend:** refresh route/service. **Frontend:** silent-refresh wiring (AUTH-011). **Database:** refresh-token record (hashed, not raw). **AI:** N/A **External APIs:** N/A
**Security:** rotation invalidates the prior refresh token (reuse detection).
**Tests:** rotate → old token rejected; reused old token flagged.
**Acceptance Criteria:** a client can silently obtain a new access token without re-entering credentials, within the refresh token's validity.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-006 — Logout & Token Invalidation
**Objective:** Explicit logout that invalidates the current session.
**Scope:** logout endpoint; refresh-token revocation on logout.
**Out of Scope:** "logout everywhere" (multi-device revocation) — POST-MVP.
**Dependencies:** AUTH-005
**Areas:** apps/api/src/modules/auth
**Backend:** logout route/service. **Frontend:** logout action (AUTH-011). **Database:** marks refresh token revoked. **AI:** N/A **External APIs:** N/A
**Security:** revoked token cannot be used for a subsequent refresh.
**Tests:** logout then attempt refresh → rejected.
**Acceptance Criteria:** logging out reliably ends the session server-side, not just client-side token deletion.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-007 — Password Reset Flow
**Objective:** Forgot-password / reset-password flow.
**Scope:** reset-request endpoint (email-based token); reset-confirm endpoint.
**Out of Scope:** OTP-based reset (AUTH-008 covers OTP generally).
**Dependencies:** AUTH-003, NOTIFY-003 (email delivery — may stub with direct email send until NOTIFY-003 lands)
**Areas:** apps/api/src/modules/auth
**Backend:** reset routes/services, time-limited reset token. **Frontend:** forgot/reset password pages. **Database:** reset-token record. **AI:** N/A **External APIs:** transactional email provider.
**Security:** reset token single-use, short-lived, invalidated after use; no account-existence leakage in the request-reset response.
**Tests:** expired/used token rejected; successful reset invalidates existing sessions.
**Acceptance Criteria:** a student who forgets their password can regain access without T&P/admin intervention.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-008 — Email/OTP Verification
**Objective:** Verify a new account's email address before full access.
**Scope:** verification email/OTP send + confirm endpoint.
**Out of Scope:** N/A
**Dependencies:** AUTH-002, NOTIFY-003
**Areas:** apps/api/src/modules/auth
**Backend:** verification routes/services. **Frontend:** verify-email screen. **Database:** verification-token/OTP record. **AI:** N/A **External APIs:** transactional email provider.
**Security:** OTP rate-limited and short-lived.
**Tests:** expired OTP rejected; correct OTP marks account verified.
**Acceptance Criteria:** unverified accounts are distinguishable and (per institutional policy) may be restricted until verified.
**Complexity:** M **MVP Tag:** OPTIONAL **Status:** NOT_STARTED — not explicitly required by `PROJECT_SPECIFICATION.md`; included as a reasonable security practice, but does not block MVP.

### AUTH-009 — RBAC Middleware & Role Guards
**Objective:** The `requireRole(...)` and `requireSelfOrAdmin(...)` middleware that every subsequent route depends on.
**Scope:** role-guard middleware; self-ownership guard comparing JWT-derived `studentId` against the resource owner (never a client-supplied ID), per `PROJECT_SPECIFICATION.md` FR-002 and `ARCHITECTURE.md` §16.
**Out of Scope:** per-route wiring across all modules (AUTH-010 + ongoing per module).
**Dependencies:** AUTH-004
**Areas:** apps/api/src/shared/middleware
**Backend:** `rbac.middleware.ts`. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** this *is* the security control for FR-002 (cross-student access denial) — written once, reused everywhere.
**Tests:** wrong-role request rejected; student A requesting student B's resource rejected.
**Acceptance Criteria:** any route can declare its required role/ownership rule in one line and get it enforced correctly.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-010 — Route Protection Wiring Convention
**Objective:** Establish the convention for mounting guarded routers in `app.ts` so every future module follows it consistently.
**Scope:** `app.ts` router-mounting pattern; documented checklist ("every new module's routes must declare a role guard").
**Out of Scope:** N/A
**Dependencies:** AUTH-009
**Areas:** apps/api/src/app.ts
**Backend:** wiring pattern + lint/review checklist. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** prevents an "accidentally open" route by making the guard declaration part of the standard module scaffold.
**Tests:** a route mounted without a guard fails a repo-level check (manual review checklist at this stage; SEC-002 later automates the audit).
**Acceptance Criteria:** the pattern is documented and demonstrated on one real route (login) before other modules copy it.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-011 — Frontend Auth State & Session Handling
**Objective:** `apps/web` login/signup UI, session storage, and route-group guarding.
**Scope:** `(auth)` route group pages; `lib/auth` session helpers; `middleware.ts` guarding `(student)`/`(admin)` route groups by role.
**Out of Scope:** profile UI (PROFILE-004).
**Dependencies:** AUTH-004, AUTH-005, AUTH-006
**Areas:** apps/web/app/(auth), apps/web/lib
**Backend:** consumes AUTH-004/005/006 endpoints. **Frontend:** login/signup pages, session hook, middleware guard. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** tokens never stored in a way readable by injected third-party scripts (httpOnly cookie preferred over localStorage — decided at implementation time).
**Tests:** unauthenticated visit to `(student)`/`(admin)` redirects to login; wrong-role visit is blocked.
**Acceptance Criteria:** a student can sign up, log in, stay logged in across a refresh, and log out; an admin route is unreachable to a student session.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-012 — Audit Log Foundation
**Objective:** The `AuditLog` table and write/query service that every later admin/security-sensitive action logs to.
**Scope:** `apps/api/src/modules/audit` — `AuditLog` schema (actor, action, timestamp, target), write API, query API (Super Admin/T&P Admin scoped).
**Out of Scope:** `AIInteractionLog` (added alongside the first AI module, JDAI phase, but owned by this same `audit` module per `ARCHITECTURE.md` §8.1).
**Dependencies:** AUTH-009, DB-002
**Areas:** apps/api/src/modules/audit
**Backend:** audit module (routes/service/repository). **Frontend:** N/A yet (viewer is ADMINUI-007). **Database:** `audit_logs` table, indexed on actorId/timestamp/action. **AI:** N/A **External APIs:** N/A
**Security:** append-only — no update/delete API exposed for audit rows.
**Tests:** a logged action is retrievable and immutable.
**Acceptance Criteria:** any later module can write one audit entry through one shared call, with no bespoke logging per module.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### AUTH-013 — Authentication & Authorization Test Suite
**Objective:** Consolidated test coverage proving the identity/RBAC foundation is sound before anything is built on top of it.
**Scope:** end-to-end tests across AUTH-001–012: signup, login, refresh, logout, reset, RBAC boundary cases.
**Out of Scope:** domain-specific RBAC cases owned by later modules (they add their own tests; this suite covers the shared mechanism).
**Dependencies:** AUTH-001 through AUTH-012
**Areas:** apps/api/src/modules/auth/__tests__, apps/api/test
**Backend:** integration test suite. **Frontend:** AUTH-011 component/flow tests. **Database:** test-DB fixtures. **AI:** N/A **External APIs:** N/A
**Security:** this suite *is* the security verification for the whole identity layer.
**Tests:** (this module is the tests) — full login/refresh/logout/reset/RBAC matrix.
**Acceptance Criteria:** green suite is a hard prerequisite before Phase 3 begins.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 3 — USER & STUDENT FOUNDATION (Wave 3)

The *core* Student identity — fast-lookup fields used directly by Eligibility. Detailed multi-semester history belongs to Phase 4 (Talent Profile), per `ARCHITECTURE.md` §8.1's split between `Student` (core snapshot) and the Talent Profile's `SemesterRecord`/etc.

### PROFILE-001 — Student Core Identity & Academic Summary Schema
**Objective:** The `students` table: branch, current CGPA, graduation year, active backlog count — the fields Eligibility reads directly.
**Scope:** `students` migration (1:1 with `users` where role=STUDENT); repository.
**Out of Scope:** semester-by-semester history (TALENT-002).
**Dependencies:** AUTH-001, DB-002
**Areas:** apps/api/src/modules/students
**Backend:** schema + repository. **Frontend:** N/A **Database:** `students` table, index on branch/CGPA/graduationYear. **AI:** N/A **External APIs:** N/A
**Security:** row only writable by its owning student or a Super Admin migration script — never by another student.
**Tests:** one student cannot write another's row.
**Acceptance Criteria:** a student's core identity fields are queryable fast enough for eligibility filtering (per spec §4 performance NFR).
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PROFILE-002 — Student Profile API
**Objective:** CRUD endpoints for the core identity fields.
**Scope:** `GET/PUT /students/me`.
**Out of Scope:** talent-profile sub-resource endpoints (Phase 4's own APIs).
**Dependencies:** PROFILE-001, AUTH-009
**Areas:** apps/api/src/modules/students
**Backend:** routes/service. **Frontend:** consumed by PROFILE-004. **Database:** reads/writes `students`. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped via `requireSelfOrAdmin`.
**Tests:** update reflects immediately on re-read; cross-student write attempt rejected.
**Acceptance Criteria:** a student can view and edit their own core profile fields via API.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PROFILE-003 — Student Profile Validation
**Objective:** Field-level validation for core identity data.
**Scope:** CGPA range validation (institution scale — flagged as `PROJECT_SPECIFICATION.md` §13 edge case: "invalid CGPA"); required-field checks; graduation-year sanity bounds.
**Out of Scope:** talent-profile field validation (each Phase 4 module owns its own).
**Dependencies:** PROFILE-002, packages/validation-schemas (FOUND-006)
**Areas:** apps/api/src/modules/students, packages/validation-schemas
**Backend:** Zod schema + `validate.middleware.ts` usage. **Frontend:** shared schema reused for client-side validation. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** out-of-range CGPA rejected; missing branch rejected.
**Acceptance Criteria:** invalid profile data cannot reach the database; a matching client-side check exists.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PROFILE-004 — Student Profile Frontend
**Objective:** Profile summary + edit form for core fields.
**Scope:** `features/student-profile` base + `app/(student)/profile` page shell (which Phase 4's sub-sections will extend).
**Out of Scope:** talent-profile section UIs (own modules in Phase 4).
**Dependencies:** PROFILE-002, PROFILE-003, AUTH-011
**Areas:** apps/web/features/student-profile, apps/web/app/(student)/profile
**Backend:** consumes PROFILE-002. **Frontend:** summary view + edit form. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A (enforced server-side)
**Tests:** form validation mirrors PROFILE-003; save round-trip.
**Acceptance Criteria:** a student can see and edit their core profile from the web app.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PROFILE-005 — Profile Foundation Test Suite
**Objective:** Coverage for PROFILE-001–004 before Talent Profile builds on top.
**Scope:** unit + integration tests across the module.
**Out of Scope:** N/A
**Dependencies:** PROFILE-001 through PROFILE-004
**Areas:** apps/api/src/modules/students/__tests__, apps/web/features/student-profile/__tests__
**Backend:** service/repository tests. **Frontend:** form/component tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** ownership-boundary test.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Phase 4 begins.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 4 — STUDENT TALENT PROFILE (Wave 4)

The major expansion from the Comprehensive Talent Profile requirement (`PROJECT_SPECIFICATION.md` FR-200–FR-213, `ARCHITECTURE.md` §5.15/§8.1). **Dependency-order note:** a slim Evidence foundation (`EVID-001`, `EVID-002` — full cards in Phase 6) is pulled forward into this wave, because Skills/Certifications/Hackathons/Open-Source all need to attach evidence from the start; the *full* verification workflow (admin review UI, rejection reasons) is built out later in Phase 6 once there's real content to verify. This reordering is intentional — see the Waves section.

### TALENT-001 — Talent Profile Orchestrator Foundation
**Objective:** The `talent-profile` module scaffold that will compose all submodules below into one aggregate read, per `ARCHITECTURE.md` §8.1.
**Scope:** `modules/talent-profile/` skeleton with an `index.ts` exposing `getFullProfile(studentId)` (initially returns just PROFILE-001 data; expanded incrementally as each submodule lands).
**Out of Scope:** any submodule's own table (each owns its own).
**Dependencies:** PROFILE-002
**Areas:** apps/api/src/modules/talent-profile
**Backend:** orchestrator service composing submodule service calls. **Frontend:** N/A **Database:** owns only `ProfileCompletenessScore` (added in TALENT-015). **AI:** N/A **External APIs:** N/A
**Security:** aggregate read still self-scoped via `requireSelfOrAdmin`.
**Tests:** aggregate call returns correctly shaped (if mostly empty) profile.
**Acceptance Criteria:** every later Phase 4 module registers itself with this orchestrator instead of exposing a second, competing "full profile" endpoint.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-002 — Academic History
**Objective:** Multi-semester CGPA/SGPA, prior education (10th/12th/diploma), and backlog history — never overwriting, per FR-200.
**Scope:** `SemesterRecord`, `PriorEducationRecord`, `BacklogRecord` schemas/API/frontend; append-only semester entry; conflict flagging (spec §13 "conflicting academic records").
**Out of Scope:** the single current-CGPA snapshot (already in PROFILE-001; this module supplies its historical detail, and PROFILE-001's snapshot may be kept in sync by this module on write).
**Dependencies:** TALENT-001, DB-002
**Areas:** apps/api/src/modules/talent-profile/academic
**Backend:** schema/API for 3 record types. **Frontend:** academic history editor (`features/student-profile/academic`). **Database:** 3 tables, indexed on (studentId, semester). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped; T&P Admin read-only per least-privilege default.
**Tests:** re-entering a semester CGPA doesn't overwrite the prior row; conflict is flagged, not silently accepted.
**Acceptance Criteria:** a student's full academic history is visible and historically preserved, satisfying FR-200.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-003 — Skills CRUD
**Objective:** Structured skill records (category, proficiency, duration), per FR-201.
**Scope:** `Skill` schema/API/frontend; category enum (language/framework/library/database/cloud/DevOps/AI-ML/DSA/CS-fundamentals/web/mobile/other).
**Out of Scope:** evidence linking (TALENT-004).
**Dependencies:** TALENT-001
**Areas:** apps/api/src/modules/talent-profile/skills
**Backend:** schema/API. **Frontend:** skills editor. **Database:** `skills` table, index (studentId, category). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** category/proficiency validation.
**Acceptance Criteria:** a student can add, edit, and remove skills with a `lastUpdated` timestamp maintained automatically.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-004 — Skills Evidence Linking
**Objective:** Connect a Skill claim to supporting Evidence, per FR-201/FR-211.
**Scope:** call `evidence.service.attachEvidence('SKILL', skillId, sourceInfo)` from the skills flow; UI affordance to attach a project/certification/external-profile as evidence for a skill.
**Out of Scope:** the Evidence module's own internals (EVID-001/002, Phase 6).
**Dependencies:** TALENT-003, EVID-001, EVID-002
**Areas:** apps/api/src/modules/talent-profile/skills
**Backend:** calls evidence module's public interface only (per `ARCHITECTURE.md` §6.3 boundary rule). **Frontend:** "add evidence" UI on a skill. **Database:** none new (uses Evidence table). **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a skill can carry zero, one, or multiple evidence links.
**Acceptance Criteria:** a skill's evidence and verification status are visible wherever the skill is shown.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-005 — Project Portfolio CRUD
**Objective:** Expanded project records, per FR-210.
**Scope:** `Project` schema/API/frontend — name, description, problem solved, technologies, GitHub/demo URLs, role, team members, dates, media.
**Out of Scope:** hackathon association (TALENT-006).
**Dependencies:** TALENT-001
**Areas:** apps/api/src/modules/talent-profile/projects
**Backend:** schema/API. **Frontend:** project editor. **Database:** `projects` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** duplicate-project heuristic warning (spec §13).
**Acceptance Criteria:** a student can build a full project portfolio entry beyond a bare title/link.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-006 — Project–Hackathon Association & Evidence Linking
**Objective:** Optional link from a Project to a Hackathon record, plus evidence attachment (same pattern as TALENT-004).
**Scope:** optional FK/reference field; evidence attach affordance.
**Out of Scope:** the Hackathon module itself (TALENT-009, built after this — this module's association is wired once TALENT-009 exists; can ship as a schema-only stub until then).
**Dependencies:** TALENT-005, EVID-002
**Areas:** apps/api/src/modules/talent-profile/projects
**Backend:** reference field + evidence attach call. **Frontend:** "link to hackathon" UI. **Database:** nullable reference column. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** linking/unlinking a hackathon reference.
**Acceptance Criteria:** a hackathon project and its standalone Project record are the same entity from the student's point of view, not duplicated data entry.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-007 — Experience CRUD
**Objective:** Internship/work/freelance/research/volunteering/leadership entries, per FR-209.
**Scope:** `Experience` schema/API/frontend.
**Out of Scope:** evidence linking (TALENT-008).
**Dependencies:** TALENT-001
**Areas:** apps/api/src/modules/talent-profile/experience
**Backend:** schema/API. **Frontend:** experience editor. **Database:** `experience` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** date-range validation (end after start).
**Acceptance Criteria:** a student can record every experience type the spec lists, not just "internship."
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-008 — Experience Evidence Linking
**Objective:** Same evidence pattern as TALENT-004, applied to Experience.
**Scope:** attach-evidence call + UI affordance.
**Out of Scope:** N/A
**Dependencies:** TALENT-007, EVID-002
**Areas:** apps/api/src/modules/talent-profile/experience
**Backend:** evidence attach call. **Frontend:** "add evidence" UI. **Database:** none new. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** same as TALENT-004, applied to experience.
**Acceptance Criteria:** experience entries carry the same evidence/verification visibility as skills.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-009 — Hackathon Portfolio CRUD
**Objective:** Hackathon records, per FR-206.
**Scope:** `Hackathon` schema/API/frontend — name, organizer, date, position, team, project details, certificate, links, verification status.
**Out of Scope:** the certificate *upload* mechanism (reuses FOUND-013 + TALENT-013's pattern).
**Dependencies:** TALENT-001, FOUND-013
**Areas:** apps/api/src/modules/talent-profile/hackathons
**Backend:** schema/API. **Frontend:** hackathon editor. **Database:** `hackathons` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped; certificate file goes through file-validation (SEC-004, hardened later; basic type/size check present from this module's first cut).
**Tests:** duplicate-hackathon heuristic (spec §13).
**Acceptance Criteria:** a student can build a hackathon portfolio entry, and TALENT-006 can now resolve real hackathon references.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-010 — Hackathon Evidence & Verification Linking
**Objective:** Same evidence pattern applied to Hackathon claims.
**Scope:** attach-evidence call + UI affordance.
**Out of Scope:** N/A
**Dependencies:** TALENT-009, EVID-002
**Areas:** apps/api/src/modules/talent-profile/hackathons
**Backend:** evidence attach call. **Frontend:** evidence UI. **Database:** none new. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** same pattern as TALENT-004.
**Acceptance Criteria:** hackathon claims show verification status consistently with every other claim type.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-011 — Open-Source Contributions CRUD
**Objective:** User-declared open-source contribution records, per FR-205.
**Scope:** `OpenSourceContribution` schema/API/frontend — project/org, contribution type, PRs/issues/commits, links, dates, role, description.
**Out of Scope:** GitHub-sourced automatic contributions (TALENT-012).
**Dependencies:** TALENT-001
**Areas:** apps/api/src/modules/talent-profile/open-source
**Backend:** schema/API. **Frontend:** contribution editor. **Database:** `open_source_contributions` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** required-field validation.
**Acceptance Criteria:** a student can declare an open-source contribution manually, tagged `source = USER_ENTERED`.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-012 — Open-Source Contribution Evidence Linking (GitHub-sourced)
**Objective:** Let a GitHub-imported contribution (once `INTEG-004` exists) evidence a declared contribution, per FR-205's "user-declared vs. verified/externally-sourced" distinction.
**Scope:** evidence attach call using an `ExternalPlatformProfile` (GitHub) record as the source; degrades gracefully to manual-only if GitHub isn't connected yet.
**Out of Scope:** the GitHub adapter itself (INTEG-004).
**Dependencies:** TALENT-011, EVID-002, INTEG-004 (soft dependency — module ships functional without it, richer with it)
**Areas:** apps/api/src/modules/talent-profile/open-source
**Backend:** evidence attach call, sourced from external-profiles data when available. **Frontend:** "link GitHub activity" UI. **Database:** none new. **AI:** N/A **External APIs:** via INTEG-004, not called directly here.
**Security:** N/A
**Tests:** contribution with and without GitHub evidence both function correctly.
**Acceptance Criteria:** a GitHub-connected student's declared contribution can show as evidenced without duplicating GitHub-fetch logic in this module.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-013 — Certifications CRUD & Document Upload
**Objective:** Certification records with file upload, per FR-207.
**Scope:** `Certification` schema/API/frontend — name, issuer, issue/expiry date, credential ID/URL, file upload, associated skills.
**Out of Scope:** verification state transitions (TALENT-014).
**Dependencies:** TALENT-001, FOUND-013
**Areas:** apps/api/src/modules/talent-profile/certifications
**Backend:** schema/API, file upload via storage abstraction. **Frontend:** certification upload + editor. **Database:** `certifications` table, index (studentId, verificationStatus). **AI:** N/A **External APIs:** N/A
**Security:** file type/size validated before storage (basic pass here; SEC-004 hardens further).
**Tests:** duplicate-certificate heuristic (spec §13); expiry date validation.
**Acceptance Criteria:** uploading a certificate never sets it to `VERIFIED` by itself — default state is `UNVERIFIED`, satisfying the FR-207 hard rule.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-014 — Certification Verification State Machine
**Objective:** Wire certification records into the Evidence module's verification states.
**Scope:** state transitions (`UNVERIFIED → PENDING_VERIFICATION → VERIFIED/REJECTED`, plus `EXPIRED` on date passing); expiry job/check.
**Out of Scope:** the T&P Admin review UI itself (EVID-005, Phase 6).
**Dependencies:** TALENT-013, EVID-001, EVID-002
**Areas:** apps/api/src/modules/talent-profile/certifications
**Backend:** state-transition logic delegating to `evidence.service`. **Frontend:** status badge on certification. **Database:** none new (status lives on Evidence/Certification per `ARCHITECTURE.md` §8). **AI:** N/A **External APIs:** N/A
**Security:** only `evidence.service.setVerification` (T&P-Admin-gated) can move a certification to `VERIFIED`/`REJECTED` — never the student's own request.
**Tests:** a student cannot self-verify; expiry transition triggers automatically past the expiry date.
**Acceptance Criteria:** the Eligibility Engine (Phase 10) can later trust `VERIFIED` certifications specifically, per spec §5.6's binding rule.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-015 — Profile Completeness Scoring
**Objective:** The deterministic, documented, configurable completeness formula, per FR-213.
**Scope:** `ProfileCompletenessScore` model; formula over categories (academic, skills, projects, GitHub, LinkedIn, coding platforms, certifications, experience, hackathons, open source, resume); recompute-on-change trigger.
**Out of Scope:** any AI involvement — this is explicitly deterministic per spec §7.
**Dependencies:** TALENT-002 through TALENT-013 (reads across all categories), TALENT-001
**Areas:** apps/api/src/modules/talent-profile/completeness
**Backend:** formula service + recompute trigger (via domain event on any profile-category write). **Frontend:** completeness meter (`STUDENTUI-002` consumes this). **Database:** `profile_completeness_scores` table. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** same profile state always yields the same percentage (determinism test, per spec §12 addition).
**Acceptance Criteria:** the formula and its category weights are documented in code, not a magic number.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-016 — Talent Profile Frontend: Academic, Skills, Projects
**Objective:** Consolidated frontend integration for the first three sections into the profile page shell from PROFILE-004.
**Scope:** `features/student-profile/academic`, `.../skills`, `.../projects` fully wired to their backend modules; navigation within the profile page.
**Out of Scope:** the remaining sections (TALENT-017).
**Dependencies:** TALENT-002, TALENT-003, TALENT-004, TALENT-005, TALENT-006, PROFILE-004
**Areas:** apps/web/features/student-profile
**Backend:** consumes TALENT-002/003/004/005/006 APIs. **Frontend:** section editors + navigation. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** each section's CRUD flow works end to end through the UI.
**Acceptance Criteria:** a student can build out academic history, skills, and projects entirely from the web app.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-017 — Talent Profile Frontend: Experience, Hackathons, Open Source, Certifications
**Objective:** Consolidated frontend integration for the remaining sections.
**Scope:** `features/student-profile/experience`, `.../hackathons`, `.../open-source`, `.../certifications` fully wired.
**Out of Scope:** GitHub/LinkedIn/coding-platform UI (INTEG-014, Phase 5 — those are external-profile, not talent-profile, features per the split in `ARCHITECTURE.md` §7).
**Dependencies:** TALENT-007, TALENT-008, TALENT-009, TALENT-010, TALENT-011, TALENT-012, TALENT-013, TALENT-014, PROFILE-004
**Areas:** apps/web/features/student-profile
**Backend:** consumes the corresponding APIs. **Frontend:** section editors, certification upload UI with verification-status badge. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** each section's CRUD flow works end to end through the UI, including certificate upload.
**Acceptance Criteria:** the full Talent Profile (minus external integrations) is student-editable from one coherent page.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### TALENT-018 — Talent Profile Test Suite
**Objective:** Coverage across all of Phase 4 before Eligibility/Resume/Skill-Gap (which all consume this data) are built.
**Scope:** unit + integration tests spanning TALENT-001–017.
**Out of Scope:** N/A
**Dependencies:** TALENT-001 through TALENT-017
**Areas:** apps/api/src/modules/talent-profile/**/__tests__, apps/web/features/student-profile/__tests__
**Backend:** service/repository tests per submodule. **Frontend:** section component/flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoping boundary tests across every submodule.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Phases 6, 10, 13, 14 (Evidence, Eligibility, Resume, Skill Gap) begin consuming this data in earnest.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 5 — EXTERNAL PROFILE INTEGRATIONS (Wave 4)

Implements the adapter architecture from `ARCHITECTURE.md` §9 and `PROJECT_SPECIFICATION.md` FR-202–204/§15.7. **Build the interface before any real adapter** — this is the module that makes "add Codeforces later" a one-file change instead of a rewrite.

### INTEG-001 — Integration Abstraction: ExternalProfileAdapter Interface & Registry
**Objective:** The one interface every provider adapter implements, plus a registry mapping `platform → adapter`.
**Scope:** `ExternalProfileAdapter` TS interface (`platform`, `capabilities`, `validateIdentifier`, `fetchProfile`, `normalize`); `NormalizedExternalProfile` shape; adapter registry.
**Out of Scope:** any real adapter (INTEG-004–008).
**Dependencies:** TALENT-001
**Areas:** apps/api/src/modules/external-profiles/adapters
**Backend:** interface + registry, no concrete adapter yet. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** registry resolves a platform ID to the correct adapter (using a fake test adapter).
**Acceptance Criteria:** a new adapter can be registered without touching any other file in this module.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-002 — ExternalPlatformProfile Data Model & Generic CRUD
**Objective:** The one table every platform's connection lives in, per FR-204.
**Scope:** `ExternalPlatformProfile` schema (platform, username, profileUrl, statistics JSONB, achievements JSONB, lastSyncedAt, verificationStatus, source); connect/list/disconnect API, platform-agnostic.
**Out of Scope:** any provider-specific fetch logic (that's each adapter's job).
**Dependencies:** INTEG-001, DB-002
**Areas:** apps/api/src/modules/external-profiles
**Backend:** schema/API. **Frontend:** N/A yet (INTEG-014). **Database:** `external_platform_profiles` table, index (studentId, platform). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped connect/disconnect.
**Tests:** connect → list → disconnect round-trip for a fake platform.
**Acceptance Criteria:** this table and API never change shape when a new platform is added.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-003 — Provider Configuration & Adapter Registration System
**Objective:** Config-driven enablement of adapters (API keys/tokens where needed, per-adapter feature flags).
**Scope:** config entries per adapter; registration wiring at app startup.
**Out of Scope:** N/A
**Dependencies:** INTEG-001, FOUND-005
**Areas:** apps/api/src/modules/external-profiles/adapters, shared/config
**Backend:** config-to-registry wiring. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** any third-party API credentials via `shared/config`, never hardcoded.
**Tests:** disabling a platform in config makes it unavailable without a code change.
**Acceptance Criteria:** an adapter can be toggled on/off per environment (e.g., disable LinkedIn manual-entry-only mode explicitly in config).
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-004 — GitHub Adapter
**Objective:** Automated, public-data-only GitHub integration, per FR-202.
**Scope:** `validateIdentifier`/`fetchProfile`/`normalize` against GitHub's public REST API (repos, languages, stars/forks, pinned repos); `capabilities.supportsAutoSync = true`.
**Out of Scope:** any private-repo access (explicitly never attempted, per FR-202).
**Dependencies:** INTEG-001, INTEG-002, INTEG-003
**Areas:** apps/api/src/modules/external-profiles/adapters/github
**Backend:** adapter implementation. **Frontend:** connect UI (INTEG-014). **Database:** writes `ExternalPlatformProfile` rows via INTEG-002. **AI:** N/A **External APIs:** GitHub public REST API.
**Security:** public data only; respects GitHub rate limits (INTEG-011).
**Tests:** valid/invalid username; nonexistent profile; private-repo data never appears in normalized output.
**Acceptance Criteria:** a student's GitHub public activity is imported and normalized without any adapter-specific logic leaking outside this folder.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-005 — LinkedIn Adapter (Manual-Entry)
**Objective:** LinkedIn support scoped to manual/import entry only, per `ARCHITECTURE.md` §15.7 (live API access not assumed available — see `PROJECT_SPECIFICATION.md` §17 open question 11).
**Scope:** `capabilities.supportsAutoSync = false`; `fetchProfile` unimplemented (throws `NotSupported`); manual-entry path accepting a student-provided `NormalizedExternalProfile` shape directly (headline, education, experience, skills, projects).
**Out of Scope:** live LinkedIn API sync (FUTURE, pending §17 open question 11).
**Dependencies:** INTEG-001, INTEG-002
**Areas:** apps/api/src/modules/external-profiles/adapters/linkedin
**Backend:** manual-entry adapter variant. **Frontend:** manual-entry form (INTEG-014). **Database:** writes `ExternalPlatformProfile` with `source = USER_ENTERED`. **AI:** N/A **External APIs:** none (by design).
**Security:** no scraping attempted, ever — this is a hard constraint, not a placeholder for later automation without re-review.
**Tests:** manual entry persists correctly tagged; `fetchProfile` call is a no-op/error, not a silent failure.
**Acceptance Criteria:** LinkedIn presence is capturable in MVP without violating LinkedIn's terms of service.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-006 — LeetCode Adapter
**Objective:** LeetCode support with manual entry as the guaranteed baseline and automated sync attempted only if a stable path exists at build time, per `ARCHITECTURE.md` §15.7.
**Scope:** manual-entry path (always available); best-effort `fetchProfile` implementation evaluated at build time.
**Out of Scope:** guaranteeing automated sync (POST-MVP hardening if the automated path isn't stable yet at implementation time).
**Dependencies:** INTEG-001, INTEG-002
**Areas:** apps/api/src/modules/external-profiles/adapters/leetcode
**Backend:** adapter (manual baseline + best-effort auto). **Frontend:** connect/manual-entry UI. **Database:** writes `ExternalPlatformProfile`. **AI:** N/A **External APIs:** LeetCode (unofficial/community endpoints, if used — evaluated for stability at implementation time).
**Security:** rate-limit/backoff respected if auto-sync is implemented.
**Tests:** manual entry always works regardless of auto-sync availability.
**Acceptance Criteria:** LeetCode presence is capturable in MVP at minimum via manual entry.
**Complexity:** M **MVP Tag:** MVP (manual) / POST-MVP (automated sync) **Status:** NOT_STARTED

### INTEG-007 — CodeChef Adapter
**Objective:** Same pattern as INTEG-006, for CodeChef.
**Scope:** manual-entry baseline; best-effort automated sync.
**Out of Scope:** guaranteed automated sync (POST-MVP).
**Dependencies:** INTEG-001, INTEG-002
**Areas:** apps/api/src/modules/external-profiles/adapters/codechef
**Backend:** adapter. **Frontend:** connect/manual-entry UI. **Database:** writes `ExternalPlatformProfile`. **AI:** N/A **External APIs:** CodeChef.
**Security:** rate-limit/backoff respected if implemented.
**Tests:** manual entry path.
**Acceptance Criteria:** same as INTEG-006, for CodeChef.
**Complexity:** M **MVP Tag:** MVP (manual) / POST-MVP (automated sync) **Status:** NOT_STARTED

### INTEG-008 — HackerRank Adapter
**Objective:** Same pattern as INTEG-006/007, for HackerRank.
**Scope:** manual-entry baseline; best-effort automated sync.
**Out of Scope:** guaranteed automated sync (POST-MVP).
**Dependencies:** INTEG-001, INTEG-002
**Areas:** apps/api/src/modules/external-profiles/adapters/hackerrank
**Backend:** adapter. **Frontend:** connect/manual-entry UI. **Database:** writes `ExternalPlatformProfile`. **AI:** N/A **External APIs:** HackerRank.
**Security:** rate-limit/backoff respected if implemented.
**Tests:** manual entry path.
**Acceptance Criteria:** same as INTEG-006/007, for HackerRank.
**Complexity:** M **MVP Tag:** MVP (manual) / POST-MVP (automated sync) **Status:** NOT_STARTED

### INTEG-009 — Normalization Layer
**Objective:** The shared mapping logic/utilities that keep every adapter's `normalize()` producing the same `NormalizedExternalProfile` shape.
**Scope:** common normalization helpers (e.g., common statistic bucket names) reused by INTEG-004–008 rather than duplicated per adapter.
**Out of Scope:** adapter-specific parsing (stays in each adapter).
**Dependencies:** INTEG-001
**Areas:** apps/api/src/modules/external-profiles/adapters (shared helper)
**Backend:** shared normalization utilities. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** two different adapters' raw fixtures normalize to the same shape.
**Acceptance Criteria:** consuming modules (Talent Profile, Skill Gap) never need to know which platform a `NormalizedExternalProfile` came from to use it.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-010 — Sync Scheduler & Sync History
**Objective:** The background process that iterates `supportsAutoSync` platforms and drives fetch→normalize→upsert, per `ARCHITECTURE.md` §9.
**Scope:** scheduler (cron-style for MVP); `sync history` log per `ExternalPlatformProfile` (attempt, outcome, timestamp).
**Out of Scope:** queue-based worker extraction (§6.2 future extraction candidate).
**Dependencies:** INTEG-004 (at least one auto-sync-capable adapter), INTEG-002
**Areas:** apps/api/src/modules/external-profiles/sync
**Backend:** scheduler + sync history persistence. **Frontend:** "last synced at" display (INTEG-014). **Database:** sync-history rows or reuse `lastSyncedAt` + append log. **AI:** N/A **External APIs:** via adapters only.
**Security:** N/A
**Tests:** scheduled run updates `lastSyncedAt`; a failed run doesn't corrupt existing cached data.
**Acceptance Criteria:** connected GitHub profiles refresh automatically without a student manually re-triggering sync every time.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-011 — Rate-Limit & Backoff Handling
**Objective:** One shared rate-limit/backoff utility used by every adapter's `fetchProfile`, per `ARCHITECTURE.md` §9 ("centralized in a shared utility... not reimplemented per adapter").
**Scope:** exponential backoff + per-platform rate budget tracking.
**Out of Scope:** N/A
**Dependencies:** INTEG-001
**Areas:** apps/api/src/modules/external-profiles/sync (shared utility)
**Backend:** shared backoff utility. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** prevents the platform from being locked out of a provider's API by respecting published limits — a compliance requirement, not just a performance one (per spec §10 "third-party API compliance").
**Tests:** simulated rate-limit response triggers correct backoff, not a hard failure.
**Acceptance Criteria:** no adapter reimplements its own ad hoc retry logic.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-012 — Sync Error Handling & Staleness Indicators
**Objective:** Graceful failure states for every external-integration edge case in spec §13 (invalid URL, deleted profile, private account, outage, partial sync).
**Scope:** typed sync-failure states surfaced to the UI; staleness indicator when `lastSyncedAt` exceeds a threshold.
**Out of Scope:** N/A
**Dependencies:** INTEG-010, INTEG-011
**Areas:** apps/api/src/modules/external-profiles/sync
**Backend:** failure-state handling. **Frontend:** staleness/error badges (INTEG-014). **Database:** failure state persisted, not just logged. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** each spec §13 external-integration edge case has a corresponding test (invalid username, deleted profile, private account, rate limit, outage, partial success).
**Acceptance Criteria:** no sync failure ever silently empties previously-cached data.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-013 — Disconnect/Revoke Integration Flow
**Objective:** Student-initiated disconnect, per `PROJECT_SPECIFICATION.md` §10 (consent & revocation).
**Scope:** disconnect endpoint; stops future sync immediately; cached-data handling per retention policy (flagged, not necessarily hard-deleted, pending the retention-period open question §17-4).
**Out of Scope:** the final retention-period decision itself (open question).
**Dependencies:** INTEG-002, INTEG-010
**Areas:** apps/api/src/modules/external-profiles
**Backend:** disconnect endpoint. **Frontend:** disconnect action (INTEG-014). **Database:** marks connection revoked/inactive. **AI:** N/A **External APIs:** N/A
**Security:** revoked connections are excluded from the sync scheduler immediately, not eventually.
**Tests:** disconnect stops the next scheduled sync from running for that profile.
**Acceptance Criteria:** a student has real, working control over each integration independently.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-014 — External Integration Frontend
**Objective:** Connect/manage UI for all five platforms.
**Scope:** `features/student-profile/external-profiles` — connect forms (auto and manual), status/staleness badges, disconnect action.
**Out of Scope:** N/A
**Dependencies:** INTEG-004 through INTEG-013
**Areas:** apps/web/features/student-profile/external-profiles
**Backend:** consumes INTEG-002/004-013 APIs. **Frontend:** connect/manage UI. **Database:** N/A **AI:** N/A **External APIs:** N/A (via backend only, per the frontend dependency rule in `ARCHITECTURE.md` §18).
**Security:** N/A
**Tests:** connect/disconnect flow per platform.
**Acceptance Criteria:** a student can manage all five platform connections from one consistent UI pattern, regardless of which are auto-sync vs. manual.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTEG-015 — External Integration Contract Tests
**Objective:** Verify every adapter still normalizes correctly, without hitting live third-party APIs in CI.
**Scope:** fixture/mock-based contract tests per adapter, per `ARCHITECTURE.md` §14.
**Out of Scope:** live-API smoke tests (run manually/rarely, not in CI).
**Dependencies:** INTEG-004 through INTEG-009
**Areas:** tests/integration-contracts
**Backend:** contract test harness. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** mocked, never live in CI.
**Security:** ensures no test accidentally makes a live call that could trip a real rate limit.
**Tests:** (this module is the tests)
**Acceptance Criteria:** every adapter has at least one passing normalization contract test.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

**FUTURE (not built now, no modules created — tracked here for continuity only):** Codeforces, Kaggle, HackerEarth, Dev.to adapters. Per `ARCHITECTURE.md` §9, each is a single new adapter file once INTEG-001–003/009/011 exist — no core rework required when the user asks for one.

---

# PHASE 6 — EVIDENCE & VERIFICATION (Wave 4 for EVID-001/002, Wave 5 for the rest)

Implements `ARCHITECTURE.md` §10's centralized claim → evidence → verification model. **EVID-001 and EVID-002 are built during Wave 4** (referenced throughout Phase 4 above) because Skills/Certifications/Hackathons/Open-Source/Experience all need to attach evidence from their first cut. The rest of this phase — the actual T&P review workflow — is built once there is real submitted content to review.

### EVID-001 — Evidence Data Model *(built in Wave 4)*
**Objective:** The generic `Evidence` table: `claimType`, `claimId`, `sourceType`, `sourceRef`, `verificationStatus`, `verifiedBy`, `verifiedAt`, `reason`.
**Scope:** schema covering all claim types (`SKILL`, `PROJECT`, `CERTIFICATION`, `HACKATHON`, `OPEN_SOURCE`, `EXPERIENCE`, `EXTERNAL_PROFILE`).
**Out of Scope:** the review UI (EVID-005); trusted-source auto-verification rules (EVID-004).
**Dependencies:** DB-002, AUTH-001
**Areas:** apps/api/src/modules/evidence
**Backend:** schema + repository. **Frontend:** N/A yet. **Database:** `evidence` table, polymorphic (claimType, claimId) index — the accepted trade-off from `ARCHITECTURE.md` §13/§22, to be revisited in `docs/DATABASE.md`. **AI:** N/A **External APIs:** N/A
**Security:** default `verificationStatus = UNVERIFIED` — never `VERIFIED` on insert, structurally.
**Tests:** insert defaults correctly; no code path can insert as `VERIFIED`.
**Acceptance Criteria:** every claim-bearing Phase 4 module can create an Evidence row referencing it.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-002 — Evidence Attach/Query Service *(built in Wave 4)*
**Objective:** The public interface (`attachEvidence`, `getVerificationStatus`) every other module calls — the single choke point per `ARCHITECTURE.md` §10.
**Scope:** service functions; no module bypasses this to read/write verification state directly.
**Out of Scope:** the T&P review action itself (EVID-006, though the underlying `setVerification` function is defined here and exposed only to the admin route added in EVID-005/006).
**Dependencies:** EVID-001
**Areas:** apps/api/src/modules/evidence
**Backend:** `index.ts` public service surface. **Frontend:** N/A yet. **Database:** reads/writes `evidence`. **AI:** N/A **External APIs:** N/A
**Security:** `setVerification` is not exported for general use — only reachable through the T&P-Admin-gated route built in EVID-006.
**Tests:** `getVerificationStatus` for an unattached claim returns a defined "no evidence" state, not an error.
**Acceptance Criteria:** every consumer of verification status (Eligibility, Resume Builder, Skill Gap, Readiness) calls this and only this, per the boundary rule.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-003 — Evidence Document Storage Integration
**Objective:** Route certificate/document evidence through `FOUND-013`'s storage abstraction consistently.
**Scope:** document-type `sourceRef` resolution to a signed URL via storage.
**Out of Scope:** virus scanning (SEC-004).
**Dependencies:** EVID-001, FOUND-013
**Areas:** apps/api/src/modules/evidence
**Backend:** storage-backed document evidence resolution. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** signed/expiring URLs only, never a public path.
**Tests:** a document-backed evidence row resolves to a working, time-limited URL.
**Acceptance Criteria:** a T&P Admin reviewing a certificate can open the actual file securely.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-004 — Trusted-Source Rules
**Objective:** The narrow, explicit mechanism for auto-verification, per the spec §7 rule ("a specific rule, not a default").
**Scope:** a small, explicitly-configured rule table/list (e.g., "certifications issued through the college's own LMS are auto-verified") — empty by default.
**Out of Scope:** any broad automatic verification of AI-extracted or API-imported data — explicitly forbidden.
**Dependencies:** EVID-002
**Areas:** apps/api/src/modules/evidence
**Backend:** trusted-source rule evaluation, applied only where explicitly configured. **Frontend:** N/A **Database:** trusted-source rule config. **AI:** N/A **External APIs:** N/A
**Security:** this is the *only* legitimate path to automatic `VERIFIED` status — everything else requires a human.
**Tests:** with zero configured rules, nothing is ever auto-verified.
**Acceptance Criteria:** the mechanism exists and is safe-by-default (no rules configured = no auto-verification happens).
**Complexity:** S **MVP Tag:** OPTIONAL **Status:** NOT_STARTED — mechanism is MVP-worthy to build, but no actual trusted source is required to exist for MVP to function (per open question §17-13 on verification staffing).

### EVID-005 — T&P Admin Verification Queue & Review UI
**Objective:** The `/admin/evidence` review surface, per `PROJECT_SPECIFICATION.md` §9.
**Scope:** list of `PENDING_VERIFICATION`/`UNVERIFIED` items needing review; document preview (via EVID-003); approve/reject actions.
**Out of Scope:** bulk actions (POST-MVP nicety).
**Dependencies:** EVID-002, EVID-003, AUTH-009
**Areas:** apps/api/src/modules/evidence, apps/web/features/admin/verification
**Backend:** admin-scoped list/detail routes. **Frontend:** review queue UI. **Database:** reads `evidence` joined with claim tables (via each owning module's service, not a raw cross-module join). **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-role-gated exclusively.
**Tests:** a student cannot reach this route.
**Acceptance Criteria:** a T&P Admin can see everything awaiting review in one place, across every claim type.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-006 — Verification Decision & Student Notification
**Objective:** The actual verify/reject action, with a mandatory reason on rejection, and a resulting student-facing notification.
**Scope:** `setVerification(evidenceId, status, reason)` route; triggers a Notifications event.
**Out of Scope:** N/A
**Dependencies:** EVID-005, NOTIFY-004 (event trigger — may stub as a direct call until NOTIFY-004 exists)
**Areas:** apps/api/src/modules/evidence
**Backend:** decision route/service. **Frontend:** decision action in the review UI. **Database:** updates `evidence.verificationStatus/verifiedBy/verifiedAt/reason`. **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated; reason required on rejection (mirrors the `EligibilityOverride` reason pattern per spec §5.6/§13).
**Tests:** rejection without a reason is rejected by the API itself; student sees the outcome and reason.
**Acceptance Criteria:** a verification decision is never opaque to the student it affects.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-007 — Evidence Audit Trail
**Objective:** Every verification decision writes to `AuditLog` (AUTH-012).
**Scope:** wire EVID-006's decision path to `audit.service`.
**Out of Scope:** N/A
**Dependencies:** EVID-006, AUTH-012
**Areas:** apps/api/src/modules/evidence
**Backend:** audit-log write on decision. **Frontend:** N/A (viewer is ADMINUI-007). **Database:** N/A (writes to existing `audit_logs`). **AI:** N/A **External APIs:** N/A
**Security:** this *is* the compliance record for verification decisions.
**Tests:** every decision produces exactly one audit entry.
**Acceptance Criteria:** the full verification history is reconstructable from the audit log alone.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### EVID-008 — Evidence & Verification Test Suite
**Objective:** Coverage across EVID-001–007 before Eligibility (Phase 10) starts relying on verification status for hard decisions.
**Scope:** unit + integration tests.
**Out of Scope:** N/A
**Dependencies:** EVID-001 through EVID-007
**Areas:** apps/api/src/modules/evidence/__tests__
**Backend:** service/repository tests. **Frontend:** review-UI flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin-only-route boundary test.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Phase 10 (Eligibility) begins.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 7 — COMPANY MANAGEMENT (Wave 5)

### COMPANY-001 — Company Data Model & CRUD
**Objective:** The `Company` entity T&P Admins create/manage, per `PROJECT_SPECIFICATION.md` §8.
**Scope:** `Company` schema (name, description, industry sector, HR contact) + CRUD API.
**Out of Scope:** company documents/verification (not in spec; not built).
**Dependencies:** AUTH-009, DB-002
**Areas:** apps/api/src/modules/companies
**Backend:** schema/API. **Frontend:** N/A yet (COMPANY-004). **Database:** `companies` table, unique index on name. **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated writes; public (authenticated) reads.
**Tests:** unique-name constraint.
**Acceptance Criteria:** a T&P Admin can create a company that Jobs (Phase 8) can then reference.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### COMPANY-002 — Company Status & Soft-Delete Handling
**Objective:** Soft-delete only, since historical Jobs/Applications/Analytics must retain the reference, per spec §13 ("company deleted while historical jobs reference it").
**Scope:** `status` field (active/archived); delete action maps to archive, not row removal.
**Out of Scope:** N/A
**Dependencies:** COMPANY-001
**Areas:** apps/api/src/modules/companies
**Backend:** soft-delete logic. **Frontend:** archive action (COMPANY-004). **Database:** status column, no hard delete path exposed. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** archiving a company doesn't break existing Job references.
**Acceptance Criteria:** historical data integrity survives a company being "removed."
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### COMPANY-003 — Company Listing, Search & Details API
**Objective:** Browse/search companies.
**Scope:** list/search/detail endpoints.
**Out of Scope:** N/A
**Dependencies:** COMPANY-001
**Areas:** apps/api/src/modules/companies
**Backend:** search/list/detail routes. **Frontend:** consumed by COMPANY-004 and JOBS-006 (job creation needs a company picker). **Database:** query against `companies`. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** search returns expected matches.
**Acceptance Criteria:** a T&P Admin creating a job can find/select an existing company quickly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### COMPANY-004 — Company Management Frontend
**Objective:** T&P Admin UI for companies.
**Scope:** `features/admin/companies` — list, create, edit, archive.
**Out of Scope:** N/A
**Dependencies:** COMPANY-001, COMPANY-002, COMPANY-003
**Areas:** apps/web/features/admin/companies
**Backend:** consumes COMPANY-001-003 APIs. **Frontend:** admin company UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** route guarded to T&P Admin (AUTH-011's admin route group).
**Tests:** create/edit/archive flow.
**Acceptance Criteria:** a T&P Admin manages the company registry entirely from the web app.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### COMPANY-005 — Company Module Test Suite
**Objective:** Coverage before Jobs (Phase 8) depends on this module.
**Scope:** unit + integration tests.
**Dependencies:** COMPANY-001 through COMPANY-004
**Areas:** apps/api/src/modules/companies/__tests__
**Backend:** service/repository tests. **Frontend:** flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin-only-write boundary test.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Phase 8 begins.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 8 — JOB MANAGEMENT (Wave 5)

### JOBS-001 — Job Data Model
**Objective:** The core `Job` entity: role, JD text, deadline, application link, selection process, status lifecycle (Draft → Verified → Published → Closed/Expired), per spec §8.
**Scope:** `Job` schema + base CRUD.
**Out of Scope:** eligibility criteria fields (JOBS-002); versioning (JOBS-003).
**Dependencies:** COMPANY-001, AUTH-009, DB-002
**Areas:** apps/api/src/modules/jobs
**Backend:** schema/API. **Frontend:** N/A yet (JOBS-006). **Database:** `jobs` table, index on status/deadline. **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated writes.
**Tests:** required-field validation.
**Acceptance Criteria:** a T&P Admin can create a job record referencing a company.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-002 — Job Eligibility Criteria Fields
**Objective:** The structured, **manually-enterable** eligibility fields (branch, CGPA, backlog, graduation year, required skills, certifications) that make Eligibility (Phase 10) functional **without depending on the AI JD Analyzer**, per the Phase 9 instruction ("do not make eligibility depend directly on unvalidated raw LLM output").
**Scope:** structured criteria fields on `Job`/`JobVersion`; admin form fields.
**Out of Scope:** AI-assisted auto-fill of these fields (JDAI-004 adds this as an enhancement on top).
**Dependencies:** JOBS-001
**Areas:** apps/api/src/modules/jobs
**Backend:** schema extension + validation. **Frontend:** eligibility-criteria form fields (JOBS-006). **Database:** columns/JSON on `jobs`/`job_versions`. **AI:** N/A (deliberately). **External APIs:** N/A
**Security:** N/A
**Tests:** contradictory-criteria detection is out of scope here (that's JDAI's concern for AI-extracted text; manually-entered structured fields are validated for basic sanity only, e.g. CGPA range).
**Acceptance Criteria:** a job's hard eligibility criteria can be fully specified by a human, and Eligibility can run against it with zero AI involvement.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-003 — Job Versioning
**Objective:** `JobVersion` immutable snapshots on every edit, per spec §8/§13.
**Scope:** version creation on update; version history retrieval.
**Out of Scope:** N/A
**Dependencies:** JOBS-001, JOBS-002
**Areas:** apps/api/src/modules/jobs
**Backend:** versioning logic in the service layer. **Frontend:** version history view (JOBS-006, admin only). **Database:** `job_versions` table. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** editing a published job creates a new version without mutating the prior one.
**Acceptance Criteria:** Eligibility results can later reference the exact JobVersion they were computed against (needed by ELIG-008's recompute trigger).
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-004 — Job Draft/Verify/Publish/Unpublish/Expire Workflow
**Objective:** The full status lifecycle, per spec §6.3 (T&P Admin workflow).
**Scope:** status-transition endpoints with valid-transition enforcement.
**Out of Scope:** N/A
**Dependencies:** JOBS-003
**Areas:** apps/api/src/modules/jobs
**Backend:** transition logic. **Frontend:** publish/unpublish/expire actions (JOBS-006). **Database:** status column + transition audit (via AUTH-012). **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated; every transition audit-logged.
**Tests:** invalid transition (e.g., publish from Closed) rejected.
**Acceptance Criteria:** only `Published` jobs are visible in the student feed (Phase 11).
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-005 — Job Search & Filtering API
**Objective:** Query jobs by branch/status/deadline/company/etc.
**Scope:** search/filter endpoint, reused by both admin (JOBS-006) and student discovery (DISC-002).
**Out of Scope:** N/A
**Dependencies:** JOBS-001
**Areas:** apps/api/src/modules/jobs
**Backend:** query endpoint. **Frontend:** consumed by JOBS-006/DISC-002. **Database:** indexed query against `jobs`. **AI:** N/A **External APIs:** N/A
**Security:** student-facing variant only returns `Published` jobs; admin variant returns all statuses.
**Tests:** filter combinations return correct result sets.
**Acceptance Criteria:** one search implementation serves both portals correctly-scoped.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-006 — Job Management Frontend (T&P Admin)
**Objective:** Create/edit/publish UI.
**Scope:** `features/admin/jobs` — creation form (including JOBS-002's criteria fields), edit, version history, publish/unpublish/expire actions.
**Out of Scope:** JD-analyzer review UI (JDAI-004, added on top later).
**Dependencies:** JOBS-001 through JOBS-005, COMPANY-004
**Areas:** apps/web/features/admin/jobs
**Backend:** consumes JOBS-001-005 APIs. **Frontend:** admin job UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin route group.
**Tests:** full create→edit→publish flow.
**Acceptance Criteria:** a T&P Admin can fully manage a job's lifecycle, including all eligibility criteria, without needing the AI analyzer.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-007 — Job Listing/Details Frontend Component
**Objective:** The shared job-details view reused by both admin and student discovery.
**Scope:** `features/jobs` shared component (not admin- or student-specific logic — just display).
**Out of Scope:** eligibility badge (DISC-004 adds that on the student side).
**Dependencies:** JOBS-005
**Areas:** apps/web/features/jobs
**Backend:** consumes JOBS-005. **Frontend:** shared detail/list component. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** renders correctly for both a full (admin) and public (student) field set.
**Acceptance Criteria:** job details aren't implemented twice for the two portals.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-008 — Duplicate Job Detection
**Objective:** Warn on likely-duplicate postings, per spec §13.
**Scope:** name+role+deadline heuristic check on job creation.
**Out of Scope:** hard blocking (a warning, not a rejection — T&P Admin may confirm intentional re-posting).
**Dependencies:** JOBS-001
**Areas:** apps/api/src/modules/jobs
**Backend:** heuristic check. **Frontend:** warning UI (JOBS-006). **Database:** query against existing jobs. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** near-duplicate triggers warning; clearly distinct job doesn't.
**Acceptance Criteria:** accidental duplicate postings are caught before publish.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### JOBS-009 — Job Management Test Suite
**Objective:** Coverage before Eligibility/Discovery/Applications (Phases 10-12) depend on this module.
**Scope:** unit + integration tests across JOBS-001-008.
**Dependencies:** JOBS-001 through JOBS-008
**Areas:** apps/api/src/modules/jobs/__tests__
**Backend:** service/repository tests. **Frontend:** flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin-only-write boundary test; student-read-only-published test.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Phase 10 begins.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 9 — JOB DESCRIPTION ANALYZER (Wave 6 — parallel/optional enhancement, NOT on the critical path)

**This phase is not required for Eligibility to function** — `JOBS-002` already lets a T&P Admin enter structured criteria by hand. JD Analyzer is an AI *enhancement* that auto-fills those same fields from unstructured JD text, always subject to human review before publish. This directly satisfies the phase's own instruction: "do not make eligibility depend directly on unvalidated raw LLM output."

### JDAI-001 — JD Analyzer AI Service
**Objective:** The `apps/ai` capability that extracts structured requirements from JD text, per spec §5.5/§7.
**Scope:** `api/job_analysis.py` router, `services/job_analysis_service.py`, `prompts/job_analysis/v1.py`, `schemas/` output contract (skills[], certifications[], education, responsibilities[], assessmentType[], keywords[]).
**Out of Scope:** persistence in `apps/api` (JDAI-002).
**Dependencies:** FOUND-004, apps/ai provider setup (bundled into this module's first cut: `providers/base.py` + one concrete provider)
**Areas:** apps/ai/app/{api,services,prompts,schemas}/job_analysis
**Backend:** N/A (this is the AI service). **Frontend:** N/A **Database:** N/A **AI:** extraction with structured-output enforcement. **External APIs:** LLM provider.
**Security:** schema-validated output only; malformed output is a logged failure, not a silent pass-through.
**Tests:** fixture JD texts produce schema-valid output; malformed-model-output case is handled.
**Acceptance Criteria:** given JD text, the service returns a schema-conformant structured requirement object or a clear failure.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### JDAI-002 — JD Analyzer API Integration
**Objective:** Wire `apps/api`'s `jobs` module to call JDAI-001 via `shared/ai-client` and persist the result as `JobRequirement`.
**Scope:** `shared/ai-client` first real usage; `JobRequirement` schema; call-and-persist flow triggered on job create/JD update.
**Out of Scope:** N/A
**Dependencies:** JDAI-001, JOBS-001
**Areas:** apps/api/src/modules/jobs, apps/api/src/shared/ai-client
**Backend:** ai-client HTTP wrapper (first implementation) + `JobRequirement` persistence. **Frontend:** N/A yet (JDAI-004). **Database:** `job_requirements` table. **AI:** consumed via ai-client only — no direct LLM SDK call from `apps/api`. **External APIs:** N/A (internal call to apps/ai).
**Security:** internal-only service-token-authenticated call.
**Tests:** successful call persists `JobRequirement`; failed call doesn't leave a partial/corrupt record.
**Acceptance Criteria:** this is the first working demonstration of the `apps/api → ai-client → apps/ai` path from `ARCHITECTURE.md` §18 — every later AI capability reuses this client.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JDAI-003 — Structured Output Validation & Failure Handling
**Objective:** Guarantee a malformed AI response never reaches `JobRequirement` as if valid.
**Scope:** schema validation on the `apps/api` side (defense in depth beyond JDAI-001's own validation); retry-once-then-surface-failure policy, per spec §13.
**Out of Scope:** N/A
**Dependencies:** JDAI-002
**Areas:** apps/api/src/shared/ai-client
**Backend:** validation + retry policy. **Frontend:** failure state surfaced (JDAI-004). **Database:** failure logged via `AIInteractionLog` (JDAI-005). **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** simulated malformed response is caught, retried once, then surfaced — never silently accepted.
**Acceptance Criteria:** matches spec §13's "malformed AI response" edge case exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### JDAI-004 — T&P Admin Review UI for Extracted Requirements
**Objective:** Human-in-the-loop confirmation before a job publishes with AI-suggested criteria, per spec §8.3/§6.3.
**Scope:** review panel showing extracted `JobRequirement` alongside the manually-entered `JOBS-002` fields; admin can accept/edit/discard each suggestion.
**Out of Scope:** N/A
**Dependencies:** JDAI-002, JOBS-006
**Areas:** apps/web/features/admin/jobs
**Backend:** consumes `job_requirements` read API. **Frontend:** review/confirm UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin-only.
**Tests:** accepted suggestions populate `JOBS-002` fields; discarded ones don't.
**Acceptance Criteria:** AI suggestions never reach eligibility-affecting fields without an explicit admin action.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### JDAI-005 — Analysis History & Prompt/Version Tracking
**Objective:** `AIInteractionLog` entries for every JD analysis call, per spec §11.
**Scope:** wire JDAI-002's ai-client calls to write to `audit` module's `AIInteractionLog` with prompt version + model identifier.
**Out of Scope:** N/A
**Dependencies:** JDAI-002, AUTH-012
**Areas:** apps/api/src/shared/ai-client, apps/api/src/modules/audit
**Backend:** logging wired into the ai-client wrapper (so every future AI call gets this for free). **Frontend:** N/A (viewer is ADMINUI-007/OBS-003). **Database:** `ai_interaction_logs` table (owned by `audit` module). **AI:** N/A **External APIs:** N/A
**Security:** this is the AI governance audit trail required by spec §11.
**Tests:** one call produces exactly one log entry with correct metadata.
**Acceptance Criteria:** this logging is implemented once, in the shared client, so every subsequent AI module (Resume, Skill Gap, Interview, Chatbot) gets it automatically.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### JDAI-006 — JD Analyzer Evaluation Tests
**Objective:** Spot-check extraction quality against a small curated set of real-world-shaped JD texts.
**Scope:** fixture-based evaluation, not a formal accuracy metric (spec §12 doesn't define a target for this specific capability — Eligibility's own accuracy metric is what's formally tracked).
**Dependencies:** JDAI-001 through JDAI-005
**Areas:** apps/ai/tests, apps/ai/app/evaluation
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** evaluation fixtures. **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests)
**Acceptance Criteria:** extraction is good enough that a T&P Admin's review (JDAI-004) is normally light editing, not a full rewrite.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 10 — ELIGIBILITY ENGINE (Wave 5 — core critical path)

The module implementing `PROJECT_SPECIFICATION.md`'s binding rule: hard criteria are **never** decided by an LLM. This is the phase where that rule gets enforced in code, not just documented.

### ELIG-001 — Eligibility Rule Model
**Objective:** Data structures for hard-criteria rules (branch, CGPA, backlog, graduation year).
**Scope:** rule definition types; mapping from `JOBS-002` criteria fields to evaluable rules.
**Out of Scope:** the evaluation engine itself (ELIG-002).
**Dependencies:** JOBS-002, PROFILE-001
**Areas:** apps/api/src/modules/eligibility
**Backend:** rule model. **Frontend:** N/A **Database:** N/A **AI:** N/A (deliberately). **External APIs:** N/A
**Security:** N/A
**Tests:** rule model correctly represents every hard-criteria type from spec Appendix A.3.
**Acceptance Criteria:** every hard criterion in the spec's example eligibility report is representable.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-002 — Deterministic Rule Evaluation Engine
**Objective:** The rule engine itself — the sole source of truth for hard-criteria eligibility, per spec §7's binding rule.
**Scope:** branch/CGPA/backlog/graduation-year evaluation against a `Student`'s core profile fields (PROFILE-001).
**Out of Scope:** certification/skill rules (ELIG-003); soft-criteria AI interpretation (ELIG-004) — this module never calls an LLM.
**Dependencies:** ELIG-001
**Areas:** apps/api/src/modules/eligibility
**Backend:** evaluation engine, zero AI dependency. **Frontend:** N/A **Database:** N/A **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** the exact scenario from spec Appendix A.3 (CSBS branch, CGPA 8.55, 0 backlogs, graduation 2028) evaluates to the documented outcome.
**Acceptance Criteria:** this engine's output for hard criteria is 100% reproducible given the same inputs — no AI variance possible.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-003 — Certification/Skill Requirement Evaluation
**Objective:** Evaluate a job's certification/skill requirements against the student's **verified** evidence, per spec §5.6's binding rule ("only VERIFIED certifications may satisfy a mandatory... criterion").
**Scope:** calls `evidence.service.getVerificationStatus` (EVID-002) for each relevant claim; `VERIFIED` → satisfied, `UNVERIFIED`/`PENDING` → partially-satisfied-at-best, never silently counted as satisfied.
**Out of Scope:** free-text soft-skill interpretation (ELIG-004).
**Dependencies:** ELIG-002, EVID-002, TALENT-014
**Areas:** apps/api/src/modules/eligibility
**Backend:** evaluation logic calling evidence module's public interface only. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** an unverified certification never satisfies a mandatory certification requirement.
**Acceptance Criteria:** this is the concrete enforcement point for the spec's evidence-governance rule.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-004 — Soft-Criteria Interpretation (AI-Assisted)
**Objective:** The one place AI touches eligibility — interpreting free-text skill/experience matches under a similarity threshold, per spec §7.
**Scope:** `apps/ai` capability (`services/eligibility_service.py`) called via `ai-client`; output is a schema-validated match/confidence score, never a raw "eligible" verdict.
**Out of Scope:** any hard-criteria decision (never touches ELIG-002's territory).
**Dependencies:** ELIG-002, apps/ai provider setup (already exists from JDAI-001)
**Areas:** apps/ai/app/services/eligibility_service.py, apps/api/src/modules/eligibility
**Backend:** calls ai-client for soft-match only. **Frontend:** N/A **Database:** N/A **AI:** interpretation + confidence score, schema-validated. **External APIs:** LLM provider (via apps/ai).
**Security:** this module's output can never override ELIG-002's hard-criteria result — architecturally enforced by keeping them separate function calls composed by ELIG-005, not merged into one call.
**Tests:** a deliberately ambiguous skill phrase produces a confidence score, not a binary yes/no.
**Acceptance Criteria:** removing this module entirely would degrade soft-match quality but never change a single hard-criteria outcome.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-005 — Eligibility Result & Explanation Generation
**Objective:** Compose ELIG-002/003/004 into one `EligibilityResult` with a natural-language, per-criterion explanation.
**Scope:** result assembly; explanation phrasing (LLM-assisted phrasing of a rule-derived outcome only — never LLM-decided, per spec §7).
**Out of Scope:** override handling (ELIG-007).
**Dependencies:** ELIG-002, ELIG-003, ELIG-004
**Areas:** apps/api/src/modules/eligibility
**Backend:** result composition service. **Frontend:** N/A yet (ELIG-011). **Database:** `eligibility_results` table. **AI:** explanation phrasing only. **External APIs:** N/A
**Security:** N/A
**Tests:** the spec Appendix A.3 example produces matching per-criterion statuses and a coherent explanation.
**Acceptance Criteria:** every criterion in the result cites which rule produced it.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-006 — Partial-Match / Missing-Requirement Reporting
**Objective:** Structured "why not fully eligible" detail, per spec Appendix A.3 ("DSA: Intermediate — Partially Satisfied / Improvement Recommended").
**Scope:** partial-match classification and improvement-suggestion text per unmet/partial criterion.
**Dependencies:** ELIG-005
**Areas:** apps/api/src/modules/eligibility
**Backend:** classification logic. **Frontend:** displayed in ELIG-011. **Database:** part of `eligibility_results`. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** partial-match case produces an actionable suggestion, not just a status label.
**Acceptance Criteria:** matches the exact shape of the spec's example eligibility report.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-007 — T&P Override Workflow
**Objective:** Human override of an AI/rule-derived eligibility result, per spec §5.6/§8.3.
**Scope:** override endpoint (mandatory reason); the original `EligibilityResult` is never mutated — an `EligibilityOverride` is appended, per spec §13 ("append an override, don't mutate history").
**Dependencies:** ELIG-005, AUTH-012
**Areas:** apps/api/src/modules/eligibility
**Backend:** override route/service. **Frontend:** override action (ELIG-011, admin view). **Database:** `eligibility_overrides` table. **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated; audit-logged via AUTH-012.
**Tests:** override without a reason rejected; original result remains queryable alongside the override.
**Acceptance Criteria:** matches spec §13's override edge case exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-008 — Eligibility Recompute Triggers
**Objective:** Flag results as outdated (never silently stale or silently mutated) when a Job or Student profile changes, per spec §13.
**Scope:** domain-event listeners on `JobVersion created` and relevant profile-change events; marks affected `EligibilityResult` rows `outdated=true` rather than recomputing automatically (recompute is an explicit action, to avoid surprising a student with a changed status they didn't request — flagged as a design choice).
**Dependencies:** ELIG-005, JOBS-003, shared/events (FOUND infra)
**Areas:** apps/api/src/modules/eligibility
**Backend:** event listener + flagging logic. **Frontend:** "outdated, recompute" indicator (ELIG-011). **Database:** `outdated` flag column. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** editing a published job's criteria flags existing results without changing their stored outcome.
**Acceptance Criteria:** matches spec §13's "job eligibility criteria changed" edge case exactly.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-009 — Eligibility History
**Objective:** Retain every computed result (not just the latest) per (student, job).
**Scope:** history query endpoint.
**Dependencies:** ELIG-005
**Areas:** apps/api/src/modules/eligibility
**Backend:** history query. **Frontend:** history view (ELIG-011, optional detail). **Database:** N/A (uses existing append-friendly schema). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped for students; T&P Admin can view any.
**Tests:** recompute after a job edit produces a new history entry, not an overwrite.
**Acceptance Criteria:** a full eligibility timeline is reconstructable per job.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-010 — Eligibility API
**Objective:** The `/eligibility` endpoints from spec §9, consolidating ELIG-001–009.
**Scope:** compute/retrieve/override endpoints.
**Dependencies:** ELIG-001 through ELIG-009
**Areas:** apps/api/src/modules/eligibility
**Backend:** route layer over the above services. **Frontend:** consumed by ELIG-011/DISC-004. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoped reads for students; admin-scoped override.
**Tests:** full route-level integration test.
**Acceptance Criteria:** matches `PROJECT_SPECIFICATION.md` §9's `/eligibility` domain exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-011 — Eligibility Frontend
**Objective:** Student-facing eligibility report UI; admin override UI.
**Scope:** `features/eligibility` — per-criterion status display, explanation, partial-match suggestions (student side); override action (admin side, in `features/admin`).
**Dependencies:** ELIG-010
**Areas:** apps/web/features/eligibility, apps/web/features/admin
**Backend:** consumes ELIG-010. **Frontend:** report view + override UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A (enforced server-side)
**Tests:** report renders matching the spec Appendix A.3 example shape.
**Acceptance Criteria:** a student can see exactly why they are/aren't eligible, in plain language, per criterion.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### ELIG-012 — Eligibility Evaluation Dataset & Accuracy Testing
**Objective:** Build the labeled test set and run the spec §12 target metrics: Accuracy/Precision/Recall/F1 ≥ 90%.
**Scope:** curated (student profile, job criteria, expected result) triples; CI-integrated scoring.
**Dependencies:** ELIG-002 through ELIG-006
**Areas:** apps/api/test, apps/api/src/modules/eligibility/__tests__
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** N/A (this validates the deterministic engine primarily; a smaller soft-match-only subset also exercises ELIG-004). **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests) — this is the formal metric implementation from `PROJECT_SPECIFICATION.md` §12's "Eligibility Accuracy/Precision/Recall/F1-Score" rows.
**Acceptance Criteria:** ≥90% on all four metrics against the labeled set, per spec §12's explicit target.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 11 — STUDENT JOB DISCOVERY (Wave 5)

### DISC-001 — Placement Feed API
**Objective:** The centralized feed of published jobs, per spec §3.3-1/FR-010.
**Scope:** feed endpoint returning `Published` jobs, eligibility-annotated.
**Dependencies:** JOBS-005, ELIG-010
**Areas:** apps/api/src/modules/jobs (feed is a query mode, not a new module)
**Backend:** feed endpoint. **Frontend:** N/A yet (DISC-007). **Database:** query against `jobs`. **AI:** N/A **External APIs:** N/A
**Security:** returns only `Published` jobs to student callers.
**Tests:** unpublished jobs never appear in a student's feed.
**Acceptance Criteria:** matches FR-010 exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DISC-002 — Job Search & Filters (Student-Facing)
**Objective:** Student-side search/filter over the feed.
**Scope:** filter by branch/skills/deadline/company using JOBS-005's underlying query.
**Dependencies:** DISC-001, JOBS-005
**Areas:** apps/api/src/modules/jobs
**Backend:** reuses JOBS-005. **Frontend:** filter UI (DISC-007). **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** filters compose correctly.
**Acceptance Criteria:** a student can narrow the feed without seeing non-published jobs.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DISC-003 — Job Details View (Student-Facing)
**Objective:** Reuse `JOBS-007`'s shared component for the student-facing detail page.
**Scope:** wiring only — no new detail logic.
**Dependencies:** JOBS-007, DISC-001
**Areas:** apps/web/app/(student)/jobs
**Backend:** N/A **Frontend:** page wiring. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** renders the same component correctly in the student route group.
**Acceptance Criteria:** no duplicated job-detail rendering logic between portals.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### DISC-004 — Eligibility Preview on Feed
**Objective:** Show each feed item's eligibility badge, per spec §5.1.
**Scope:** feed item annotated with ELIG-010's result summary.
**Dependencies:** DISC-001, ELIG-010
**Areas:** apps/web/features/jobs
**Backend:** N/A (feed already annotated by DISC-001). **Frontend:** badge component. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** badge reflects eligible/partial/not-eligible correctly per item.
**Acceptance Criteria:** a student never has to open a job to know their eligibility status.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DISC-005 — Saved/Bookmarked Jobs
**Objective:** Let a student bookmark a job for later.
**Scope:** save/unsave endpoint + list.
**Dependencies:** DISC-001
**Areas:** apps/api/src/modules/jobs (or a small dedicated table)
**Backend:** save/unsave routes. **Frontend:** bookmark action. **Database:** `saved_jobs` join table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** save/unsave round-trip.
**Acceptance Criteria:** N/A beyond basic function — not a spec-required feature.
**Complexity:** XS **MVP Tag:** OPTIONAL **Status:** NOT_STARTED — not in `PROJECT_SPECIFICATION.md`; a reasonable nice-to-have, not required for MVP.

### DISC-006 — Deadline Display & Sorting
**Objective:** Sort/highlight by application deadline.
**Scope:** sort option + "closing soon" indicator.
**Dependencies:** DISC-001
**Areas:** apps/web/features/jobs
**Backend:** sort param on DISC-001/002. **Frontend:** sort UI + indicator. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** sort order correctness.
**Acceptance Criteria:** deadline-driven urgency is visible without opening each job.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### DISC-007 — Discovery Frontend State & Test Suite
**Objective:** Consolidate the student feed page and test the whole discovery flow.
**Scope:** `features/jobs` feed page assembling DISC-001–006; tests.
**Dependencies:** DISC-001 through DISC-006
**Areas:** apps/web/app/(student)/jobs, apps/web/features/jobs
**Backend:** N/A **Frontend:** feed page. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** feed loads, filters, shows eligibility badges, sorts by deadline — end to end.
**Acceptance Criteria:** matches spec Figure 2 step 1 ("student receives notification") through the browsing portion of the student workflow.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 12 — APPLICATION MANAGEMENT (Wave 5)

### APP-001 — Application Data Model & Apply Action
**Objective:** The `Application` entity and the apply action, per spec §8/Figure 2 step 12.
**Scope:** `Application` schema (studentId, jobId, status, timestamps); apply endpoint linking to the job's official application link.
**Dependencies:** DISC-001 (or JOBS-001 directly), PROFILE-001
**Areas:** apps/api/src/modules/applications
**Backend:** schema/API. **Frontend:** N/A yet (APP-005). **Database:** `applications` table, unique (studentId, jobId). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped create.
**Tests:** apply creates a tracked record; the platform does not itself submit to the company (per spec §17 open question 8 — tracking only, confirmed as the working assumption).
**Acceptance Criteria:** matches spec Figure 2's "Student Applies" step.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-002 — Duplicate Application Prevention
**Objective:** Block a second application to the same job, per spec §13.
**Scope:** unique-constraint-driven rejection with a clear user-facing message.
**Dependencies:** APP-001
**Areas:** apps/api/src/modules/applications
**Backend:** constraint + friendly error mapping. **Frontend:** duplicate-attempt message. **Database:** unique index. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** second apply attempt on the same job is rejected, not silently duplicated.
**Acceptance Criteria:** matches spec §13's duplicate-application edge case.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-003 — Application Status Tracking
**Objective:** Track status from submission through interviews to outcome, per spec Figure 2/FR-013.
**Scope:** status enum + transition endpoint(s); selection-round/assessment/interview status fields.
**Dependencies:** APP-001
**Areas:** apps/api/src/modules/applications
**Backend:** status model + transitions. **Frontend:** status display (APP-005/APP-006). **Database:** status columns on `applications`. **AI:** N/A **External APIs:** N/A
**Security:** student can view own status; only T&P Admin can advance it (APP-007).
**Tests:** status transitions follow a defined, valid sequence.
**Acceptance Criteria:** matches FR-013 exactly.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-004 — Application Deadline Validation
**Objective:** Block applying after a job's deadline/closure, per spec §13.
**Scope:** deadline check on apply.
**Dependencies:** APP-001, JOBS-004
**Areas:** apps/api/src/modules/applications
**Backend:** deadline/status check before insert. **Frontend:** "closed" state shown instead of an apply button. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** apply attempt on an expired/closed job is rejected.
**Acceptance Criteria:** matches spec §13's "expired job still receiving applications" edge case.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-005 — Student Application History View
**Objective:** A student's own application list/status.
**Scope:** `features/applications` (student side).
**Dependencies:** APP-001, APP-003
**Areas:** apps/web/features/applications
**Backend:** consumes self-scoped application list. **Frontend:** history/status UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** list reflects real-time status.
**Acceptance Criteria:** matches spec Figure 2's "Application Tracking" step.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-006 — T&P Admin Application/Drive Monitoring View
**Objective:** Aggregate application view per job/drive, per spec §5.2/§6.3.
**Scope:** `features/admin/applications` — per-job application list, status breakdown.
**Dependencies:** APP-001, APP-003, JOBS-006
**Areas:** apps/web/features/admin/applications
**Backend:** admin-scoped application query. **Frontend:** monitoring UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated.
**Tests:** correct counts per status.
**Acceptance Criteria:** a T&P Admin can monitor a drive's progress without spreadsheets, addressing the spec's core problem statement.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-007 — Outcome Recording
**Objective:** T&P Admin records final selected/not-selected outcome, per spec Figure 2's "Final Outcome" step.
**Scope:** outcome-recording endpoint; feeds institutional analytics (Phase 24) later.
**Dependencies:** APP-003, AUTH-009
**Areas:** apps/api/src/modules/applications
**Backend:** outcome route/service. **Frontend:** outcome-recording action (APP-006). **Database:** outcome field on `applications`. **AI:** N/A **External APIs:** N/A
**Security:** T&P-Admin-gated.
**Tests:** outcome recording is idempotent (re-recording the same outcome doesn't duplicate history).
**Acceptance Criteria:** completes the end-to-end application lifecycle from the spec's core promise chain.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### APP-008 — Application Test Suite
**Objective:** Coverage across APP-001–007.
**Dependencies:** APP-001 through APP-007
**Areas:** apps/api/src/modules/applications/__tests__
**Backend:** service/repository tests. **Frontend:** flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoping + admin-only-outcome boundary tests.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite; this closes out the Placement Core wave (Companies/Jobs/Eligibility/Applications).
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 13 — RESUME MANAGEMENT (Wave 6 — intelligence layer)

Implements the four-way separation from `ARCHITECTURE.md` §11: storage / metadata / extraction / AI processing never tangled together.

### RESUME-001 — Resume Upload & File Validation
**Objective:** Accept PDF/DOCX uploads safely, per spec §10.
**Scope:** upload endpoint; type/size validation; storage via FOUND-013.
**Out of Scope:** parsing (RESUME-003).
**Dependencies:** FOUND-013, PROFILE-002
**Areas:** apps/api/src/modules/resumes
**Backend:** upload route + validation. **Frontend:** N/A yet (RESUME-011). **Database:** N/A yet (RESUME-002). **AI:** N/A **External APIs:** N/A
**Security:** type/size checks before anything touches storage; malware-scan hook point reserved (hardened in SEC-004).
**Tests:** oversized/wrong-type file rejected; valid file stored.
**Acceptance Criteria:** matches spec §13's "corrupted PDF / unsupported file type" edge case at the upload boundary.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-002 — ResumeVersion Metadata & History
**Objective:** The unified `ResumeVersion` table (uploaded + generated, never overwritten), per FR-208.
**Scope:** schema (studentId, source, targetJobId nullable, storageRef, status, createdAt); version-list API.
**Dependencies:** RESUME-001, DB-002
**Areas:** apps/api/src/modules/resumes
**Backend:** schema/API. **Frontend:** version history list (RESUME-011). **Database:** `resume_versions` table, index (studentId, source, createdAt). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** a new upload never deletes/overwrites a prior `ResumeVersion` row.
**Acceptance Criteria:** matches FR-208's "history, never overwritten" requirement exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-003 — Resume Parsing AI Service
**Objective:** `apps/ai` capability extracting structured data (skills/projects/education/experience/certifications) from an uploaded resume, per spec §5.7.
**Scope:** `api/extraction.py`, `services/extraction_service.py`, `prompts/resume_extraction/v1.py`, schema-validated output.
**Dependencies:** JDAI-001 (reuses established provider/structured-output pattern)
**Areas:** apps/ai/app/{api,services,prompts,schemas}/extraction
**Backend:** N/A (AI service). **Frontend:** N/A **Database:** N/A **AI:** PDF/DOCX text extraction + LLM structuring. **External APIs:** LLM provider.
**Security:** N/A
**Tests:** fixture resumes produce schema-valid extraction; unreadable content produces a clear failure, not a crash.
**Acceptance Criteria:** matches spec §13's "resume parsing failure" edge case — failure is explicit, not silent.
**Complexity:** L **MVP Tag:** MVP **Status:** DONE (Update 2)

### RESUME-004 — ResumeExtraction Pending-Confirmation Model & API
**Objective:** The critical boundary from `ARCHITECTURE.md` §11 — extracted data lands in `ResumeExtraction`, **not** directly in Talent Profile tables.
**Scope:** `ResumeExtraction` schema (1:1 with a `ResumeVersion`); call to RESUME-003 on upload; persistence of raw extraction pending review.
**Dependencies:** RESUME-002, RESUME-003
**Areas:** apps/api/src/modules/resumes
**Backend:** extraction orchestration + persistence. **Frontend:** N/A yet (RESUME-005). **Database:** `resume_extractions` table. **AI:** consumed via ai-client. **External APIs:** N/A
**Security:** N/A
**Tests:** extraction result is retrievable but has zero effect on `talent-profile` tables until confirmed.
**Acceptance Criteria:** this is the concrete enforcement of spec FR-208/§11's "student must review before trust" rule.
**Complexity:** M **MVP Tag:** MVP **Status:** DONE (Update 2)

### RESUME-005 — Student Review/Correction UI for Extracted Data
**Objective:** Let the student see, edit, and accept/reject each extracted field before it becomes profile fact.
**Scope:** review UI per extracted category (skills/projects/education/experience/certifications).
**Dependencies:** RESUME-004
**Areas:** apps/web/features/student-profile/resumes
**Backend:** consumes RESUME-004. **Frontend:** review/correct UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** rejecting a field discards it (falls back to prior/manual value, not blank, per spec §13's "user rejects AI-extracted data" edge case).
**Acceptance Criteria:** matches spec §13's "AI extraction incorrect" and "user rejects extracted data" edge cases exactly.
**Complexity:** M **MVP Tag:** MVP **Status:** DONE, simplified (Update 2 — one edit-and-confirm screen per category, not per-field accept/reject toggles)

### RESUME-006 — Confirmed-Extraction Writeback to Talent Profile
**Objective:** On confirmation, write into the relevant `talent-profile` submodules **via their service interfaces** — never a direct table write, per `ARCHITECTURE.md` §6.3/§11.
**Scope:** calls `skillsService.upsertFromExtraction(...)` and equivalents for projects/education/experience/certifications.
**Dependencies:** RESUME-005, TALENT-003, TALENT-005, TALENT-002, TALENT-007, TALENT-013
**Areas:** apps/api/src/modules/resumes
**Backend:** writeback orchestration, calling talent-profile submodule public interfaces only. **Frontend:** confirm action (part of RESUME-005). **Database:** writes land in TALENT-*'s own tables, not a `resumes`-owned copy. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** confirmed data appears in the student's Talent Profile; unconfirmed data never does.
**Acceptance Criteria:** the module-boundary rule from `ARCHITECTURE.md` §6.3 holds even for this cross-cutting feature.
**Complexity:** M **MVP Tag:** MVP **Status:** DONE (Update 2)

### RESUME-007 — ATS Analysis Service
**Objective:** Deterministic requirement/keyword coverage scoring, per spec §5.7/§12 ("not purely AI-judged, so the metric is reproducible").
**Scope:** coverage-scoring logic comparing `JobRequirement` keywords against resume content — deterministic, in `apps/api`, not `apps/ai`.
**Dependencies:** RESUME-002, JDAI-002 (or JOBS-002 fields directly if JD Analyzer hasn't run for a given job)
**Areas:** apps/api/src/modules/resumes
**Backend:** deterministic scoring service. **Frontend:** N/A yet (RESUME-008). **Database:** score stored on `ResumeVersion`. **AI:** explicitly none — this is the deterministic half of resume analysis. **External APIs:** N/A
**Security:** N/A
**Tests:** known JD/resume pairs produce the expected coverage percentage.
**Acceptance Criteria:** this is the formal implementation of spec §12's "Resume Requirement Match ≥80%" metric.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-008 — Resume Analysis Report UI
**Objective:** Show missing keywords, formatting checks, and score.
**Scope:** `features/student-profile/resumes` analysis view.
**Dependencies:** RESUME-007
**Areas:** apps/web/features/student-profile/resumes
**Backend:** consumes RESUME-007. **Frontend:** analysis report view. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** report reflects the underlying score/coverage data correctly.
**Acceptance Criteria:** a student understands exactly why their resume scored what it did.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-009 — Job-Specific Resume Generation
**Objective:** AI-assisted content selection/rewriting for a specific job, per spec §5.7/FR-050.
**Scope:** `apps/ai` capability (`services/resume_service.py`) selecting relevant projects/skills/certifications/experience/achievements from the confirmed Talent Profile, weighted toward `VERIFIED` evidence per `ARCHITECTURE.md` §11; rewriting/formatting via LLM.
**Dependencies:** RESUME-006, TALENT-018, EVID-002, JDAI-002
**Areas:** apps/ai/app/services/resume_service.py, apps/api/src/modules/resumes
**Backend:** orchestrates the AI call + persists as a new `ResumeVersion` (`source = GENERATED`, `targetJobId` set). **Frontend:** N/A yet (RESUME-011). **Database:** new `ResumeVersion` row. **AI:** content selection + rewriting, schema-validated. **External APIs:** LLM provider (via apps/ai).
**Security:** N/A
**Tests:** generation for a known (profile, job) pair selects the expected relevant content.
**Acceptance Criteria:** matches spec Figure 2's "AI ATS Resume Builder" step, and FR-050 exactly.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-010 — Resume Template & PDF/DOCX Output
**Objective:** Render structured generated content into an exportable file, per FR-051.
**Scope:** template rendering (PDF at minimum, DOCX per spec's stated formats).
**Dependencies:** RESUME-009
**Areas:** apps/api/src/modules/resumes (or a rendering step inside apps/ai — decided at implementation time based on library fit)
**Backend:** rendering service. **Frontend:** N/A yet (RESUME-011). **Database:** rendered file stored via FOUND-013, referenced from `ResumeVersion`. **AI:** N/A (pure rendering, not generation). **External APIs:** N/A
**Security:** N/A
**Tests:** rendered output opens correctly and contains the expected structured content.
**Acceptance Criteria:** matches FR-051.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-011 — Resume Preview & Export Frontend
**Objective:** Consolidated resume-module frontend — upload, review, generate, preview, export, version history.
**Scope:** `features/student-profile/resumes` full page, integrating RESUME-001 through RESUME-010.
**Dependencies:** RESUME-001 through RESUME-010
**Areas:** apps/web/features/student-profile/resumes
**Backend:** consumes the full resumes API surface. **Frontend:** full resume management UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** full upload→review→confirm→generate→export flow, end to end.
**Acceptance Criteria:** a student can go from "no resume" to "job-specific, exported, ATS-scored resume" entirely within the app.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### RESUME-012 — Resume Module Test Suite
**Objective:** Coverage across RESUME-001–011, including the formal §12 metric.
**Scope:** unit + integration tests; the ≥80% requirement-match metric test lives here (built on RESUME-007).
**Dependencies:** RESUME-001 through RESUME-011
**Areas:** apps/api/src/modules/resumes/__tests__, apps/ai/tests, apps/ai/app/evaluation
**Backend:** service/repository tests. **Frontend:** flow tests. **Database:** N/A **AI:** extraction/generation unit tests (mocked LLM). **External APIs:** mocked.
**Security:** confirm-before-writeback boundary test (RESUME-006 never bypassed).
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite; formal ≥80% metric passes per spec §12.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 14 — SKILL GAP ANALYSIS (Wave 6)

### SKILLGAP-001 — Job Skill Requirement Input
**Objective:** Normalize a job's required skills (from JOBS-002 and/or JDAI-002) into the input shape Skill Gap needs.
**Scope:** adapter reading `JobRequirement`/`Job` skill fields.
**Dependencies:** JOBS-002, JDAI-002
**Areas:** apps/api/src/modules/skill-gap
**Backend:** input adapter. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** correctly reads skills regardless of whether JD Analyzer ran.
**Acceptance Criteria:** Skill Gap works even for jobs with only manually-entered criteria (JDAI is optional, per Phase 9).
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-002 — Student Skill Inventory Aggregation
**Objective:** Pull the student's Skill records plus evidence, per `ARCHITECTURE.md` §5.8.
**Scope:** calls `talent-profile`'s orchestrator (TALENT-001) and `evidence.service` (EVID-002) — never reads TALENT-003's table directly.
**Dependencies:** TALENT-001, TALENT-004, EVID-002
**Areas:** apps/api/src/modules/skill-gap
**Backend:** aggregation via public service interfaces only. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** aggregation includes evidence-linked and bare-declared skills, distinguishably.
**Acceptance Criteria:** respects the module-boundary rule while assembling a cross-cutting view.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-003 — Embeddings-Based Semantic Matching Service
**Objective:** The primary matching technique per spec §7 ("Yes — primary technique").
**Scope:** `apps/ai` capability (`services/skill_gap_service.py`, `embeddings/`) computing semantic similarity between required and possessed skills.
**Dependencies:** SKILLGAP-001, SKILLGAP-002
**Areas:** apps/ai/app/{services,embeddings}
**Backend:** N/A (AI service). **Frontend:** N/A **Database:** N/A **AI:** embeddings + similarity scoring. **External APIs:** embeddings provider (may be the same LLM provider or a dedicated embeddings API).
**Security:** N/A
**Tests:** near-synonym skills (e.g., "Python" vs. "scripting language proficiency") score highly similar; unrelated skills don't.
**Acceptance Criteria:** matches spec §7's stated technique exactly, not a keyword-only fallback.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-004 — Present/Weak/Missing Classification Logic
**Objective:** Deterministic thresholding on top of SKILLGAP-003's similarity scores, per spec §7 ("Threshold rules on top of similarity score").
**Scope:** classify each required skill as Present/Weak/Missing; weight evidence-backed skills over bare-declared ones without treating evidence as infallible proof, per `ARCHITECTURE.md` §5.8.
**Dependencies:** SKILLGAP-002, SKILLGAP-003
**Areas:** apps/api/src/modules/skill-gap
**Backend:** classification logic (deterministic threshold, calls AI only for the similarity score). **Frontend:** N/A yet (SKILLGAP-006). **Database:** N/A **AI:** consumed via ai-client (SKILLGAP-003), not called directly. **External APIs:** N/A
**Security:** N/A
**Tests:** classification is reproducible given the same similarity scores.
**Acceptance Criteria:** the threshold, not the AI, makes the final Present/Weak/Missing call — consistent with the spec's rules-on-top-of-AI-score pattern.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-005 — Skill Gap Report API & Explanation
**Objective:** `SkillGapReport` persistence and retrieval, with explanation text.
**Scope:** report schema/API.
**Dependencies:** SKILLGAP-004
**Areas:** apps/api/src/modules/skill-gap
**Backend:** schema/API. **Frontend:** N/A yet (SKILLGAP-006). **Database:** `skill_gap_reports` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** report recomputes correctly when profile or job requirements change.
**Acceptance Criteria:** matches `PROJECT_SPECIFICATION.md` §9's `/skill-gap` API domain.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-006 — Skill Gap Frontend Visualization
**Objective:** Visual Present/Weak/Missing breakdown per job.
**Scope:** `features/eligibility` or a dedicated `features/skill-gap` visualization, shown alongside eligibility results.
**Dependencies:** SKILLGAP-005
**Areas:** apps/web/features/skill-gap
**Backend:** consumes SKILLGAP-005. **Frontend:** visualization component. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** renders all three classification states distinctly.
**Acceptance Criteria:** a student immediately sees which specific skills need work for a given job.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### SKILLGAP-007 — Skill Gap Test Suite
**Objective:** Coverage across SKILLGAP-001–006.
**Dependencies:** SKILLGAP-001 through SKILLGAP-006
**Areas:** apps/api/src/modules/skill-gap/__tests__, apps/ai/tests
**Backend:** service tests. **Frontend:** component tests. **Database:** N/A **AI:** mocked-embeddings unit tests. **External APIs:** mocked.
**Security:** N/A
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Preparation (Phase 15) consumes this module.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 15 — PREPARATION ROADMAP (Wave 7)

### PREP-001 — Preparation Roadmap Data Model
**Objective:** The roadmap entity tying skill gaps to a concrete study plan.
**Scope:** `PreparationRoadmap` schema.
**Dependencies:** SKILLGAP-005
**Areas:** apps/api/src/modules/preparation
**Backend:** schema. **Frontend:** N/A **Database:** `preparation_roadmaps` table. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** schema round-trip.
**Acceptance Criteria:** N/A (structural module)
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PREP-002 — Topic Extraction & Weighting from Skill Gap
**Objective:** Turn a `SkillGapReport` into a prioritized topic list.
**Scope:** weighting logic (Missing > Weak > Present, roughly).
**Dependencies:** PREP-001, SKILLGAP-005
**Areas:** apps/api/src/modules/preparation
**Backend:** weighting service, calling skill-gap's public interface. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a Missing skill outranks a Weak one in the resulting topic order.
**Acceptance Criteria:** N/A (feeds PREP-003)
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### PREP-003 — Roadmap Generation (DSA/CS-Fundamentals/OA/Interview Composition)
**Objective:** Compose a roadmap referencing real content from the Question Bank, per spec §5.3-row-1/FR-072.
**Scope:** pulls candidate topics/questions from `questions` module (Phase 16) matched to PREP-002's weighted list.
**Dependencies:** PREP-002, QBANK-003
**Areas:** apps/api/src/modules/preparation
**Backend:** composition service calling `questions` module's public interface. **Frontend:** N/A yet (PREP-005). **Database:** roadmap-item rows referencing `Question` IDs. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** a roadmap for a known skill gap references appropriately-tagged questions.
**Acceptance Criteria:** matches FR-072 exactly.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### PREP-004 — Roadmap Milestones & Progress Tracking
**Objective:** Track completion as the student works through the roadmap.
**Scope:** milestone/completion state per roadmap item, driven by PracticeSession/MCQAttempt completion events (Phase 17/18).
**Dependencies:** PREP-003, DSAOA-005, MCQ-003
**Areas:** apps/api/src/modules/preparation
**Backend:** progress-tracking service. **Frontend:** N/A yet (PREP-005). **Database:** progress columns/table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** completing a linked question marks the corresponding roadmap item progressed.
**Acceptance Criteria:** N/A (feeds READY-001 later)
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### PREP-005 — Preparation Roadmap Frontend
**Objective:** The student-facing roadmap view.
**Scope:** `features/preparation` — topic list, linked practice items, progress indicators.
**Dependencies:** PREP-003, PREP-004
**Areas:** apps/web/features/preparation
**Backend:** consumes PREP-003/004. **Frontend:** roadmap UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** progress updates reflect in the UI after completing a linked item.
**Acceptance Criteria:** matches spec Figure 2's "Personalized Placement Preparation" step.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### PREP-006 — Preparation Test Suite
**Objective:** Coverage across PREP-001–005.
**Dependencies:** PREP-001 through PREP-005
**Areas:** apps/api/src/modules/preparation/__tests__
**Backend:** service tests. **Frontend:** flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before Readiness (Phase 22) depends on preparation progress.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 16 — QUESTION BANK (Wave 7)

### QBANK-001 — Question Data Model
**Objective:** The shared content model for both DSA/OA and MCQ questions, per spec §5.3-rows-7/8.
**Scope:** `Question` schema (type: CODING/MCQ/APTITUDE; topic; difficulty; company tags; text; options/test-cases as applicable).
**Dependencies:** DB-002, AUTH-009
**Areas:** apps/api/src/modules/questions
**Backend:** schema. **Frontend:** N/A **Database:** `questions` table, index on topic/difficulty/company tags. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** schema supports both coding and MCQ shapes without a second table.
**Acceptance Criteria:** matches the brief's explicit instruction that DSA/OA and MCQ share one bank, not two.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### QBANK-002 — Admin Question Management
**Objective:** T&P Admin (or a content-curator role) can create/edit/tag questions.
**Scope:** CRUD API + admin UI.
**Dependencies:** QBANK-001
**Areas:** apps/api/src/modules/questions, apps/web/features/admin
**Backend:** CRUD routes. **Frontend:** question management UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** admin-gated.
**Tests:** create/edit/tag flow.
**Acceptance Criteria:** the bank can grow without a database migration per question.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### QBANK-003 — Question Search & Filtering API
**Objective:** Query by topic/difficulty/company/tags — the interface PREP-003 and DSAOA/MCQ consume.
**Scope:** search/filter endpoint.
**Dependencies:** QBANK-001
**Areas:** apps/api/src/modules/questions
**Backend:** query endpoint (this module's public interface). **Frontend:** N/A **Database:** query against `questions`. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** filter combinations return correct sets.
**Acceptance Criteria:** every other module reads questions only through this interface, never a direct table query.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### QBANK-004 — Answer/Solution Storage
**Objective:** Store correct answers/test cases separately from the question prompt, so they're never accidentally exposed to students before submission.
**Scope:** solution schema, access-controlled separately from the question-read path.
**Dependencies:** QBANK-001
**Areas:** apps/api/src/modules/questions
**Backend:** solution storage + access control. **Frontend:** N/A **Database:** `question_solutions` table or protected columns. **AI:** N/A **External APIs:** N/A
**Security:** solution data never included in the student-facing question-read response.
**Tests:** a question-fetch response never contains the answer/solution.
**Acceptance Criteria:** prevents a trivial answer-leak in the API response shape.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### QBANK-005 — Question Bank Seed Content
**Objective:** An initial fixture set so DSA/OA and MCQ practice are usable in a demo, per the seed convention from DB-005.
**Scope:** a curated starter set of coding/MCQ/aptitude questions across common topics.
**Dependencies:** QBANK-001, DB-005
**Areas:** apps/api/seeds
**Backend:** seed file. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** seed runs idempotently.
**Acceptance Criteria:** Phases 17/18 have real content to practice against without waiting on full admin-curated content.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### QBANK-006 — Question Bank Test Suite
**Objective:** Coverage across QBANK-001–005.
**Dependencies:** QBANK-001 through QBANK-005
**Areas:** apps/api/src/modules/questions/__tests__
**Backend:** service/repository tests. **Frontend:** admin-UI flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** solution-leak-prevention test.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite before DSA/OA and MCQ phases begin.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 17 — DSA / ONLINE ASSESSMENT (Wave 7)

### DSAOA-001 — Practice Session Model & Question Selection
**Objective:** `PracticeSession` entity and question-selection logic drawing from QBANK-003.
**Scope:** session schema; selection by topic/difficulty/company.
**Dependencies:** QBANK-003
**Areas:** apps/api/src/modules/questions (PracticeSession lives alongside Question, per spec §8's entity grouping)
**Backend:** schema + selection service. **Frontend:** N/A yet (DSAOA frontend, bundled into PREP-005/dedicated screens at implementation time). **Database:** `practice_sessions` table. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** selection respects requested topic/difficulty.
**Acceptance Criteria:** matches spec §5.3-row-7 ("DSA/OA Practice").
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-002 — MCQ-Style / Non-Code Submission & Deterministic Evaluation
**Objective:** Evaluation for non-coding OA-style questions (aptitude, short-answer-select), always deterministic per spec §7.
**Scope:** submission endpoint + exact-match evaluation against QBANK-004's stored solution.
**Dependencies:** DSAOA-001, QBANK-004
**Areas:** apps/api/src/modules/questions
**Backend:** evaluation service, zero AI involvement. **Frontend:** N/A yet **Database:** `practice_attempts` table. **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** correct/incorrect answers score exactly as expected, deterministically.
**Acceptance Criteria:** matches spec §7's "DSA/OA/MCQ evaluation: sole source of truth = deterministic" rule.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-003 — Coding Problem Submission & Test-Case Evaluation
**Objective:** Sandboxed code execution against stored test cases.
**Scope:** submission endpoint; sandboxed execution environment (isolated per spec §13 edge case re: code-execution judging); pass/fail per test case.
**Out of Scope:** full anti-cheating/proctoring (DSAOA-008 covers only lightweight measures; full proctoring is spec §14.2 Future Scope item 5).
**Dependencies:** DSAOA-001, QBANK-004
**Areas:** apps/api/src/modules/questions (execution likely delegates to an isolated runner service/container — flagged as a distinct security-sensitive subsystem)
**Backend:** execution orchestration + result parsing. **Frontend:** N/A yet **Database:** execution result on `practice_attempts`. **AI:** N/A **External APIs:** sandboxed execution runtime (self-hosted or a managed code-execution service — decided at implementation time).
**Security:** execution must be fully sandboxed/isolated — this is the single highest-risk module in the whole roadmap from a platform-security standpoint (arbitrary user code execution) and should be reviewed accordingly (SEC phase).
**Tests:** malicious/resource-exhausting submissions are contained (timeout, memory limit, no filesystem/network escape).
**Acceptance Criteria:** correct code passes; incorrect code fails with specific test-case feedback; no submission can affect the host system.
**Complexity:** XL **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-004 — Timer & Session Management
**Objective:** Timed sessions for OA-style practice.
**Scope:** session start/end/timeout handling.
**Dependencies:** DSAOA-001
**Areas:** apps/api/src/modules/questions
**Backend:** timer/session-state logic. **Frontend:** timer UI. **Database:** session timestamps. **AI:** N/A **External APIs:** N/A
**Security:** server-authoritative timing (client can't extend its own time).
**Tests:** session auto-submits on timeout.
**Acceptance Criteria:** timing cannot be manipulated client-side.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-005 — Score Calculation & Result Generation
**Objective:** Aggregate a session's attempts into a score/result, deterministically.
**Scope:** scoring service.
**Dependencies:** DSAOA-002, DSAOA-003
**Areas:** apps/api/src/modules/questions
**Backend:** scoring service (feeds PREP-004's progress tracking). **Frontend:** result view. **Database:** score on `practice_sessions`. **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** score matches the sum of correctly-evaluated attempts.
**Acceptance Criteria:** matches spec Appendix A.4's "DSA: 71/100" style reporting.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-006 — Topic/Difficulty Performance History
**Objective:** Track performance trends by topic/difficulty over time.
**Scope:** history aggregation query.
**Dependencies:** DSAOA-005
**Areas:** apps/api/src/modules/questions
**Backend:** aggregation query. **Frontend:** performance history view. **Database:** N/A (query over existing attempts). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** trend correctly reflects a sequence of sessions.
**Acceptance Criteria:** feeds SANALYTICS-002 later.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-007 — Company-Specific Practice Sets
**Objective:** Filter practice by the company tags on QBANK-001, per spec's "company-oriented" framing.
**Scope:** company-tag filter reused from QBANK-003.
**Dependencies:** DSAOA-001, QBANK-003
**Areas:** apps/api/src/modules/questions
**Backend:** filter param. **Frontend:** company-set selector. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** filter returns only company-tagged questions.
**Acceptance Criteria:** matches the "company-specific... preparation" language throughout spec §2.1/§2.3.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-008 — Anti-Abuse Considerations (Lightweight)
**Objective:** Basic session-integrity/rate-limit measures — explicitly **not** full proctoring, which is spec §14.2 Future Scope.
**Scope:** rate-limiting repeated submissions; basic session-integrity checks (e.g., can't submit after session end).
**Dependencies:** DSAOA-003, DSAOA-004
**Areas:** apps/api/src/modules/questions
**Backend:** rate-limit + integrity checks. **Frontend:** N/A **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** this is deliberately MVP-light — full anti-cheating/proctoring is out of scope per spec §14.2.
**Tests:** submission after session-close is rejected; rapid-fire resubmission is rate-limited.
**Acceptance Criteria:** basic abuse is prevented without building the (explicitly future) proctoring system.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### DSAOA-009 — DSA/OA Test Suite
**Objective:** Coverage across DSAOA-001–008, with particular attention to DSAOA-003's sandbox security.
**Dependencies:** DSAOA-001 through DSAOA-008
**Areas:** apps/api/src/modules/questions/__tests__
**Backend:** service/repository tests, sandbox-escape attempt tests. **Frontend:** flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** sandbox isolation is the primary security test target here.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite, with the sandbox security tests treated as release-blocking, not optional.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 18 — CS FUNDAMENTALS MCQ (Wave 7)

### MCQ-001 — MCQ Delivery Engine
**Objective:** Topic-wise MCQ delivery, per spec §5.3-row-8.
**Scope:** delivery endpoint drawing from QBANK-003 (type=MCQ).
**Dependencies:** QBANK-003
**Areas:** apps/api/src/modules/questions
**Backend:** delivery service. **Frontend:** N/A yet (bundled with practice UI at implementation time). **Database:** N/A (reuses `questions`/`practice_sessions`). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** delivery respects topic filter.
**Acceptance Criteria:** matches spec §5.3-row-8.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### MCQ-002 — Adaptive Difficulty Logic
**Objective:** Difficulty adjusts to performance, per spec §5.3-row-8.
**Scope:** adaptive selection algorithm (deterministic rule-based, not AI-driven — consistent with spec §7's "adaptive scoring" being a rule concern, not an LLM concern).
**Dependencies:** MCQ-001
**Areas:** apps/api/src/modules/questions
**Backend:** adaptive selection logic. **Frontend:** N/A **Database:** N/A **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** a streak of correct answers raises difficulty; a streak of incorrect lowers it.
**Acceptance Criteria:** difficulty adaptation is deterministic and explainable, not a black box.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### MCQ-003 — Answer Evaluation & Scoring
**Objective:** Deterministic MCQ scoring, per spec §7.
**Scope:** evaluation against QBANK-004's stored correct option.
**Dependencies:** MCQ-001, QBANK-004
**Areas:** apps/api/src/modules/questions
**Backend:** evaluation service (reuses DSAOA-002's pattern). **Frontend:** N/A **Database:** `mcq_attempts` table (or shared with `practice_attempts`, decided at implementation time). **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** correct/incorrect scoring is exact.
**Acceptance Criteria:** feeds PREP-004's progress tracking, same as DSAOA-005.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### MCQ-004 — Topic Performance & Weak-Topic Detection
**Objective:** Identify weak topics from MCQ history.
**Scope:** aggregation query, same pattern as DSAOA-006.
**Dependencies:** MCQ-003
**Areas:** apps/api/src/modules/questions
**Backend:** aggregation query. **Frontend:** performance view. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** consistently-missed topics surface as weak.
**Acceptance Criteria:** feeds preparation recommendations (MCQ-005) and SANALYTICS-002.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### MCQ-005 — MCQ History & Recommendations
**Objective:** Recommend which topics to revisit, based on MCQ-004.
**Scope:** recommendation endpoint (rule-based: lowest-scoring topics first).
**Dependencies:** MCQ-004
**Areas:** apps/api/src/modules/questions
**Backend:** recommendation logic. **Frontend:** recommendation display (bundled into PREP-005/dashboard). **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** recommendation matches the lowest-performing topics.
**Acceptance Criteria:** matches spec Appendix A.4's "CS Fundamentals: 84/100 — Revise weak topics" pattern.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### MCQ-006 — MCQ Test Suite
**Objective:** Coverage across MCQ-001–005.
**Dependencies:** MCQ-001 through MCQ-005
**Areas:** apps/api/src/modules/questions/__tests__
**Backend:** service tests. **Frontend:** N/A yet. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite; this closes out the Preparation wave (Question Bank/DSA-OA/MCQ/Roadmap).
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 19 — AI MOCK INTERVIEW (Wave 8)

### INTERVIEW-001 — Interview Session Setup
**Objective:** Job/role/type selection and context assembly, per spec §5.11.
**Scope:** `InterviewSession` schema; setup flow gathering the target job, resume, and project context.
**Dependencies:** RESUME-009, TALENT-018, JOBS-001
**Areas:** apps/api/src/modules/interviews
**Backend:** schema + setup service. **Frontend:** N/A yet (INTERVIEW-012). **Database:** `interview_sessions` table. **AI:** N/A (context assembly is deterministic). **External APIs:** N/A
**Security:** consent required before session starts, per FR-131 — no recording/transcription without it.
**Tests:** setup correctly assembles the right resume/project context for a chosen job.
**Acceptance Criteria:** matches spec Figure 2's "AI Mock Interview" entry step.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-002 — Question Generation Service
**Objective:** `apps/ai` capability generating job-specific technical/behavioral/HR questions with a fixed rubric, per spec §5.11/§7.
**Scope:** `services/interview_service.py` (generation half), `prompts/interview_question_gen/v1.py`, schema-validated question objects.
**Dependencies:** INTERVIEW-001, JDAI-001 (reuses established AI-service pattern)
**Areas:** apps/ai/app/{services,prompts,schemas}/interview
**Backend:** N/A (AI service). **Frontend:** N/A **Database:** N/A **AI:** rubric-driven question generation, schema-validated. **External APIs:** LLM provider.
**Security:** N/A
**Tests:** generated questions match the requested role/type and reference the assembled context.
**Acceptance Criteria:** matches spec §5.3-row-9.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-003 — Question Sequencing & Follow-Ups
**Objective:** Multi-turn interview flow — sequencing questions and generating contextual follow-ups.
**Scope:** sequencing logic in `apps/api`; follow-up generation calls back into INTERVIEW-002's service.
**Dependencies:** INTERVIEW-002
**Areas:** apps/api/src/modules/interviews, apps/ai/app/services/interview_service.py
**Backend:** sequencing orchestration. **Frontend:** N/A yet **Database:** question sequence stored on `InterviewSession`. **AI:** follow-up generation. **External APIs:** via apps/ai.
**Security:** N/A
**Tests:** a follow-up question references the prior answer's content.
**Acceptance Criteria:** the interview feels conversational, not a static fixed list.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-004 — Text Response Capture & Transcript Storage
**Objective:** Capture and store the student's answers.
**Scope:** answer-submission endpoint; transcript assembly.
**Dependencies:** INTERVIEW-003
**Areas:** apps/api/src/modules/interviews
**Backend:** submission + transcript persistence. **Frontend:** N/A yet (INTERVIEW-012). **Database:** transcript stored (encrypted at rest, per spec §10 — high-sensitivity data). **AI:** N/A **External APIs:** N/A
**Security:** transcript encryption at rest; access limited to owning student + authorized T&P Admin per policy.
**Tests:** partial/interrupted session retains what was captured (spec §13 "interview interrupted" edge case).
**Acceptance Criteria:** matches spec §5.11's transcript requirement.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-005 — Speech-to-Text Integration
**Objective:** Optional voice input, per spec §6.1's stack table.
**Scope:** speech-to-text pipeline feeding INTERVIEW-004's transcript path.
**Dependencies:** INTERVIEW-004
**Areas:** apps/ai/app (new capability) or a dedicated integration, decided at implementation time
**Backend:** N/A **Frontend:** voice-capture UI. **Database:** N/A (feeds existing transcript storage). **AI:** speech-to-text. **External APIs:** speech-to-text provider.
**Security:** same consent/encryption requirements as INTERVIEW-004, extended to audio.
**Tests:** voice input produces a transcript equivalent in shape to text input.
**Acceptance Criteria:** N/A — this module is explicitly not confirmed as required.
**Complexity:** L **MVP Tag:** POST-MVP **Status:** NOT_STARTED — per `PROJECT_SPECIFICATION.md` §17 open question 10, voice support is not confirmed as hard-MVP; text-based interviews satisfy the core promise without it.

### INTERVIEW-006 — Rubric-Based Scoring Service
**Objective:** Score the transcript across technical/problem-solving/communication/confidence/relevance/job-fit, per spec §5.11/FR-081.
**Scope:** `apps/ai` capability (`services/interview_service.py`, scoring half); rubric-weighted aggregation is deterministic (`ARCHITECTURE.md` §7 — "Rubric weighting: deterministic aggregation of sub-scores"), sub-scores themselves are LLM-produced.
**Dependencies:** INTERVIEW-004
**Areas:** apps/ai/app/services/interview_service.py, apps/ai/app/prompts/interview_scoring
**Backend:** N/A (AI service, called via ai-client from `apps/api`). **Frontend:** N/A **Database:** N/A **AI:** sub-score generation (schema-validated) + deterministic weighted aggregation. **External APIs:** LLM provider.
**Security:** N/A
**Tests:** a deliberately thin/short answer set produces "insufficient data to evaluate" rather than a fabricated score, per spec §13.
**Acceptance Criteria:** matches FR-081/FR-082 exactly.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-007 — Evaluation Explanation & Recommendations
**Objective:** Turn raw scores into actionable, explained feedback.
**Scope:** explanation/recommendation generation per dimension.
**Dependencies:** INTERVIEW-006
**Areas:** apps/ai/app/services/interview_service.py
**Backend:** N/A **Frontend:** N/A yet (INTERVIEW-008/012). **Database:** N/A **AI:** explanation phrasing, schema-validated. **External APIs:** via apps/ai.
**Security:** N/A
**Tests:** explanation references the actual sub-scores it's explaining (no generic boilerplate).
**Acceptance Criteria:** matches spec §6.2's explainability NFR.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-008 — Interview Report Generation
**Objective:** The consolidated report: score breakdown, strengths/weaknesses, improvement plan, per spec Appendix A.4-style reporting.
**Scope:** report assembly in `apps/api`, persisted and retrievable.
**Dependencies:** INTERVIEW-006, INTERVIEW-007
**Areas:** apps/api/src/modules/interviews
**Backend:** report assembly + persistence. **Frontend:** N/A yet (INTERVIEW-012). **Database:** report stored on `InterviewSession`. **AI:** consumed via ai-client. **External APIs:** N/A
**Security:** N/A
**Tests:** report matches the shape of spec Appendix A.4's "Mock Interview: 73/100 — Repeat technical mock interview" pattern.
**Acceptance Criteria:** feeds READY-002 as one of the readiness signals.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-009 — Interview History
**Objective:** Retain every past interview session/report per student.
**Scope:** history query endpoint.
**Dependencies:** INTERVIEW-008
**Areas:** apps/api/src/modules/interviews
**Backend:** history query. **Frontend:** history view (INTERVIEW-012). **Database:** N/A (query over existing sessions). **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** multiple sessions for the same job are individually retrievable.
**Acceptance Criteria:** a student can track improvement across repeated mock interviews.
**Complexity:** XS **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-010 — Structured Output Enforcement & Prompt/Model Version Tracking
**Objective:** Apply the same governance pattern established in JDAI-003/005 to every interview AI call.
**Scope:** schema validation on question-gen and scoring outputs; `AIInteractionLog` entries via the shared ai-client (already logs automatically per JDAI-005's design — this module verifies interview calls are correctly captured).
**Dependencies:** INTERVIEW-002, INTERVIEW-006, JDAI-005
**Areas:** apps/api/src/shared/ai-client, apps/ai/app/schemas
**Backend:** validation wiring (mostly inherited from the shared client). **Frontend:** N/A **Database:** N/A (uses existing `AIInteractionLog`). **AI:** N/A **External APIs:** N/A
**Security:** governance requirement from spec §11.
**Tests:** malformed scoring output is caught, not silently accepted as a valid score.
**Acceptance Criteria:** interview scoring inherits the exact same safety net as JD analysis, with zero duplicated logic.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-011 — Consistency Calibration & Human-Evaluation Test Harness
**Objective:** Implement the formal spec §12 metric: Mock Interview Feedback Consistency ≥80% agreement with human evaluators.
**Scope:** a sample-set calibration exercise — human panel scores a sample of interviews, compared against AI scores.
**Dependencies:** INTERVIEW-006 through INTERVIEW-008
**Areas:** apps/ai/app/evaluation
**Backend:** N/A **Frontend:** N/A **Database:** N/A **AI:** calibration harness. **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests) — the formal §12 metric implementation.
**Acceptance Criteria:** ≥80% agreement target, per spec §12.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-012 — Interview Frontend
**Objective:** Setup, live session, and report UI.
**Scope:** `features/interviews` — job/role selection, live Q&A interface (text; voice if INTERVIEW-005 lands), report view.
**Dependencies:** INTERVIEW-001, INTERVIEW-004, INTERVIEW-008, INTERVIEW-009
**Areas:** apps/web/features/interviews
**Backend:** consumes the interviews API surface. **Frontend:** full interview UI. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** consent prompt shown before session start, per FR-131.
**Tests:** full setup→answer→report flow, including an interrupted-session recovery case.
**Acceptance Criteria:** matches spec Figure 2's full "AI Mock Interview → AI Interview Evaluation" span.
**Complexity:** L **MVP Tag:** MVP **Status:** NOT_STARTED

### INTERVIEW-013 — Interview Module Test Suite
**Objective:** Coverage across INTERVIEW-001–012.
**Dependencies:** INTERVIEW-001 through INTERVIEW-012
**Areas:** apps/api/src/modules/interviews/__tests__, apps/ai/tests
**Backend:** service/repository tests. **Frontend:** flow tests. **Database:** N/A **AI:** mocked-LLM unit tests. **External APIs:** mocked.
**Security:** consent-gate and transcript-access boundary tests.
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite; this completes the Interview wave.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASE 22 — PLACEMENT READINESS (Wave 10)

The final step of the MVP's core promise chain (opportunity → eligibility → profile → prep → resume → assessment → interview → **readiness**), so it gets full cards even though it's numbered alongside the later, condensed-index phases. Full detail here, per spec §12/`ARCHITECTURE.md` §7: this must be a **documented, deterministic formula** — never an arbitrary or AI-invented score.

### READY-001 — Readiness Factor Definition
**Objective:** Document the explicit, deterministic factors feeding the Placement Readiness Index, per spec §5.14/Appendix A.4 (Technical Skills, DSA, CS Fundamentals, Resume, Communication, Mock Interview, and — per `ARCHITECTURE.md` §5.14's expansion — academic trend and verified-evidence coverage).
**Scope:** a written formula spec (weights per factor, source of each factor's sub-score) checked into the codebase as documentation-as-code, not just a comment.
**Out of Scope:** the calculation engine itself (READY-002).
**Dependencies:** DSAOA-005, MCQ-003, RESUME-007, INTERVIEW-008, PREP-004
**Areas:** apps/api/src/modules/analytics (readiness is a submodule of analytics, per `ARCHITECTURE.md` §8.1)
**Backend:** formula documentation + config. **Frontend:** N/A **Database:** N/A **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** N/A (documentation module, verified by READY-002's tests)
**Acceptance Criteria:** every factor's weight and source is traceable to a real module's output — nothing invented.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### READY-002 — Readiness Score Calculation Service
**Objective:** The deterministic aggregation engine implementing READY-001's formula, per spec §7 ("sole source of truth: documented weighted formula").
**Scope:** calculation service pulling each factor via its owning module's public interface (DSAOA/MCQ/Resume/Interview/Preparation) — never a raw cross-module table read.
**Dependencies:** READY-001
**Areas:** apps/api/src/modules/analytics
**Backend:** deterministic scoring service. **Frontend:** N/A yet (READY-005). **Database:** `readiness_scores` table (cached/materialized, per spec §8). **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** the exact spec Appendix A.4 example inputs produce the documented 78/100 overall score.
**Acceptance Criteria:** matches spec Appendix A.4's example output precisely, and is 100% reproducible given the same inputs (the READY test-suite formalizes this, READY-006).
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### READY-003 — Readiness Explanation & Recommendations
**Objective:** Per-factor explanation and recommendation, per spec Appendix A.4's "Recommendation" column.
**Scope:** recommendation text generation per factor (rule-based, e.g., "score < threshold → recommend X practice module"), not LLM-generated (keeps it deterministic/reproducible per §7).
**Dependencies:** READY-002
**Areas:** apps/api/src/modules/analytics
**Backend:** rule-based recommendation logic. **Frontend:** N/A yet (READY-005). **Database:** N/A **AI:** explicitly none. **External APIs:** N/A
**Security:** N/A
**Tests:** low-DSA-score input produces the "practice medium-level problems" style recommendation, matching spec's example.
**Acceptance Criteria:** matches spec Appendix A.4's recommendation column pattern exactly.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### READY-004 — Readiness History
**Objective:** Track score changes over time.
**Scope:** history query; recompute-on-change trigger (via domain events from DSAOA/MCQ/Resume/Interview/Preparation completions).
**Dependencies:** READY-002, shared/events
**Areas:** apps/api/src/modules/analytics
**Backend:** history query + event-driven recompute. **Frontend:** trend view (READY-005). **Database:** history rows or versioned `readiness_scores`. **AI:** N/A **External APIs:** N/A
**Security:** self-scoped.
**Tests:** completing a new mock interview triggers a recompute and a new history point.
**Acceptance Criteria:** a student can see their readiness trend improve as they prepare.
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

### READY-005 — Readiness Dashboard
**Objective:** Student-facing readiness view, per spec Appendix A.4.
**Scope:** `features/readiness` — overall score, per-factor breakdown, recommendations, trend.
**Dependencies:** READY-002, READY-003, READY-004
**Areas:** apps/web/features/readiness
**Backend:** consumes READY-002/003/004. **Frontend:** dashboard view. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** renders matching the spec Appendix A.4 example layout.
**Acceptance Criteria:** completes the MVP's core promise chain end to end — a student can see they are "placement-ready with targeted improvement," exactly as the spec's example states.
**Complexity:** M **MVP Tag:** MVP **Status:** NOT_STARTED

### READY-006 — Readiness Test Suite
**Objective:** Coverage including the determinism guarantee from spec §12's new "Profile Completeness / Readiness Score Determinism" addition.
**Scope:** unit + integration tests; a fixed-input-fixed-output determinism test is the centerpiece.
**Dependencies:** READY-001 through READY-005
**Areas:** apps/api/src/modules/analytics/__tests__
**Backend:** service tests, determinism test. **Frontend:** dashboard flow tests. **Database:** N/A **AI:** N/A **External APIs:** N/A
**Security:** N/A
**Tests:** (this module is the tests)
**Acceptance Criteria:** green suite; this closes out the core MVP promise chain (Phases 0–19, 22).
**Complexity:** S **MVP Tag:** MVP **Status:** NOT_STARTED

---

# PHASES 20–21, 23–32 — CONDENSED INDEX

Per the scoping decision stated at the top of this document, these phases (support features, analytics, dashboard integration, and hardening/delivery) are indexed now — ID, name, one-line objective, dependencies, MVP tag, complexity, status — and expanded to full module cards (Objective/Scope/Out of Scope/Areas/Backend/Frontend/Database/AI/External APIs/Security/Tests/Acceptance Criteria) when their wave begins. This is not a gap in the plan; it reflects that these modules' *shape* depends on decisions made by the core-chain modules above (e.g., what exactly Security hardens depends on what Phases 0–19/22 actually built), so writing their full detail now would mean rewriting it anyway once those modules exist.

## Phase 20 — Placement Chatbot (Wave 9)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| CHATBOT-001 | Chat Session & Message Data Model | `ChatSession`/`ChatMessage` schema | AUTH-009, DB-002 | MVP | S | NOT_STARTED |
| CHATBOT-002 | Knowledge Base Document Model & Ingestion | `KnowledgeBaseDocument` schema + FAQ/policy ingestion | CHATBOT-001 | MVP | M | NOT_STARTED |
| CHATBOT-003 | Embeddings & Retrieval Pipeline (RAG) | `apps/ai` retriever grounding answers in KB docs | CHATBOT-002, SKILLGAP-003 (embeddings infra reuse) | MVP | L | NOT_STARTED |
| CHATBOT-004 | Answer Generation Service | grounded LLM answer generation | CHATBOT-003 | MVP | M | NOT_STARTED |
| CHATBOT-005 | Routing Rules | eligibility-type questions routed to Eligibility Engine, not free-answered | CHATBOT-004, ELIG-010 | MVP | S | NOT_STARTED |
| CHATBOT-006 | Chatbot Frontend Widget | `features/chatbot` widget | CHATBOT-004 | MVP | M | NOT_STARTED |
| CHATBOT-007 | Chatbot Rate Limiting | per-user rate limit on chat endpoint | CHATBOT-001 | MVP | S | NOT_STARTED |
| CHATBOT-008 | Chatbot Evaluation | ≥80% resolution-rate metric per spec §12 | CHATBOT-004 through 006 | MVP | M | NOT_STARTED |

## Phase 21 — Notification System (Wave 9)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| NOTIFY-001 | Notification Data Model & Preferences | schema + per-student preferences | AUTH-001 | MVP | S | NOT_STARTED |
| NOTIFY-002 | In-App Notification Delivery | in-app delivery + read/unread state | NOTIFY-001 | MVP | S | NOT_STARTED |
| NOTIFY-003 | Email Notification Delivery | transactional email delivery | NOTIFY-001 | MVP | M | NOT_STARTED |
| NOTIFY-004 | Event Triggers | consumes `shared/events` (job published, deadline, assessment/interview scheduled) | NOTIFY-002, NOTIFY-003, JOBS-004 | MVP | M | NOT_STARTED |
| NOTIFY-005 | Retry & Delivery Logging | retry policy + delivery log | NOTIFY-002, NOTIFY-003 | MVP | S | NOT_STARTED |
| NOTIFY-006 | Notification Frontend | center + preferences UI | NOTIFY-001, NOTIFY-002 | MVP | S | NOT_STARTED |
| NOTIFY-007 | Notification Test Suite | includes ≥95% delivery metric per spec §12 | NOTIFY-001 through 006 | MVP | S | NOT_STARTED |

## Phase 23 — Student Analytics (Wave 10)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| SANALYTICS-001 | Profile/Skill/Preparation Analytics Aggregation | aggregate across Talent Profile/Skill Gap/Preparation | TALENT-015, SKILLGAP-005, PREP-004 | MVP | M | NOT_STARTED |
| SANALYTICS-002 | Assessment/Interview/Application Analytics | aggregate across DSA-OA/MCQ/Interview/Applications | DSAOA-006, MCQ-004, INTERVIEW-009, APP-003 | MVP | M | NOT_STARTED |
| SANALYTICS-003 | Progress Charts & Historical Trends | trend visualization data | SANALYTICS-001, SANALYTICS-002, READY-004 | MVP | S | NOT_STARTED |
| SANALYTICS-004 | Student Analytics Frontend | `features/analytics` (student) | SANALYTICS-001 through 003 | MVP | M | NOT_STARTED |
| SANALYTICS-005 | Student Analytics Test Suite | coverage | SANALYTICS-001 through 004 | MVP | S | NOT_STARTED |

## Phase 24 — T&P / Institutional Analytics (Wave 10)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| TANALYTICS-001 | Application/Placement/Company Statistics | drive-level aggregate stats | APP-007, COMPANY-001, JOBS-001 | MVP | M | NOT_STARTED |
| TANALYTICS-002 | Skill-Demand & Skill-Gap Institutional Reporting | cross-student aggregation of skill gaps | SKILLGAP-005 (aggregated) | MVP | M | NOT_STARTED |
| TANALYTICS-003 | Branch-Level & Cohort Insights | per-branch/cohort breakdowns | TANALYTICS-001, TANALYTICS-002, PROFILE-001 | MVP | M | NOT_STARTED |
| TANALYTICS-004 | Institutional Dashboard Frontend | `features/admin/analytics` | TANALYTICS-001 through 003 | MVP | M | NOT_STARTED |
| TANALYTICS-005 | Export/Reporting | CSV/PDF export of dashboards | TANALYTICS-004 | OPTIONAL | S | NOT_STARTED — not explicit in `PROJECT_SPECIFICATION.md`; reasonable addition, not required |
| TANALYTICS-006 | Institutional Analytics Test Suite | coverage | TANALYTICS-001 through 005 | MVP | S | NOT_STARTED |

## Phase 25 — Admin / T&P Dashboard (Wave 10, UI integration)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| ADMINUI-001 | Dashboard Shell & Navigation | admin shell + nav | AUTH-011 | MVP | M | NOT_STARTED |
| ADMINUI-002 | Student Management View | read-only per least-privilege default (spec §2.2) | PROFILE-002 | MVP | S | NOT_STARTED |
| ADMINUI-003 | Company/Job/Verification/Applications Navigation Integration | wires COMPANY-004/JOBS-006/EVID-005/APP-006 into the shell | those modules, ADMINUI-001 | MVP | M | NOT_STARTED |
| ADMINUI-004 | Assessments/Interviews Oversight Views | admin-scoped read views | DSAOA/MCQ/INTERVIEW modules | MVP | M | NOT_STARTED |
| ADMINUI-005 | Notifications & Announcements Management | broadcast notifications — not a separate entity beyond `Notification`, per spec | NOTIFY-001, NOTIFY-006 | MVP | S | NOT_STARTED |
| ADMINUI-006 | Analytics Integration | wires TANALYTICS-004 into the shell | TANALYTICS-004 | MVP | S | NOT_STARTED |
| ADMINUI-007 | Audit Log Viewer | wires AUTH-012's AuditLog into the shell | AUTH-012 | MVP | S | NOT_STARTED |
| ADMINUI-008 | Admin Dashboard Test Suite | coverage | ADMINUI-001 through 007 | MVP | M | NOT_STARTED |

## Phase 26 — Student Dashboard (Wave 10, UI integration)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| STUDENTUI-001 | Dashboard Shell & Navigation | student shell + nav | AUTH-011 | MVP | M | NOT_STARTED |
| STUDENTUI-002 | Profile Summary & Completeness Widget | wires TALENT-015 | TALENT-015 | MVP | S | NOT_STARTED |
| STUDENTUI-003 | Upcoming Opportunities & Application Status Widgets | wires DISC-001, APP-005 | DISC-001, APP-005 | MVP | S | NOT_STARTED |
| STUDENTUI-004 | Readiness/Skill-Gap/Preparation-Progress Widgets | wires READY-005, SKILLGAP-006, PREP-005 | those modules | MVP | S | NOT_STARTED |
| STUDENTUI-005 | Upcoming Assessments/Interviews Widget | wires PREP-005, INTERVIEW-009 | those modules | MVP | S | NOT_STARTED |
| STUDENTUI-006 | Notifications & Recommendations Widget | wires NOTIFY-006 | NOTIFY-006 | MVP | S | NOT_STARTED |
| STUDENTUI-007 | Student Dashboard Test Suite | coverage | STUDENTUI-001 through 006 | MVP | M | NOT_STARTED |

## Phase 27 — Security (Wave 11)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| SEC-001 | Authentication Security Hardening | lockout policy, tightened rate limits | AUTH-004 | MVP | M | NOT_STARTED |
| SEC-002 | Authorization/RBAC Audit Pass | verify every route against `ARCHITECTURE.md` §16 | every module with routes | MVP | L | NOT_STARTED |
| SEC-003 | API Input Validation & Sanitization Audit | repo-wide validation review | FOUND-007, every module | MVP | M | NOT_STARTED |
| SEC-004 | File Upload Security Hardening | malware-scan pass across resumes/certs/interview media | FOUND-013, RESUME-001, TALENT-013 | MVP | M | NOT_STARTED |
| SEC-005 | Rate Limiting Rollout | all AI-invoking + external-integration endpoints | JDAI, RESUME, INTERVIEW, CHATBOT, INTEG modules | MVP | M | NOT_STARTED |
| SEC-006 | Secrets Management Audit | verify no secret ever reaches source control/logs | FOUND-005 | MVP | S | NOT_STARTED |
| SEC-007 | Sensitive Data Encryption-at-Rest Pass | resumes/certs/transcripts/academic records | INTERVIEW-004, TALENT-013, RESUME-002 | MVP | M | NOT_STARTED |
| SEC-008 | Privacy Controls | consent flows, data export/delete requests | FOUND-005, INTEG-013 | MVP | M | NOT_STARTED |
| SEC-009 | External Integration Security Review | ToS compliance audit per adapter | INTEG-004 through 008 | MVP | S | NOT_STARTED |
| SEC-010 | AI Security Review | prompt-injection considerations across all AI-input surfaces | JDAI/RESUME/INTERVIEW/CHATBOT AI services | MVP | M | NOT_STARTED |
| SEC-011 | Security Test Suite | cross-student access denial + RBAC boundary probes, repo-wide | SEC-001 through 010 | MVP | L | NOT_STARTED |

## Phase 28 — Observability & Reliability (Wave 11)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| OBS-001 | Application & Error Logging Rollout | consistent logging repo-wide | FOUND-008 | MVP | S | NOT_STARTED |
| OBS-002 | API Monitoring & Health Checks | `/health` per app, uptime checks | DB-001 | MVP | S | NOT_STARTED |
| OBS-003 | AI Request Logging & Latency Tracking | `AIInteractionLog` completeness pass | JDAI-005 | MVP | S | NOT_STARTED |
| OBS-004 | External API Monitoring | sync failures/rate-limit hits visibility | INTEG-012 | MVP | S | NOT_STARTED |
| OBS-005 | Notification Delivery Monitoring | delivery-log visibility | NOTIFY-005 | MVP | S | NOT_STARTED |
| OBS-006 | Database Monitoring | connection/query health visibility | DB-001 | MVP | S | NOT_STARTED |
| OBS-007 | Retry Strategies & Graceful-Failure Audit | repo-wide review of async failure handling | every async-capable module | MVP | M | NOT_STARTED |
| OBS-008 | Alerting | Sentry/Grafana-class stack | OBS-001 through 007 | OPTIONAL | M | NOT_STARTED — full observability stack is an explicit open decision per `ARCHITECTURE.md` §17, not mandated |

## Phase 29 — Testing (Wave 11, consolidation)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| TEST-001 | Backend Unit Test Coverage Audit | close gaps across all `apps/api` modules | every backend module | MVP | M | NOT_STARTED |
| TEST-002 | Frontend Test Coverage Audit | close gaps across all `apps/web` features | every frontend module | MVP | M | NOT_STARTED |
| TEST-003 | API/Integration Test Suite Consolidation | cross-module flow coverage | TEST-001 | MVP | M | NOT_STARTED |
| TEST-004 | Database Integration Tests | migration/repository-level tests | DB-002 | MVP | S | NOT_STARTED |
| TEST-005 | AI Evaluation Suite Consolidation | eligibility/resume/interview/chatbot metrics in one report | ELIG-012, RESUME-012, INTERVIEW-011, CHATBOT-008 | MVP | M | NOT_STARTED |
| TEST-006 | External Integration Contract Test Consolidation | one report across all adapters | INTEG-015 | MVP | S | NOT_STARTED |
| TEST-007 | End-to-End Test Suite | Playwright, full user journeys | FOUND-010, the whole core chain | MVP | L | NOT_STARTED |
| TEST-008 | Security Test Consolidation | one report from SEC-011 | SEC-011 | MVP | M | NOT_STARTED |
| TEST-009 | Performance/Load Testing | load-test the core chain | FOUND-011 | MVP | M | NOT_STARTED |

## Phase 30 — Performance & Cost Optimization (Wave 11)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| PERF-001 | Database Indexing Pass | verify/add indexes repo-wide | DB-002, every entity module | MVP | M | NOT_STARTED |
| PERF-002 | API Response Caching | cache ReadinessScore/AnalyticsSnapshot per `ARCHITECTURE.md` §20 | READY-002, TANALYTICS-001 | MVP | M | NOT_STARTED |
| PERF-003 | Frontend Bundle/Load Optimization | `apps/web` build/load tuning | apps/web build | MVP | S | NOT_STARTED |
| PERF-004 | AI Response Caching & Token Optimization | cache repeat AI calls where safe | shared/ai-client | MVP | M | NOT_STARTED |
| PERF-005 | Model Selection Tuning | cheaper model for simple tasks, per spec §8.2 | apps/ai provider registry | MVP | S | NOT_STARTED |
| PERF-006 | Background/Async Processing for Heavy AI Calls | move slow AI calls off the request path | RESUME-009, INTERVIEW-002 | MVP | M | NOT_STARTED |
| PERF-007 | External API Call Optimization | batch/cache sync results | INTEG-010 | MVP | S | NOT_STARTED |

## Phase 31 — Deployment (Wave 12)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| DEPLOY-001 | Development Environment Finalization | polish local dev setup | FOUND-011 | MVP | S | NOT_STARTED |
| DEPLOY-002 | Staging Environment | pre-production environment | DEPLOY-001 | OPTIONAL | M | NOT_STARTED — not mandated by spec; recommended practice |
| DEPLOY-003 | Frontend Production Deployment | Vercel, per `ARCHITECTURE.md` §17 | FOUND-012 | MVP | S | NOT_STARTED |
| DEPLOY-004 | Backend Production Deployment | Render/AWS, per `ARCHITECTURE.md` §17 | FOUND-012 | MVP | M | NOT_STARTED |
| DEPLOY-005 | AI Service Production Deployment | internal-network-only | FOUND-012 | MVP | M | NOT_STARTED |
| DEPLOY-006 | Database Production Provisioning & Migration Runbook | production Postgres + migration process | DB-002 | MVP | M | NOT_STARTED |
| DEPLOY-007 | File Storage Production Provisioning | S3/cloud provider swap-in for FOUND-013 | FOUND-013 | MVP | M | NOT_STARTED |
| DEPLOY-008 | Environment Variable & Secrets Rollout | production secret store | FOUND-005, SEC-006 | MVP | S | NOT_STARTED |
| DEPLOY-009 | CI/CD Pipeline Completion | add deploy stage to FOUND-012 | FOUND-012, DEPLOY-003 through 007 | MVP | M | NOT_STARTED |
| DEPLOY-010 | Backup Strategy | database/file backup policy | DEPLOY-006 | MVP | S | NOT_STARTED |
| DEPLOY-011 | Rollback Strategy | deploy rollback process | DEPLOY-009 | MVP | S | NOT_STARTED |

## Phase 32 — Documentation & Final Delivery (Wave 12)

| ID | Name | Objective | Dependencies | MVP Tag | Complexity | Status |
|---|---|---|---|---|---|---|
| DOCS-001 | API Documentation | `docs/API.md` | every API module | MVP | M | NOT_STARTED |
| DOCS-002 | Database Documentation | `docs/DATABASE.md` | DB-002, every entity migration | MVP | M | NOT_STARTED |
| DOCS-003 | AI Documentation | `docs/AI_ARCHITECTURE.md` | JDAI/RESUME/SKILLGAP/INTERVIEW/CHATBOT AI services | MVP | M | NOT_STARTED |
| DOCS-004 | Security Documentation | `docs/SECURITY.md` | Phase 27 | MVP | S | NOT_STARTED |
| DOCS-005 | Deployment Documentation | `docs/DEPLOYMENT.md` | Phase 31 | MVP | S | NOT_STARTED |
| DOCS-006 | User Manual (Student) | student-facing guide | STUDENTUI-007 | MVP | M | NOT_STARTED |
| DOCS-007 | Admin Manual (T&P) | T&P-facing guide | ADMINUI-008 | MVP | M | NOT_STARTED |
| DOCS-008 | Developer/Onboarding Documentation | contributor guide | FOUND phase | MVP | S | NOT_STARTED |
| DOCS-009 | Test & Evaluation Report | consolidated results from Phase 29 + spec §12 metrics | TEST-001 through 009 | MVP | M | NOT_STARTED |
| DOCS-010 | Final Project Report & Demo Preparation | capstone deliverable | everything | MVP | L | NOT_STARTED |

---

# DEPENDENCY GRAPH (phase-level)

```
FOUND (Phase 0)
   ↓
DB Foundation (Phase 1)
   ↓
AUTH (Phase 2)
   ↓
PROFILE — student core (Phase 3)
   ↓
┌─────────────────────────────────────────────┐
│ TALENT (Phase 4)  ⇄  EVID-001/002 (from Ph.6)│   ← evidence foundation pulled forward
│                     ⇄  INTEG (Phase 5, soft)  │   ← GitHub evidence is optional-enrichment, not blocking
└─────────────────────────────────────────────┘
   ↓
EVID full workflow (Phase 6, remainder) ─┐
   ↓                                      │ (parallel-safe once EVID-001/002 exist)
COMPANY (Phase 7)                         │
   ↓                                      │
JOBS (Phase 8) ──────────────► JDAI (Phase 9, parallel/optional enhancement)
   ↓
ELIGIBILITY (Phase 10)  ← requires JOBS-002 (manual criteria) + TALENT + EVID
   ↓
┌────────────────────┬───────────────────┐
│ DISCOVERY (Ph.11)   │ APPLICATIONS (Ph.12) │   ← both depend on ELIG + JOBS, can build in parallel
└────────────────────┴───────────────────┘
   ↓
RESUME (Phase 13)  ← requires TALENT (confirmed writeback) + JDAI/JOBS + apps/ai pattern from JDAI
   ↓
SKILL GAP (Phase 14)  ← requires TALENT + JOBS/JDAI
   ↓
┌───────────────────────────────────────────┐
│ QUESTION BANK (Ph.16) → DSA/OA (Ph.17)      │
│                       → MCQ (Ph.18)         │   ← both depend only on QBANK, build in parallel
│ PREPARATION (Ph.15) ← depends on SKILLGAP + │
│                        QBANK (via 16)       │
└───────────────────────────────────────────┘
   ↓
MOCK INTERVIEW (Phase 19)  ← requires RESUME + TALENT + JOBS
   ↓
PLACEMENT READINESS (Phase 22)  ← requires DSA/OA + MCQ + RESUME + INTERVIEW + PREP
   ↓
┌─────────────────────────────────────────────────────────┐
│ CHATBOT (20) · NOTIFY (21) · SANALYTICS (23) · TANALYTICS (24) │  ← all parallel-safe, depend only on
│ ADMINUI (25) · STUDENTUI (26)                                    │    upstream data existing, not on
└─────────────────────────────────────────────────────────┘         each other
   ↓
SECURITY (27) · OBSERVABILITY (28) · TESTING (29) · PERFORMANCE (30)   ← hardening pass, parallel-safe
   ↓
DEPLOYMENT (31)
   ↓
DOCUMENTATION & FINAL DELIVERY (32)
```

**Key reordering vs. the phase numbering (stated once here for clarity):** `EVID-001`/`EVID-002` build *during* Phase 4 (Wave 4), not after Phase 5 as the phase numbers alone would suggest. `JDAI` (Phase 9) is explicitly parallel to / independent of the `ELIGIBILITY` critical path (Phase 10) — see Critical Path below.

---

# IMPLEMENTATION WAVES

## WAVE 1 — Foundation
`FOUND-001` through `FOUND-013`, `DB-001` through `DB-005`.

## WAVE 2 — Identity
`AUTH-001` through `AUTH-013`.

## WAVE 3 — Student Core
`PROFILE-001` through `PROFILE-005`.

## WAVE 4 — Talent Profile
`TALENT-001` through `TALENT-018`, `INTEG-001` through `INTEG-015`, and **`EVID-001`/`EVID-002` pulled forward** from Phase 6 (see dependency-graph note above).

## WAVE 5 — Placement Core
`EVID-003` through `EVID-008` (the remainder of Evidence & Verification), `COMPANY-001` through `COMPANY-005`, `JOBS-001` through `JOBS-009`, `ELIG-001` through `ELIG-012`, `DISC-001` through `DISC-007`, `APP-001` through `APP-008`.

## WAVE 6 — Intelligence
`JDAI-001` through `JDAI-006` (parallel to the rest of Wave 5/6, not blocking), `RESUME-001` through `RESUME-012`, `SKILLGAP-001` through `SKILLGAP-007`.

## WAVE 7 — Preparation
`QBANK-001` through `QBANK-006`, `DSAOA-001` through `DSAOA-009`, `MCQ-001` through `MCQ-006`, `PREP-001` through `PREP-006`.

## WAVE 8 — Interview
`INTERVIEW-001` through `INTERVIEW-013`.

## WAVE 9 — Support
`CHATBOT-001` through `CHATBOT-008`, `NOTIFY-001` through `NOTIFY-007`.

## WAVE 10 — Analytics & Dashboards
`READY-001` through `READY-006`, `SANALYTICS-001` through `SANALYTICS-005`, `TANALYTICS-001` through `TANALYTICS-006`, `ADMINUI-001` through `ADMINUI-008`, `STUDENTUI-001` through `STUDENTUI-007`.

*(Note: `READY-*` is listed under Wave 10 for grouping with Analytics, but functionally completes the MVP core promise chain — see Critical Path. It does not need to wait for `SANALYTICS`/`TANALYTICS`/`ADMINUI`/`STUDENTUI`, which are genuinely independent of it and of each other.)*

## WAVE 11 — Hardening
`SEC-001` through `SEC-011`, `OBS-001` through `OBS-008`, `TEST-001` through `TEST-009`, `PERF-001` through `PERF-007`.

## WAVE 12 — Deployment
`DEPLOY-001` through `DEPLOY-011`, `DOCS-001` through `DOCS-010`.

---

# PARALLEL DEVELOPMENT OPPORTUNITIES

Once an API contract is defined (even before the backend module is fully implemented), frontend work can proceed against a mocked/stubbed response matching that contract — this is the general pattern; specific safe pairings:

```
JOBS-001..005 (backend)  ↘
                           → JOBS-006/007 (frontend) — once the API shape is agreed, not necessarily fully implemented
COMPANY-003 (backend)    ↗

ELIG-001..006 (backend)  ↘
                           → ELIG-011 (frontend) — report layout can be built against the spec's Appendix A.3 example shape early

DISC (Phase 11)  ⇄  APP (Phase 12)  — genuinely independent of each other, both depending only on JOBS+ELIG

DSAOA (Phase 17)  ⇄  MCQ (Phase 18)  — independent siblings under QBANK, no shared state between them

CHATBOT (20)  ⇄  NOTIFY (21)  ⇄  SANALYTICS (23)  ⇄  TANALYTICS (24)  — four independent tracks once
    their individual upstream dependencies exist; a 4-person team could run one person per track

SEC (27)  ⇄  OBS (28)  ⇄  PERF (30)  — hardening passes touch different concerns and can run concurrently,
    though SEC-002's RBAC audit benefits from happening before PERF work that might add caching layers
    a careless cache could accidentally bypass an auth check on

TALENT-002/003/005/007/009/011/013 (the seven Talent Profile categories) — each category is independent
    of the others once TALENT-001 (orchestrator) and EVID-001/002 (evidence foundation) exist; a 4-person
    team could plausibly split these across people
```

**General rule:** within any Wave, modules that don't appear in each other's `Dependencies` field can be built in parallel by different people. Modules that *do* depend on each other within a wave are typically small enough (see Complexity ratings) that the dependency chain is still fast to walk sequentially if only one person is available.

---

# CRITICAL PATH

The minimum module sequence for a working, demoable, end-to-end MVP — the promise chain from `PROJECT_SPECIFICATION.md` §1.6: **opportunity → eligibility → profile → prep → resume → assessment → interview → readiness**. This deliberately excludes JD Analyzer (Phase 9, optional enhancement), the full external-integration suite beyond a minimal connection, the full Evidence review workflow beyond the basic model, Chatbot, Notifications beyond a minimal trigger, full Security/Observability/Performance hardening, and Documentation/Production-Deployment — all of those matter for a *complete* MVP per spec §14.1, but are not required to prove the core loop works.

```
CRITICAL PATH:

FOUND-001,002,003,005,006,007,008,010,011,013
  → DB-001,002,003,004,005
  → AUTH-001,002,003,004,009,010,011
  → PROFILE-001,002,003,004
  → TALENT-001,003,005 (+016 frontend)  [minimal: skills + projects, not the full 18-module set]
  → COMPANY-001,004
  → JOBS-001,002,004,006,007
  → ELIG-001,002,005,010,011  [hard-criteria path only; skip 003/004/006/007/008/009/012 for the minimal demo]
  → DISC-001,003
  → APP-001,003,005
  → RESUME-001,002,009,010,011  [generation-from-profile path; skip upload/parsing 003-008 for the minimal demo]
  → SKILLGAP-001,002,004,005,006  [simplified matching acceptable; full embeddings (003) is a quality upgrade]
  → QBANK-001,002,005
  → DSAOA-001,002,004,005  [non-code evaluation path; full sandboxed execution (003) is a quality upgrade]
  → MCQ-001,003,004
  → PREP-001,003,005
  → INTERVIEW-001,002,004,006,008,012  [text-only; skip voice 005 and calibration harness 011 for the demo]
  → READY-001,002,005
  → STUDENTUI-001..007
  → ADMINUI-001,003
  → NOTIFY-001,002,004  [minimal: job-published notification only]
  → DEPLOY-001  [dev/demo environment is sufficient for "working end-to-end"; production hardening is not required for this definition]
```

Everything else in this roadmap either strengthens something on this path (e.g., `ELIG-003/004` add evidence-aware and soft-skill matching on top of the hard-criteria path already on the critical path) or is genuinely independent support/hardening work.

---

# MVP vs POST-MVP vs FUTURE — SUMMARY

Per-module tags are set throughout this document; module counts below are approximate (subject to the final count once every card/row is tallied) and intended as a planning-level summary, not a precise audit:

- **MVP:** the overwhelming majority of modules across Phases 0–19, 22, 23–32, and the manual-entry baseline of every Phase 5 integration — this is what `PROJECT_SPECIFICATION.md` §14.1 defines as MVP scope.
- **POST-MVP:** automated sync for LeetCode/CodeChef/HackerRank (`INTEG-006/007/008`'s auto-sync half), voice interviews (`INTERVIEW-005`), staging environment (`DEPLOY-002`), export/reporting (`TANALYTICS-005`).
- **OPTIONAL:** email/OTP verification (`AUTH-008`), saved jobs (`DISC-005`), trusted-source auto-verification rules (`EVID-004`), full alerting stack (`OBS-008`) — reasonable additions that don't block MVP and aren't explicitly required by the spec.
- **FUTURE (no modules created):** Codeforces/Kaggle/HackerEarth/Dev.to adapters, live LinkedIn API sync, automated/algorithmic evidence verification (forensic certificate checks — the "Advanced Verification Layer," spec §5.16), AI assessment proctoring, predictive analytics/skill-demand forecasting, salary/career-path recommendation, multi-agent AI architecture, cross-college network, direct recruiter access, campus skill heatmaps — all per `PROJECT_SPECIFICATION.md` §14.2, none scoped here as buildable modules.

---

# DEFINITION OF DONE

A module is **not** complete merely because code exists for it. A module status only moves to `DONE` when **all** of the following hold:

1. **Implementation exists** — matching the module's Scope, nothing from Out of Scope leaked in.
2. **Validation exists** — input validation at every boundary the module owns (per `ARCHITECTURE.md` §16 patterns).
3. **Error handling exists** — failure states are explicit (per spec §13's edge cases), never silent.
4. **Tests exist and pass** — matching the module's Tests field, including any formal spec §12 metric the module is responsible for.
5. **Security requirements are satisfied** — RBAC/self-scoping enforced where the module touches user data, per the module's Security field.
6. **API contract is documented** — at minimum in code (typed request/response via `packages/contracts`), formally in `docs/API.md` once Phase 32 begins.
7. **Frontend is integrated**, if the module has a Frontend field marked non-N/A — a backend-only module without its promised UI is not done.
8. **Database changes are complete**, if applicable — migration merged, indexed per `ARCHITECTURE.md` §13, seed data present if the module needs it to be usable.
9. **Edge cases are handled** — every edge case from `PROJECT_SPECIFICATION.md` §13 that applies to this module is covered by a test or an explicit design note for why it doesn't apply.
10. **Acceptance Criteria pass** — the module's own stated criteria, verified, not assumed.
11. **No known critical issues remain** — open bugs affecting correctness or security block `DONE`; cosmetic/minor issues may be tracked separately without blocking.
12. **Module boundary respected** — no deep import into another module's internals, no direct cross-module table access, no AI SDK call outside `apps/ai`'s `providers/` (per `CLAUDE.md` §2) — verified at minimum by lint (`FOUND-003`), ideally by review.

---

# PROGRESS TRACKING

This document **is** the tracker — there is no separate system to keep in sync.

- Update a module's `Status` field in place: `NOT_STARTED` → `IN_PROGRESS` → (`BLOCKED` if applicable) → `DONE`, using the Definition of Done above as the gate for `DONE`.
- Reference modules by ID in commits and PRs, per `CLAUDE.md` §10's Conventional Commits rule — e.g. `feat(AUTH-004): implement login and session issuance`. This makes the module ID a durable link between this roadmap, the git history, and any future conversation ("implement `TALENT-007`" is fully specified by this document plus the two documents it's built on).
- When a module's real implementation reveals its card was wrong (missing a dependency, wrong complexity estimate, scope that should split further), **edit the card in place** and note the change — this roadmap is a living document, not a frozen contract.
- Before starting a Wave's work, confirm every module in the *previous* wave that this wave depends on is `DONE`, not just `IN_PROGRESS` — the dependency graph is the source of truth for sequencing, not the phase numbers.
- The condensed-index phases (20–21, 23–32) get promoted to full module cards at the start of their wave — treat "expand to full card" as the first task when a condensed-index wave begins, before implementation starts on its modules.

---

*End of Implementation Roadmap draft v1.0. No application code, database schema, or UI components have been created — every module above remains `NOT_STARTED`. Next step (pending user approval): begin implementation, starting with `FOUND-001`, or revisit/adjust any module card first if something here doesn't match your intent.*
