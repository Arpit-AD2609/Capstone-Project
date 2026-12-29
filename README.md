# Placivo

AI-powered campus placement intelligence and student talent ecosystem. See `docs/PROJECT_SPECIFICATION.md`, `docs/ARCHITECTURE.md`, and `docs/IMPLEMENTATION_ROADMAP.md` for the full plan; `CLAUDE.md` for the development rules this repo follows.

**Current state:** Student Profile + Student Dashboard + AI resume auto-fill (no authentication yet — see below).

## Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- Python 3.11+ (for `apps/ai`)
- A running PostgreSQL instance
- An Anthropic API key, if you want AI resume extraction to actually run (optional — without one, resume upload still works, extraction just fails gracefully and the student fills the profile in manually)

## Setup

```bash
pnpm install

# apps/api
cp apps/api/.env.example apps/api/.env
# edit apps/api/.env's DATABASE_URL to point at your Postgres instance
pnpm db:migrate
pnpm db:seed

# apps/web
cp apps/web/.env.example apps/web/.env

# apps/ai
cd apps/ai && pip install -e ".[dev]" && cd ../..
cp apps/ai/.env.example apps/ai/.env
# edit apps/ai/.env's ANTHROPIC_API_KEY to enable resume auto-fill
```

## Run

```bash
pnpm dev   # runs apps/web (:3000), apps/api (:4000), and apps/ai (:8000) together
```

## Test

```bash
pnpm test
```

## No authentication yet

Login/registration are a separate, later module (see `docs/IMPLEMENTATION_ROADMAP.md` Phase 2). Every request is currently attributed to one seeded demo student (`apps/api/src/shared/middleware/mock-auth.middleware.ts`) — this is temporary scaffolding, not a security model, and is replaced when Phase 2 is implemented.
