# M24 — Audit & Activity Logging

Records important administrative/security actions across the platform.

## Events recorded
Login, profile changes, job creation, job publication, job modification, eligibility
override, verification, admin actions, notification events.

Audit logs must be protected from unauthorized modification (append-only from the
application's perspective).

## Constraints (CLAUDE.md)
- Every T&P Admin override, evidence verification decision, and denied cross-student access
  attempt **must write an `AuditLog` entry**.
- Also owns `AIInteractionLog` — every call through `shared/ai-client` writes one entry here;
  modules must not bypass the client to call `apps/ai` directly.

## Module mapping
- Backend: `apps/api/src/modules/audit/` (owns `AuditLog` + `AIInteractionLog`)

## Related modules
- Written to by nearly every module: [m01-authentication-authorization.md](m01-authentication-authorization.md),
  [m08-job-opportunity-management.md](m08-job-opportunity-management.md), [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md),
  [m23-verification-layer.md](m23-verification-layer.md) — via `shared/events`, not direct calls, where the write is a
  side effect of another module's action

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M24 — Audit & Activity Logging"; `docs/ARCHITECTURE.md` §16
