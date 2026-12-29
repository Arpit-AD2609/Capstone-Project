# M01 — Authentication & Authorization

Handles identity, sessions, and role-based access for every other module.

## Responsibilities
- Student login / admin login
- Role detection (Student, T&P Admin, T&P Super Admin)
- Session/token management
- Password management, account recovery
- Authorization middleware used by all protected routes

## Security requirements
- Password hashing
- Secure cookies/tokens
- Rate limiting
- Account lockout / risk controls
- RBAC (role-based access control)

## Constraints (CLAUDE.md)
- Every route enforces RBAC explicitly (`requireRole(...)`) — no "default open" routes.
- A client-supplied `studentId` (or any ownership identifier) is never trusted for data
  scoping — always derive it from the verified JWT server-side (`requireSelfOrAdmin` pattern).
- No secrets (JWT signing keys, etc.) in source control — env vars only.

## Module mapping
- Backend: `apps/api/src/modules/auth/`
- Consumed by: every other backend module, via `shared/middleware` (auth, rbac)

## Related modules
- [m24-audit-logging.md](m24-audit-logging.md) — login events are audited

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M01 — Authentication & Authorization"
