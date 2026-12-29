# PLACIVO — System & Repository Architecture

**Status:** Draft v1.0 — Phase 2 deliverable, built on `docs/PROJECT_SPECIFICATION.md` (v1.1), which remains the source of truth for *what* the system must do. This document defines *how the codebase is organized* to build it: repository layout, module boundaries, dependency rules, and naming conventions.

**Scope of this phase:** architecture and file organization only. No business logic, no database implementation, no application code has been written. The repository tree in §3 is a **plan**, not yet created on disk — actual scaffolding happens in the phase that follows this document's approval. This intentionally mirrors the instruction not to "randomly create files": every folder below exists here as a documented decision first.

**Legend:** the same **[SOURCE]** / **[ASSUMPTION]** / **[DESIGN DECISION]** / **[OPEN QUESTION]** legend from `PROJECT_SPECIFICATION.md` applies here. Nearly everything in this document is a **[DESIGN DECISION]**, since the proposal specifies *what* Placivo does but not *how the repository is organized* — that is this document's job. Individual tags are used only where a decision is non-obvious or has a real alternative worth flagging.

---

## 1. Architecture Overview

Placivo is built as:

- **A monorepo** (§2) containing three deployable applications — a Next.js web frontend, a Node/Express backend, and a Python/FastAPI AI service — plus shared packages, docs, and infrastructure config.
- **A modular monolith backend** (§6) — one deployable API process, internally partitioned into strict domain modules with enforced boundaries, so the system is simple to build and operate now, but individual modules can be extracted into standalone services later without a rewrite.
- **A separated AI service** (§7) — Python from day one, not because of scale, but because the AI/NLP ecosystem (LLM SDKs, embeddings, PDF/resume parsing, RAG tooling) is materially stronger in Python than Node, per `PROJECT_SPECIFICATION.md` §15.2.
- **A feature-oriented frontend** (§5) — organized by student/admin domain (profile, jobs, eligibility, interviews...) rather than by generic file type (components/hooks/utils dumped together).
- **A generic, adapter-based external integration layer** (§9) so GitHub/LinkedIn/LeetCode/CodeChef/HackerRank (and future platforms) share one interface instead of five copies of similar logic.
- **A centralized evidence/verification system** (§10) so "is this claim trustworthy" is answered in one place, not reimplemented per profile category.

Every design choice below traces back to a requirement in `PROJECT_SPECIFICATION.md`; where the spec left a technology or structural choice open, this document makes and justifies the call.

---

## 2. Architecture Diagram

```
                                   ┌─────────────────────────┐
                                   │        Students          │
                                   │      T&P Admins          │
                                   └────────────┬─────────────┘
                                                │ HTTPS
                                    ┌───────────▼────────────┐
                                    │   apps/web (Next.js)    │
                                    │  Student + Admin portal │
                                    └───────────┬────────────┘
                                                │ REST (typed via packages/contracts)
                                    ┌───────────▼─────────────────────────────┐
                                    │        apps/api (Node/Express)          │
                                    │        modular monolith backend         │
                                    │  ┌────────────────────────────────┐     │
                                    │  │ auth · users · students          │     │
                                    │  │ talent-profile (+ submodules)    │     │
                                    │  │ external-profiles (+ adapters)   │     │
                                    │  │ evidence · resumes                │     │
                                    │  │ companies · jobs · eligibility    │     │
                                    │  │ applications · skill-gap           │     │
                                    │  │ preparation · questions            │     │
                                    │  │ interviews · chatbot                │    │
                                    │  │ notifications · analytics · readiness│  │
                                    │  │ audit                              │    │
                                    │  └───────────────┬────────────────┘     │
                                    └──────┬────────────┼─────────────┬───────┘
                                          │            │             │
                          ┌───────────────▼──┐   ┌─────▼──────┐   ┌──▼───────────────┐
                          │  PostgreSQL (DB)  │   │ File Storage│   │  apps/ai (Python) │
                          │  one DB, module-   │   │  abstraction│   │  FastAPI AI layer │
                          │  owned tables      │   │ (S3/local)  │   │                    │
                          └────────────────────┘   └─────────────┘   │  providers/ ──────►│──► LLM Provider (Anthropic/…)
                                                                     │  prompts/          │
                                                                     │  embeddings/ RAG    │
                                                                     │  evaluation/        │
                                                                     └──────────┬─────────┘
                                                                                │
                                                                    ┌───────────▼────────────┐
                                                                    │  External Provider APIs │
                                                                    │  GitHub / LinkedIn /     │
                                                                    │  LeetCode / CodeChef /   │
                                                                    │  HackerRank / (future)   │
                                                                    │  — accessed only via     │
                                                                    │  apps/api's adapters/    │
                                                                    └──────────────────────────┘
```

**Key rule visible in this diagram:** the frontend never talks to the database, the AI service, or external provider APIs directly. Everything flows through `apps/api`, which is the single authorization and orchestration boundary. This is what makes RBAC, eligibility determinism, and evidence/verification enforceable in one place instead of scattered across clients.

---

## 3. Complete Repository Tree

```
placivo/
│
├── apps/
│   ├── web/                          # Next.js frontend — Student + T&P/Admin portals
│   ├── api/                          # Node/Express modular-monolith backend
│   └── ai/                           # Python/FastAPI AI service
│
├── packages/
│   ├── contracts/                    # Shared TS request/response DTO types (web ↔ api)
│   ├── validation-schemas/           # Shared Zod schemas — single source of truth for request/response shape
│   ├── enums-constants/              # Shared enums (Role, VerificationStatus, DataSource, JobStatus, …) + constants
│   ├── error-definitions/            # Shared error classes/codes + HTTP status mapping
│   ├── ui/                           # Shared React design-system components (apps/web only)
│   └── config/                       # Shared eslint/tsconfig/prettier base configs
│
├── docs/
│   ├── PROJECT_SPECIFICATION.md      # done (Phase 1)
│   ├── ARCHITECTURE.md               # this document (Phase 2)
│   ├── DATABASE.md                   # planned — Phase 3 (schema/migrations design)
│   ├── API.md                        # planned — Phase 4+ (endpoint-by-endpoint contract doc)
│   ├── AI_ARCHITECTURE.md            # planned — expands §7 of this doc when AI modules are built
│   ├── SECURITY.md                   # planned — expands §11 of this doc
│   ├── TESTING.md                    # planned — expands §14 of this doc
│   ├── DEPLOYMENT.md                 # planned — expands §17 of this doc
│   ├── INTEGRATIONS.md               # planned — expands §9 of this doc per-platform
│   ├── FILE_STORAGE.md               # planned — expands §12 of this doc
│   ├── USER_FLOWS/                   # planned — per-role flow diagrams beyond spec §6
│   └── DECISIONS/                    # planned — one ADR file per significant decision (see §21)
│
├── infrastructure/
│   ├── docker/                       # Dockerfiles per app + docker-compose for local dev
│   ├── ci/                           # CI pipeline definitions (lint/test/build/deploy, path-filtered per app)
│   └── env/                          # per-environment env var templates (no secrets committed)
│
├── scripts/                          # repo-wide dev scripts (bootstrap, db reset, codegen, etc.)
│
├── tests/                            # cross-cutting tests only — see §14: e2e, security, external-integration-contract
│   ├── e2e/
│   ├── security/
│   └── integration-contracts/
│
├── .env.example
├── .gitignore
├── CLAUDE.md
├── README.md
└── package.json                      # root workspace manifest (pnpm workspaces + Turborepo)
```

**Nothing under `apps/*/src` or `packages/*/src` is created yet.** The internal structure of each app is specified in §5–§10 below so that when scaffolding begins, every file has a predetermined home.

---

## 4. Explanation of Every Major Top-Level Folder

| Folder | Purpose | Why it exists at this level |
|---|---|---|
| `apps/` | The three deployable applications | Monorepo convention (Turborepo/Nx-style); keeps deployable units separate from shared code |
| `packages/` | Code genuinely shared between ≥2 apps | Prevents duplication of types/validation/errors between web and api; explicitly excludes business logic (§13) |
| `docs/` | All specification and architecture documentation | Single place for the project's "why," versioned alongside the code it describes |
| `infrastructure/` | Deployment/CI/local-dev environment definitions | Kept separate from application code so infra changes don't churn app history and vice versa |
| `scripts/` | One-off or repeated dev-workflow scripts | Avoids scattering ad hoc scripts inside individual apps |
| `tests/` | Only tests that *cross* app boundaries | Domain-level tests live next to their code (§14); this folder is deliberately small |
| `CLAUDE.md` | Permanent development rules for AI-assisted work on this repo | Root-level so it's the first thing read in any session (§22 of this doc is its source) |
| `README.md` | Human onboarding: what the project is, how to run it | Standard convention |
| `package.json` (root) | Workspace definition, shared scripts (`turbo run build`, etc.) | Required by the monorepo tooling (§2) |

---

## 5. Monorepo Decision

**Decision: monorepo**, using **pnpm workspaces + Turborepo** for the JavaScript/TypeScript apps (`web`, `api`) and packages, with `apps/ai` as a self-contained Python project (its own `pyproject.toml`) orchestrated through root-level scripts rather than forced into the JS build graph.

**Why monorepo:**
1. **Shared contracts.** `apps/web` and `apps/api` exchange a large, evolving surface (job objects, eligibility results, the entire Talent Profile shape). A monorepo lets `packages/contracts` and `packages/validation-schemas` be the single source of truth, with both apps importing the same types at compile time — a schema change breaks the build immediately instead of failing silently at runtime across repos.
2. **Atomic changes.** Many features touch three layers at once (e.g., adding a new profile field touches `apps/web` form + `apps/api` schema/route + `packages/validation-schemas`). One PR, one commit history, one review — not three repos with version-pinning drift.
3. **Small team.** This is a 4-person capstone team, not a multi-team org. The main argument *against* a monorepo (independent teams needing independent release cadences and CODEOWNERS boundaries) doesn't apply here.
4. **Single spec, single architecture doc.** `docs/PROJECT_SPECIFICATION.md` and this document already describe the whole system as one product; splitting the code across repos would fight that framing for no operational benefit at this scale.

**Trade-off accepted:** the repo is polyglot (TypeScript + Python), so there are genuinely two toolchains. This is mitigated by keeping `apps/ai` fully self-contained (its own dependency manager, its own test runner, its own Dockerfile) and never trying to make Turborepo orchestrate Python — it's included in the monorepo for co-location and shared versioning/CI, not because the JS tooling manages it.

---

## 6. Backend: Modular Monolith — Why, What Could Split, How Coupling Is Prevented

### 6.1 Why a modular monolith (not microservices) for `apps/api`

- **Team size and timeline.** Four students building a capstone in one academic cycle cannot absorb microservices' operational tax — service discovery, distributed tracing, per-service CI/CD, network-call failure handling for what would otherwise be a function call.
- **Data shape.** Per `PROJECT_SPECIFICATION.md` §15.1, the domain is highly relational (Student ↔ Job ↔ Application ↔ EligibilityResult ↔ Evidence). A microservices split here would immediately require distributed transactions or sagas for operations that are trivial single-DB transactions today (e.g., creating an Application and triggering a Notification).
- **Deployment simplicity.** One process to build, test, deploy, and demo. This matters concretely for a capstone project with grading/demo deadlines.
- **The seams already exist.** Because `PROJECT_SPECIFICATION.md` §5 defines clean module boundaries (Eligibility Engine, Resume Builder, Skill Gap Analyzer, etc.) as *conceptual* services already, encoding those same boundaries as strict in-process module boundaries costs little now and pays off directly if extraction is ever needed.

### 6.2 Modules that are realistic future extraction candidates

| Module | Why it's a plausible future service | Trigger to extract |
|---|---|---|
| `external-profiles` (sync workers) | I/O-bound, scheduled/background work with a completely different load profile from request/response API traffic; rate-limit handling per third party benefits from independent scaling/backoff | Sync volume grows enough that it competes with API request latency |
| `notifications` | High fan-out, naturally async, benefits from a queue-based worker model | Notification volume or delivery-channel complexity (SMS, push, multi-provider email) grows |
| `interviews` | Potentially heavy compute (speech-to-text, real-time streaming) if voice interviews become a hard requirement | Voice/real-time interview support is confirmed as in-scope (currently optional per spec §17 open question 10) |
| `analytics` | Read-heavy, aggregate-heavy, benefits from read replicas or a dedicated reporting store, independent of the transactional write path | Institutional dashboards need near-real-time aggregation at a scale the primary DB shouldn't absorb |

`apps/ai` is **already** a separate service from day one — not listed above because it isn't a "future" candidate, it's a present one, split by *language/runtime fit* rather than by scale (§1, §7).

### 6.3 How tight coupling is prevented

1. **Public-interface-only imports.** Every module exposes exactly one `index.ts` barrel file containing its public service interface. Other modules may only import that barrel — never a module's `*.repository.ts`, `*.schema.ts`, or internal files directly. This is enforced with a lint boundary rule (`dependency-cruiser` or an ESLint `no-restricted-imports` rule scoped to `modules/*/`), not just convention.
2. **No cross-module table access.** A module's repository is the *only* code allowed to query that module's own tables. If the Eligibility module needs Job data, it calls `jobsService.getJobRequirement(jobId)` — it never runs a SQL join across module-owned tables in application code. (The database itself may still have FKs for referential integrity — the boundary is at the code layer, not the schema layer.)
3. **Domain events for fan-out, not direct calls.** Where one action should trigger effects in modules that don't need a synchronous answer (e.g., "JobPublished" → Notifications should alert matching students), the producing module emits a domain event through an in-process event bus (`shared/events`) rather than calling the consumer module's service directly. This is the seam that becomes a real message queue if a module is later extracted — no producer code changes when that happens.
4. **Shared code only in designated places.** Anything genuinely shared lives in `packages/*` or `apps/api/src/shared/*` — never copy-pasted between modules, and never imported directly from one module's internals into another's.

---

## 7. Frontend Architecture (`apps/web`)

Organized by **feature/domain**, not by generic file type. Route composition (`app/`) is kept thin; the real logic lives in `features/`.

```
apps/web/
├── app/                                   # Next.js App Router — routing & page composition ONLY
│   ├── (auth)/                            # login, signup
│   ├── (student)/                         # Student portal route group
│   │   ├── dashboard/
│   │   ├── profile/
│   │   │   ├── academic/
│   │   │   ├── skills/
│   │   │   ├── projects/
│   │   │   ├── github/
│   │   │   ├── linkedin/
│   │   │   ├── coding-platforms/
│   │   │   ├── certifications/
│   │   │   ├── hackathons/
│   │   │   ├── open-source/
│   │   │   ├── experience/
│   │   │   └── resumes/
│   │   ├── jobs/
│   │   ├── eligibility/
│   │   ├── applications/
│   │   ├── preparation/
│   │   │   ├── dsa/
│   │   │   ├── mcqs/
│   │   │   └── roadmap/
│   │   ├── interviews/
│   │   ├── chatbot/
│   │   ├── notifications/
│   │   ├── analytics/
│   │   └── readiness/
│   └── (admin)/                           # T&P/Admin portal route group
│       ├── dashboard/
│       ├── students/
│       ├── companies/
│       ├── jobs/
│       ├── eligibility/
│       ├── applications/
│       ├── drives/
│       ├── analytics/
│       ├── verification/
│       ├── announcements/
│       └── notifications/
│
├── features/                              # domain logic — components, hooks, API clients per feature
│   ├── auth/
│   ├── student-profile/
│   │   ├── academic/
│   │   ├── skills/
│   │   ├── projects/
│   │   ├── external-profiles/             # shared client logic for github/linkedin/coding-platforms
│   │   ├── certifications/
│   │   ├── hackathons/
│   │   ├── open-source/
│   │   ├── experience/
│   │   └── resumes/
│   ├── jobs/
│   ├── eligibility/
│   ├── applications/
│   ├── preparation/
│   ├── interviews/
│   ├── chatbot/
│   ├── notifications/
│   ├── analytics/
│   ├── readiness/
│   └── admin/
│       ├── students/
│       ├── companies/
│       ├── jobs/
│       ├── drives/
│       ├── verification/
│       └── announcements/
│
├── components/                            # ONLY truly generic, domain-agnostic UI (Button, Modal, DataTable…)
├── lib/                                   # framework glue: api-client base, auth/session helpers, query-client config
├── hooks/                                 # generic cross-feature hooks (useDebounce, useMediaQuery…) — not domain hooks
├── styles/
├── public/
├── middleware.ts                          # route-group auth/role guarding
├── next.config.js
├── tsconfig.json
└── package.json
```

Each `features/<domain>/` folder follows the same internal shape:
```
features/<domain>/
├── components/
├── hooks/
├── api.ts            # typed calls to apps/api, using packages/contracts
├── types.ts          # feature-local types not worth promoting to packages/contracts
└── __tests__/
```

**Rule:** `app/` pages *compose* `features/*` — they don't contain business/display logic themselves. `components/` only holds UI with zero domain knowledge (a `DataTable` doesn't know what a "Job" is). If a component needs to know about Jobs, EligibilityResults, or Skills, it belongs in the relevant `features/` folder, not `components/`.

This directly supports the student/admin functionality list in the Phase 2 brief: every named area (academic, skills, GitHub, LinkedIn, coding platforms, certifications, hackathons, open source, experience, resumes, jobs, eligibility, applications, preparation, assessments, interviews, chatbot, notifications, analytics, readiness on the student side; students, companies, jobs, eligibility, applications, drives, analytics, verification, announcements, notifications on the admin side) has an explicit, named home in both `app/` and `features/`.

---

## 8. Backend Domain Architecture (`apps/api`)

```
apps/api/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/                         # Super Admin / T&P Admin identity management
│   │   ├── students/                      # core Student identity + academic summary (fast eligibility fields)
│   │   ├── talent-profile/                # orchestrator/aggregate — composes the submodules below
│   │   │   ├── academic/                  # SemesterRecord, PriorEducationRecord, BacklogRecord
│   │   │   ├── skills/
│   │   │   ├── projects/
│   │   │   ├── certifications/
│   │   │   ├── hackathons/
│   │   │   ├── open-source/
│   │   │   ├── experience/
│   │   │   └── completeness/              # Profile Completeness scoring
│   │   ├── external-profiles/             # generic ExternalPlatformProfile module
│   │   │   ├── adapters/
│   │   │   │   ├── github/
│   │   │   │   ├── linkedin/
│   │   │   │   ├── leetcode/
│   │   │   │   ├── codechef/
│   │   │   │   └── hackerrank/
│   │   │   └── sync/                      # sync scheduler/orchestration
│   │   ├── evidence/                      # cross-cutting claim → evidence → verificationStatus + T&P review queue
│   │   ├── resumes/
│   │   ├── companies/
│   │   ├── jobs/
│   │   ├── eligibility/
│   │   ├── applications/
│   │   ├── skill-gap/
│   │   ├── preparation/                   # roadmap orchestration (composes skill-gap + questions)
│   │   ├── questions/                     # DSA/OA + MCQ bank, PracticeSession/PracticeAttempt/MCQAttempt
│   │   ├── interviews/
│   │   ├── chatbot/
│   │   ├── notifications/
│   │   ├── analytics/                     # includes readiness — see §8.2 rationale
│   │   └── audit/                         # AuditLog + AIInteractionLog
│   │
│   ├── shared/                            # app-local shared kernel (not packages/ — runtime-specific)
│   │   ├── middleware/                    # auth, rbac, rate-limit, validate, error-handler
│   │   ├── database/                      # db client/pool, transaction helper
│   │   ├── events/                        # in-process domain-event bus
│   │   ├── storage/                       # file storage abstraction client (§12)
│   │   ├── ai-client/                     # the ONLY way any module calls apps/ai
│   │   └── config/
│   │
│   ├── app.ts                             # express app wiring — mounts module routers
│   └── server.ts                          # process entrypoint
│
├── migrations/                            # global-ordered, module-scoped filenames (§13)
├── seeds/                                 # fixture data, one file per domain
├── test/                                  # integration/API tests spanning modules
├── package.json
└── tsconfig.json
```

Each `modules/<domain>/` follows the same internal shape:
```
modules/<domain>/
├── <domain>.routes.ts        # HTTP layer — parses request, calls service, formats response. No business logic.
├── <domain>.service.ts       # business logic — the ONLY part other modules may call (via index.ts)
├── <domain>.repository.ts    # data access — the ONLY code that queries this module's own tables
├── <domain>.schema.ts        # Zod validation (may import from packages/validation-schemas)
├── <domain>.types.ts
├── index.ts                  # barrel — exports ONLY the intended public service interface
└── __tests__/
    ├── <domain>.service.test.ts
    └── <domain>.repository.test.ts
```

### 8.1 Domain classification (module / submodule / shared / adapter)

Per the Phase 2 brief's candidate list, here is the explicit classification and rationale:

| Candidate | Classification | Rationale |
|---|---|---|
| `auth` | Domain module | Owns User identity, sessions, tokens — used by every other module via `rbac` middleware |
| `users` | Domain module | Super Admin/T&P Admin account lifecycle — distinct from `students` (different role, different lifecycle) |
| `students` | Domain module | Owns core identity + the fast-lookup academic snapshot (branch/CGPA/backlogs/gradYear) used directly by Eligibility |
| `academic` | **Submodule of `talent-profile`** | Detailed multi-semester history is profile *content*, not a separate bounded context — it has no independent lifecycle apart from the student's profile |
| `skills` | **Submodule of `talent-profile`** | Same reasoning; also the primary consumer of `evidence` |
| `projects` | **Submodule of `talent-profile`** | Same reasoning |
| `talent-profile` | Domain module (**orchestrator**) | Owns no tables of its own beyond `ProfileCompletenessScore`; assembles the full profile by calling its submodules' service interfaces — this is what `eligibility`, `resumes`, and `skill-gap` actually depend on |
| `external-profiles` | Domain module | Owns the generic `ExternalPlatformProfile` table and the sync orchestration — genuinely a distinct bounded context (third-party integration lifecycle, not profile *content* per se) |
| `github` / `linkedin` / `coding-platforms` (leetcode/codechef/hackerrank) | **Integration adapters**, not modules | Each implements the shared `ExternalProfileAdapter` interface (§9); none owns a table or a public service interface of its own — they are called only by `external-profiles` |
| `certifications` | **Submodule of `talent-profile`** | Profile content; verification lifecycle is delegated to `evidence`, not owned here |
| `hackathons` | **Submodule of `talent-profile`** | Same reasoning |
| `open-source` | **Submodule of `talent-profile`** | Same reasoning |
| `experience` | **Submodule of `talent-profile`** | Same reasoning |
| `resumes` | Domain module | Large enough lifecycle (upload/parse/generate/version/ATS-score) to warrant a standalone module; consumed by `talent-profile` (for confirmed-extraction writeback) and by `apps/ai` (for generation) — see §11 |
| `companies` | Domain module | Independent lifecycle, owned by T&P Admin |
| `jobs` | Domain module | Independent lifecycle, versioning, publish workflow |
| `eligibility` | Domain module | Deterministic rule engine + override log — must stay isolated per the spec's binding AI-governance rule (spec §7) |
| `applications` | Domain module | Independent lifecycle (submitted → outcome) |
| `skill-gap` | Domain module | Distinct computation over `talent-profile` + `jobs` data, feeding `preparation` and `analytics` |
| `preparation` | Domain module (**orchestrator**) | Composes `skill-gap` + `questions` into a roadmap; owns no practice content itself |
| `questions` | Domain module | Owns the DSA/OA/MCQ content bank and attempt records — covers what the brief lists separately as "assessments" (see note below) |
| `interviews` | Domain module | Independent lifecycle, sensitive data (transcripts), future extraction candidate |
| `chatbot` | Domain module | Independent lifecycle (sessions/messages), delegates all generation to `apps/ai` |
| `notifications` | Domain module | Independent lifecycle, future extraction candidate |
| `analytics` | Domain module | Owns `AnalyticsSnapshot` and, per the note below, `ReadinessScore` |
| `readiness` | **Submodule of `analytics`** | Per `PROJECT_SPECIFICATION.md` §5.14, the Placement Readiness Index and institutional analytics were already specified together as one module; keeping them together avoids a second module that would just re-read every other module's outputs a second time |
| `verification` | **Folded into `evidence`** | The brief's "verification" and the spec's evidence/verification model (§5.15, §7) are the same concept; a separate `verification` module would duplicate `evidence`'s reason for existing |
| `audit` | Domain module | Owns `AuditLog` (admin/security actions) and `AIInteractionLog` (written via `shared/ai-client`, see §7.4) |

**Note on "assessments":** the brief lists `assessments` alongside `questions` and `interviews`. Per `PROJECT_SPECIFICATION.md`, DSA/OA/MCQ practice attempts (`PracticeSession`/`PracticeAttempt`/`MCQAttempt`) are already owned by the `questions` module — there is no separate "assessment" concept beyond that in the spec. No standalone `assessments` module is created; this avoids inventing a boundary the spec doesn't require.

---

## 9. External Profile Integration Architecture

**Problem being solved:** GitHub, LinkedIn, LeetCode, CodeChef, and HackerRank must not each get their own bespoke fetch/parse/store logic scattered through the codebase — that produces five near-duplicate implementations that drift apart and make adding platform #6 expensive.

**Design: adapter pattern behind one interface, owned entirely by the `external-profiles` module.**

```
Student connects/enters a platform
              ↓
   external-profiles.service          (never talks to a provider directly)
              ↓
   ExternalProfileAdapter interface   (the ONLY thing the service depends on)
              ↓
   ┌──────────┬──────────┬──────────┬───────────┬────────────┐
   │  github   │ linkedin  │ leetcode │ codechef  │ hackerrank │   ← one file each, all implement the same interface
   └──────────┴──────────┴──────────┴───────────┴────────────┘
              ↓
   NormalizedExternalProfile           (one common shape, regardless of provider)
              ↓
   ExternalPlatformProfile row          (persisted by external-profiles.repository)
              ↓
   talent-profile / skill-gap / resumes  (read it as evidence — never call an adapter directly)
```

**The interface (conceptual — no implementation yet):**
```
interface ExternalProfileAdapter {
  platform: PlatformId;                                   // 'github' | 'linkedin' | 'leetcode' | ...
  capabilities: {
    supportsAutoSync: boolean;                             // false ⇒ manual-entry-only platform (e.g., LinkedIn in MVP)
    rateLimit?: RateLimitPolicy;
  };
  validateIdentifier(usernameOrUrl: string): ValidationResult;
  fetchProfile(identifier: string): Promise<RawProviderProfile>;   // provider-specific shape; throws NotSupported if manual-only
  normalize(raw: RawProviderProfile): NormalizedExternalProfile;   // maps to the one common shape below
}

// The one shape every consumer of external-profile data actually sees:
NormalizedExternalProfile {
  platform, username, profileUrl,
  statistics: { rating?, rank?, solvedCount?, contributionCount?, languages?: string[], ... },  // common buckets
  achievements: [...],
  lastSyncedAt, source, verificationStatus
}
```

**Why this solves the stated problem:**
- The `external-profiles.service` layer, the sync scheduler, the database schema, and every consuming module (`talent-profile`, `skill-gap`, `resumes`) only ever see `NormalizedExternalProfile` / `ExternalPlatformProfile` rows. None of them know GitHub's API shape differs from LeetCode's.
- **Adding Codeforces, Kaggle, HackerEarth, or Dev.to later means writing one new adapter file that implements the interface and registering it in an adapter registry map** — zero changes to the service layer, the sync scheduler, the DB schema, or any consuming module. This is the direct fulfillment of `PROJECT_SPECIFICATION.md` FR-204's "extensible... not hardcoded to a fixed set of platforms" requirement.
- **Platforms without a usable API** (LinkedIn in MVP, and any coding platform lacking a stable public API at implementation time — per spec §15.7) implement the interface with `capabilities.supportsAutoSync = false`; `fetchProfile` is unimplemented, and the service branches to accept a manually-submitted `NormalizedExternalProfile` directly from the student, tagging it `source = USER_ENTERED` instead of `API_IMPORTED`. The rest of the pipeline (storage, evidence linkage, consumption by other modules) doesn't change based on this branch.
- **Rate-limit/backoff logic is centralized** in one shared utility used by every adapter's `fetchProfile`, not reimplemented per platform.
- The `external-profiles/sync` submodule owns the scheduler that iterates connected profiles with `supportsAutoSync = true` and drives the fetch→normalize→upsert cycle — this is also the module flagged in §6.2 as a future extraction candidate into a background worker.

---

## 10. Evidence & Verification Architecture

**Problem being solved:** skills, projects, certifications, hackathons, open-source contributions, experience, and external profiles all need the same claim → evidence → verification pattern. Implementing verification logic separately inside each of those six-plus domains would duplicate the same state machine six-plus times and risk them drifting inconsistent (e.g., one domain treating an upload as auto-verified by accident).

**Design: one cross-cutting `evidence` module, referenced by (not duplicated into) every claim-bearing submodule.**

```
Student Claim                    (a Skill / Certification / Hackathon / OpenSourceContribution /
                                   Experience / ExternalPlatformProfile row — owned by its own submodule)
      ↓  submodule calls evidence.service.attachEvidence(claimType, claimId, sourceInfo)
Evidence record                  (owned exclusively by the evidence module: claimType, claimId,
                                   sourceType [DOCUMENT | API_IMPORT | ASSESSMENT_SCORE | MANUAL],
                                   sourceRef, verificationStatus, verifiedBy, verifiedAt, reason)
      ↓  defaults to UNVERIFIED / PENDING_VERIFICATION per the binding rule in spec §7 —
      ↓  NEVER auto-set to VERIFIED except through a narrowly-defined TrustedSourceRule
      ↓  (e.g., "a certification issued via the college's own LMS is auto-verified because
      ↓  the LMS is an internally-trusted source" — a specific, explicit rule, not a default)
T&P Admin review                 (via evidence.routes → /admin/evidence, per spec §9)
      ↓  evidence.service.setVerification(evidenceId, status, reason)
Verified Talent Signal           (any consumer — eligibility, resumes, skill-gap, analytics —
                                   calls evidence.service.getVerificationStatus(claimType, claimId)
                                   rather than re-implementing verification logic itself)
```

**Why centralization here matters (directly enforces spec §7/§11's binding governance rule):** because `verificationStatus` lives in exactly one module with exactly one API surface (`getVerificationStatus` / `setVerification`), it is structurally impossible for a different submodule to silently invent its own "is this verified" logic that disagrees with the rest of the platform. The Eligibility Engine's rule ("only `VERIFIED` certifications may satisfy a mandatory certification criterion," spec §5.6) and the Resume Builder's evidence-weighting logic both call the same function and therefore can never disagree about a given claim's status.

**Not coupled to certificates only:** the `claimType` field is intentionally generic (`SKILL | PROJECT | CERTIFICATION | HACKATHON | OPEN_SOURCE | EXPERIENCE | EXTERNAL_PROFILE`) — the same Evidence table and service handle a certificate upload and a GitHub import identically at the verification-state level, even though their `sourceType` differs.

---

## 11. Resume Architecture

**Problem being solved:** "resume" conflates four genuinely different concerns that must not be tangled together: where the bytes live, what we know *about* a resume, what the AI *extracted* from it, and the AI processing pipeline itself. `PROJECT_SPECIFICATION.md` FR-208 requires history (never overwrite), and FR-131/§11 require AI extraction to be reviewable before it's trusted — both requirements break if these four concerns are merged into one blob.

**The four concerns, and where each lives:**

| Concern | Owned by | Detail |
|---|---|---|
| **File storage** (raw bytes) | `shared/storage` (§12) | `resumes` module never touches disk/S3 directly — only calls the storage interface |
| **Resume metadata** | `resumes.repository` — `ResumeVersion` table | `studentId, source (UPLOADED\|GENERATED), targetJobId (nullable), storageRef, status, createdAt` — never overwritten, always a new row |
| **Extracted resume information** | `resumes.repository` — `ResumeExtraction` table, 1:1 with a `ResumeVersion` | Holds AI-extracted skills/projects/education/experience **pending student confirmation** — this table is *not* the same as the `talent-profile` submodule tables |
| **AI processing** (parsing, extraction, generation, optimization, ATS scoring) | `apps/ai` (§7), invoked via `shared/ai-client` | `resumes` module never implements NLP/LLM logic itself — it only orchestrates the call and persists the result |

**The confirmation boundary (this is the important part):** when a student uploads a resume, `resumes.service` calls `apps/ai` to extract structured data, which is written to `ResumeExtraction` — **not** directly into `talent-profile`'s Skill/Project/Certification tables. Only when the student reviews and confirms does `resumes.service` call the relevant `talent-profile` submodule's service interface (e.g., `skillsService.upsertFromExtraction(...)`) to commit confirmed data. This keeps the module boundary from §6.3 intact — `resumes` never reaches into `talent-profile`'s tables directly, even for its own extraction feature — and it is the concrete mechanism that satisfies spec FR-208's "student must remain able to review and correct extracted information" requirement.

```
apps/api/src/modules/resumes/
├── resumes.routes.ts
├── resumes.service.ts        # upload → storage → ai-client extraction call → ResumeExtraction persisted
│                              # → (on student confirm) → talent-profile submodule service calls
├── resumes.repository.ts     # ResumeVersion, ResumeExtraction
├── resumes.schema.ts
└── __tests__/
```

---

## 12. AI Architecture (`apps/ai`)

```
apps/ai/
├── app/
│   ├── main.py
│   ├── api/                          # FastAPI routers — thin, one per capability, NO prompt construction here
│   │   ├── job_analysis.py
│   │   ├── eligibility_explanation.py
│   │   ├── skill_gap.py
│   │   ├── resume.py
│   │   ├── preparation.py
│   │   ├── interviews.py
│   │   ├── chatbot.py
│   │   └── extraction.py             # resume/certificate extraction
│   ├── services/                     # real orchestration: assemble prompt, call provider, validate output
│   │   ├── job_analysis_service.py
│   │   ├── eligibility_service.py
│   │   ├── skill_gap_service.py
│   │   ├── resume_service.py
│   │   ├── preparation_service.py
│   │   ├── interview_service.py
│   │   ├── chatbot_service.py
│   │   └── extraction_service.py
│   ├── providers/                    # the ONLY place that talks to an actual LLM SDK
│   │   ├── base.py                   # LLMProvider interface: generate(), generate_structured(schema), embed()
│   │   ├── anthropic_provider.py
│   │   ├── openai_provider.py        # optional alternate/fallback provider
│   │   └── provider_registry.py      # config-driven provider selection
│   ├── prompts/                      # versioned templates — NEVER inline strings in services
│   │   ├── job_analysis/v1.py
│   │   ├── eligibility_explanation/v1.py
│   │   ├── resume_generation/v1.py
│   │   ├── interview_question_gen/v1.py
│   │   ├── interview_scoring/v1.py
│   │   └── chatbot/v1.py
│   ├── schemas/                      # Pydantic models — structured-output contract for every AI call
│   ├── embeddings/                   # embedding client + similarity utilities (skill-gap, RAG retrieval)
│   ├── rag/                          # retrieval pipeline for chatbot: KnowledgeBaseDocument indexing + retriever
│   ├── evaluation/                   # offline AI evaluation harness — implements spec §12 metrics
│   ├── observability/                # AIInteractionLog client, latency/cost tracking, model/version tagging
│   └── core/                         # config, logging, error types
├── tests/
├── pyproject.toml
└── Dockerfile
```

### 12.1 Rules specific to this layer (all directly enforce `PROJECT_SPECIFICATION.md` §7)

- **`services/` never call an LLM SDK directly** — always through `providers/`. This is what makes a future provider swap (or a fallback provider on outage) a `providers/` change only.
- **`api/` routers never construct prompts** — always via `services/` + `prompts/`. Prompts are versioned files, never inline strings, so a scoring change (e.g., to the mock-interview rubric) is traceable to a specific version, satisfying spec §11's prompt/version tracking requirement.
- **Every AI call that feeds a downstream automated decision validates its output against a `schemas/` Pydantic model** before returning. A response that fails validation is a logged failure, not a silently-accepted malformed result (spec §13 edge case).
- **Deterministic-only work never lives here.** DSA/MCQ scoring, hard eligibility criteria, the Placement Readiness formula, and Profile Completeness scoring are explicitly *not* AI-service responsibilities — they stay in the relevant `apps/api` domain module, per the spec's binding rule that eligibility must never be a purely LLM-based decision.

### 12.2 Communication with `apps/api`

`apps/api`'s `shared/ai-client` is the only caller of `apps/ai`. It is an internal-only HTTP client (authenticated with a service token, not exposed publicly), and it sends the minimal payload each capability needs — never a broad data dump of a student's full profile when only a subset is relevant. Every call made through `ai-client` writes one `AIInteractionLog` entry (owned by the `audit` module, per §8.1) — this is the single choke point that guarantees no AI call goes unlogged, rather than relying on each of the eight-plus AI capabilities to remember to log itself.

---

## 13. Database Organization (no implementation yet)

This section defines **where** database code lives and the **rules** governing it — not the schema itself (that is `docs/DATABASE.md`, a future phase).

```
apps/api/
├── migrations/         # globally ordered, one file per schema change, filename scoped to its module
│                        # e.g. 0001_init_auth.sql, 0002_talent_profile_academic.sql, 0003_evidence.sql
├── seeds/               # fixture/dev data, one file per domain (companies.seed.ts, questions.seed.ts, …)
└── src/
    ├── shared/database/
    │   ├── client.ts     # DB connection/pool singleton
    │   └── transaction.ts # cross-repository transaction helper for one module's service
    └── modules/<domain>/<domain>.repository.ts   # the ONLY code allowed to query that module's tables
```

**Rules:**
- **Migrations are global-ordered but module-scoped by name.** One migration history avoids ambiguous ordering, but the filename convention (`NNNN_<module>_<change>.sql`) keeps it obvious which module a change belongs to.
- **A module's repository owns its own tables exclusively.** No repository queries another module's tables directly — cross-module data needs go through that module's service interface (§6.3), even at the cost of an extra function call, because the alternative reintroduces the tight coupling the module boundary exists to prevent.
- **Indexes are defined alongside the migration that creates the table**, not in a separate global index file, and documented per-table in `docs/DATABASE.md` when that phase begins.
- **Relationship note (design-level, not schema-level):** `Student` is the aggregate root most `talent-profile` submodule tables reference. `Evidence` references its claim **polymorphically** (`claimType` + `claimId`) rather than via a dedicated FK per claim type — a deliberate trade-off (flexibility for one generic verification system vs. weaker DB-level referential integrity) to be revisited explicitly in `docs/DATABASE.md`, where the alternative (a nullable FK column per claim type, or a check-constraint-backed polymorphic pattern) will be decided.

---

## 14. Testing Architecture

Tests live as close to the code they test as possible; only genuinely cross-app tests live in the root `tests/` folder.

| Test type | Home | Tooling (proposed) | Covers |
|---|---|---|---|
| Unit (frontend) | `apps/web/features/<domain>/__tests__/` | Vitest + React Testing Library | Components, hooks, per-feature logic |
| Unit (backend) | `apps/api/src/modules/<domain>/__tests__/` | Vitest/Jest | Service and repository logic per module, mocked DB where appropriate |
| Integration/API | `apps/api/test/` | Supertest against a test DB | Multi-module flows through real HTTP routes (e.g., publish job → eligibility computed → notification queued) |
| AI unit | `apps/ai/tests/` | pytest, mocked LLM provider | Service/provider logic without live model calls |
| **AI evaluation** | `apps/ai/app/evaluation/` | pytest + curated labeled datasets | The scored metrics from spec §12 — eligibility accuracy/precision/recall/F1 on a labeled set, mock-interview rubric agreement, chatbot resolution rate. Distinct from AI unit tests: these produce a score against a target, not a pass/fail |
| External-integration contract | `tests/integration-contracts/` | Contract tests against sandboxed/mocked provider responses | Verifies each `ExternalProfileAdapter` still normalizes correctly — run against fixtures/mocks, never live third-party APIs, to respect rate limits/ToS in CI |
| Security | `tests/security/` | Supertest-style automated RBAC probes | Cross-student access denial, role-boundary enforcement (directly tests spec FR-002) |
| End-to-end | `tests/e2e/` | Playwright, full stack via docker-compose | Complete user journeys — student applies to a job, admin publishes and verifies a certification |

**Rule:** a new domain module is not "done" without unit tests in its own `__tests__/` folder; a new AI capability is not "done" without both a unit test (mocked) and, where the spec defines a target metric for it, an entry in the evaluation harness.

---

## 15. Documentation Architecture

```
docs/
├── PROJECT_SPECIFICATION.md   # done
├── ARCHITECTURE.md            # this document
├── DATABASE.md                # planned — Phase 3
├── API.md                     # planned
├── AI_ARCHITECTURE.md         # planned — expands §12
├── SECURITY.md                # planned — expands §16
├── TESTING.md                 # planned — expands §14
├── DEPLOYMENT.md              # planned — expands §17
├── INTEGRATIONS.md            # planned — expands §9, per platform
├── FILE_STORAGE.md            # planned — expands §12(storage)... see note below
├── USER_FLOWS/                # planned — per-role diagrams beyond spec §6
└── DECISIONS/                 # planned — one ADR per significant decision (see §21)
```

Only `PROJECT_SPECIFICATION.md` and `ARCHITECTURE.md` are created in this phase. The rest are named and scoped here so their eventual authors know exactly what each should contain and how it relates to this document — but they are **not created empty now**, consistent with the instruction not to create files ahead of the phase that needs them.

---

## 16. Security Architecture

```
apps/api/src/shared/middleware/
├── auth.middleware.ts        # verifies JWT, attaches req.user
├── rbac.middleware.ts        # role guards: requireRole('T&P_ADMIN'), requireSelfOrAdmin(), …
├── rate-limit.middleware.ts
├── validate.middleware.ts    # wraps Zod schema validation for a route
└── error.middleware.ts       # central error handler (uses packages/error-definitions)

apps/api/src/shared/security/
├── encryption.ts              # field/document encryption helpers
├── file-validation.ts         # mime/type/size checks — used by resumes/certifications/interviews upload flows
└── password.ts                 # hashing utilities (used only by auth module)

apps/api/src/modules/audit/     # AuditLog + AIInteractionLog persistence and query
```

**How "students cannot access other students' data" (spec FR-002) is structurally enforced, not just assumed:** every student-scoped route uses the shared `requireSelfOrAdmin` middleware helper, which compares the authenticated user's `studentId` (from the verified JWT, never from a client-supplied request parameter) against the resource's owning `studentId` before the request reaches the module's service layer. This check is written once, in `shared/middleware`, and reused by every module — it is not reimplemented per module, which is exactly the kind of duplication that would eventually let one module forget the check.

This section is intentionally a map, not a policy document — the actual security rules (what must be encrypted, retention periods, consent flows) are `PROJECT_SPECIFICATION.md` §10/§11's job; this section only says where the code that enforces those rules lives, and will be expanded into `docs/SECURITY.md` in a later phase.

---

## 17. Deployment Architecture

| App | Target | Notes |
|---|---|---|
| `apps/web` | Vercel | Native Next.js fit, per spec §15.6 |
| `apps/api` | Render (containerized) | Per spec §15.6; migration path to AWS documented as an open question there |
| `apps/ai` | Render (separate service), internal-network-only | Never publicly reachable — only `apps/api`'s `ai-client` calls it |
| `infrastructure/docker/` | Dockerfile per app + `docker-compose.yml` for local dev (Postgres + all three apps) | Local dev parity with deployed topology |
| `infrastructure/ci/` | Path-filtered pipelines (a web-only change doesn't rerun `apps/ai` tests) | Lint → test → build → deploy per app |
| `infrastructure/env/` | Per-environment env var **templates** only | No secrets committed, ever |

**Monitoring (baseline for this phase):** structured logging in `apps/api` and `apps/ai`, `/health` endpoints per app for uptime checks, and `AIInteractionLog` as the AI-specific observability trail (latency, model/version, success/failure — already required by spec §11). A full observability stack (Sentry, Grafana, etc.) is deliberately left an open question rather than mandated now — it's an infra decision better made once real traffic/failure patterns exist.

---

## 18. Dependency Rules

**Layering within a backend module:**
```
routes/controller → service → repository → database client
```
A route never calls a repository directly; a service never imports Express-specific request/response types.

**Cross-module (backend):** module A may import module B's `index.ts` public interface only — never B's repository, schema-internals, or route files. See §6.3.

**AI:**
```
apps/api (any module) → shared/ai-client (HTTP) → apps/ai `api/` router → apps/ai `services/` → apps/ai `providers/` → external LLM SDK
```
No module in `apps/api` calls an LLM SDK directly. No `apps/ai` router constructs a prompt itself.

**External integrations:**
```
external-profiles.service → adapters/<platform> (implements ExternalProfileAdapter) → provider SDK/HTTP client
```
No other module imports a provider SDK directly — they only ever see `ExternalPlatformProfile` data via `external-profiles`' service interface.

**Frontend:**
```
app/ (routing/composition) → features/<domain> (logic/components/hooks) → lib/api-client (typed, via packages/contracts) → apps/api HTTP boundary
```
The frontend never talks to the database or `apps/ai` directly — always through `apps/api`, so `apps/api` remains the single point where authorization and eligibility-determinism rules are enforced. A client cannot bypass an eligibility check by calling the AI service directly, because it structurally cannot reach it.

**Shared packages:** `packages/*` may be imported by `apps/web` and `apps/api`. `packages/*` must **never** import from `apps/*` — a one-directional dependency, enforced via workspace/lint rule.

**Explicit prohibitions:**

| Prohibited | Why |
|---|---|
| frontend → database | Breaks the single authorization boundary at `apps/api` |
| controller → repository (skipping service) | Business logic would leak into the HTTP layer, untestable without a request |
| domain/service → HTTP framework specifics | A service must be callable from a route, a background job, or a test without an Express `req`/`res` |
| random module → random module (deep import) | Defeats the entire modular-monolith boundary strategy in §6.3 |
| AI provider calls scattered across `apps/api` | Would recreate the exact prompt-sprawl and untracked-model-version problem the spec's AI governance section (§11) forbids |

---

## 19. Naming Conventions

**TypeScript (`apps/web`, `apps/api`, `packages/*`):**
- Files: `kebab-case.ts` (`eligibility.service.ts`, `resume-version.repository.ts`)
- Classes/types/interfaces: `PascalCase`
- Variables/functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- React components: `PascalCase.tsx` filename matching the component name (explicit exception to the kebab-case file rule, standard React convention)
- Zod schema files: `<domain>.schema.ts`
- Public-interface/barrel files: always `index.ts`
- Test files: co-located in `__tests__/`, named `<subject>.test.ts`

**Python (`apps/ai`):**
- Files/modules: `snake_case.py`
- Classes: `PascalCase`
- Functions/variables: `snake_case`
- Constants: `UPPER_SNAKE_CASE`
- Pydantic schema files: grouped under `schemas/`, named by capability
- Test files: `test_<subject>.py` (pytest convention)

**Prompts:** `prompts/<capability>/v{n}.py` — versioned, never inline in a service. Each file exports the template plus metadata (version, description, the schema it targets).

**AI services:** `<capability>_service.py`, matching its router's filename for discoverability.

**Configuration files:** standard tool-required names only (`.eslintrc.cjs`, `pyproject.toml`, `next.config.js`) — never renamed.

**Documentation:** top-level `docs/*.md` files are `UPPER_SNAKE_CASE.md` (matches the existing `PROJECT_SPECIFICATION.md` convention); per-item docs under `docs/DECISIONS/` and `docs/USER_FLOWS/` are `lower-kebab-case.md`.

**Database (naming convention only — no implementation yet):** tables `snake_case` plural (`semester_records`), columns `snake_case`, foreign key columns `<referenced_singular>_id`.

**API routes:** kebab-case plural nouns, matching `PROJECT_SPECIFICATION.md` §9 exactly (`/profile/external-platforms`, `/admin/evidence`).

**Git:** branch names `type/short-description` (`feat/eligibility-engine`, `fix/resume-upload-validation`); commit messages follow Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).

---

## 20. Scalability Strategy

- **Service extraction path is pre-defined**, not improvised later — §6.2 already names the candidates and their triggers.
- **Read-heavy work isolates cleanly.** `analytics` (including `readiness`) can move to read replicas or materialized views without touching any write-path module, because every other module only ever calls its public service interface — none of them assume analytics reads happen against the primary write DB.
- **AI scales independently of the API.** Because `apps/ai` is already a separate process, it can be scaled (more replicas, inference-optimized instances) without redeploying `apps/api`.
- **External sync can move to a queue.** `external-profiles/sync` can become a proper background-worker/queue consumer (e.g., BullMQ) once volume justifies it, without changing the `ExternalProfileAdapter` interface — the interface doesn't know or care whether it's invoked from a cron loop or a queue worker.
- **Storage already provider-agnostic.** The `shared/storage` abstraction (§12 of this doc / §12 "File Storage" below) means moving from local disk → S3 → a CDN-backed provider later touches one provider file, not every module that uploads a file.
- **Caching has a designated seam.** `PROJECT_SPECIFICATION.md` §8 already specifies `ReadinessScore`/`AnalyticsSnapshot` as cached/materialized — a Redis layer can sit behind `analytics.service` without any consuming module noticing, because they already only see the service interface, never the storage mechanism behind it.

---

## 21. Architectural Decisions (summary index)

Each row below is a candidate for its own file under `docs/DECISIONS/` once that folder is created (e.g., `docs/DECISIONS/0001-monorepo.md`). Listed here as a summary so the reasoning isn't lost before that folder exists.

| # | Decision | Alternative considered | Why this one |
|---|---|---|---|
| 1 | Monorepo (pnpm + Turborepo, Python self-contained) | Polyrepo per app | Shared contracts, atomic cross-layer changes, small single team (§5) |
| 2 | Modular monolith backend | Microservices from day one | Team size/timeline; relational data model; seams already defined by the spec (§6) |
| 3 | `apps/ai` as a separate service from day one | AI logic inside `apps/api` (Node) | Python's AI/NLP ecosystem is the deciding factor, not scale (§12, spec §15.2) |
| 4 | PostgreSQL as the single primary datastore | MongoDB | Carried forward from spec §15.1 — relational fit, ACID needs |
| 5 | Feature-oriented frontend (`features/`) over type-oriented (`components/`, `hooks/`, `utils/` dumped flat) | Classic MVC-style frontend folders | Matches the brief's explicit instruction; scales better as the student/admin surface grows (§7) |
| 6 | Generic `ExternalProfileAdapter` interface | One bespoke integration module per platform | Directly required by spec FR-204; makes adding a 6th platform a one-file change (§9) |
| 7 | Centralized `evidence` module instead of per-domain verification | Each of Certification/Hackathon/OpenSource/etc. implementing its own verification state | Prevents six divergent verification implementations; enforces spec §7's binding governance rule in one place (§10) |
| 8 | Four-way split of resume concerns (storage / metadata / extraction / AI processing) | One `Resume` table+blob doing everything | Required by spec FR-208 (history) and FR-131/§11 (extraction must be reviewable before trusted) (§11) |
| 9 | `talent-profile` as a thin orchestrator over submodules, not one large module | One monolithic `talent-profile` module owning all profile tables directly | Keeps each profile category (academic/skills/projects/etc.) independently testable and ownable, while still presenting one aggregate to consumers (§8.1) |
| 10 | `readiness` folded into `analytics`, not a standalone module | Separate `readiness` module | Spec §5.14 already defines them together; a split would just re-read every module's output twice (§8.1) |

---

## 22. Trade-offs Explicitly Accepted

- **Polyglot monorepo overhead** (two toolchains) accepted in exchange for AI-ecosystem fit — mitigated by keeping `apps/ai` fully self-contained (§5).
- **Modular monolith's single-process blast radius** (a bug in one module can affect the whole process's uptime) accepted in exchange for operational simplicity at current team size — mitigated by the extraction path being pre-planned, not an afterthought (§6.2).
- **Extra indirection from the module-boundary rule** (calling a service function instead of a direct query, even in-process) accepted in exchange for the ability to extract modules later without a rewrite, and for preventing the exact tight-coupling failure mode the brief explicitly warned against (§6.3, §18).
- **Polymorphic `Evidence` FK** (`claimType` + `claimId` instead of one FK per claim type) accepted for a single generic verification system, at the cost of weaker DB-level referential integrity — flagged explicitly for revisit in `docs/DATABASE.md` (§13).
- **Manual-entry-first external integrations** (LinkedIn, and coding platforms without a stable API) accepted over pretending full automation is available in MVP — this is a direct, honest consequence of real third-party API constraints (spec §15.7, §17 open questions 11–12), not a shortcut; the adapter interface means automating any of them later requires no architecture change, only a new adapter implementation.

---

*End of Phase 2 architecture document. No application code, database schema, or scaffolding has been created — this document is the plan those will follow once approved. Next step (pending user approval): database architecture (`docs/DATABASE.md`).*
