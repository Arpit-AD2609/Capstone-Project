# M20 — Placement Readiness Index

A composite, advisory readiness indicator combining multiple preparation signals.

## Potential signals
Academic eligibility, coding performance, DSA completion, OA performance, CS fundamentals,
resume quality, skill coverage, mock interview performance, profile completeness, relevant
projects, verified achievements.

The exact formula must be documented and validated. **The score is advisory — not a guarantee
of placement.**

## Constraints (CLAUDE.md)
- Same determinism rule as eligibility/completeness scoring: the Placement Readiness formula
  is a **documented formula in `apps/api`**, not an AI-service responsibility.
- Per `docs/ARCHITECTURE.md` §8.1, readiness is a **submodule of `analytics`** (not a
  standalone module) — keeping it there avoids a second module that would just re-read every
  other module's outputs a second time.

## Module mapping
- Backend: `apps/api/src/modules/analytics/readiness/` (submodule of `analytics`)
- Frontend: `apps/web/features/analytics/` / dashboard readiness widget

## Related modules
- Reads from [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md), [m14-dsa-oa-practice.md](m14-dsa-oa-practice.md),
  [m15-cs-fundamentals-mcq.md](m15-cs-fundamentals-mcq.md), [m11-ats-resume-builder.md](m11-ats-resume-builder.md),
  [m16-ai-mock-interview.md](m16-ai-mock-interview.md), [m05-profile-completion.md](m05-profile-completion.md)

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M20 — Placement Readiness Index"
