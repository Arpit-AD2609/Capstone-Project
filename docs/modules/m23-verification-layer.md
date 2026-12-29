# M23 — Verification Layer

Distinguishes student-provided/unverified claims from confirmed ones.

## Flow
```
Student Provided → Document Uploaded → Pending Verification → Verified / Rejected
```

## Future scope
Certificate, project, GitHub, hackathon, and open-source contribution verification. The
initial implementation avoids claiming verification unless a legitimate verification process
exists.

## Constraints (CLAUDE.md)
- "Verification" here is the same concept as the spec's evidence/verification model — per
  `docs/ARCHITECTURE.md` §8.1, it is **folded into the `evidence` module**; no separate
  `verification` module is created (would duplicate `evidence`'s reason for existing).
- Verification logic is never reimplemented per domain (skills, certifications, projects,
  etc.) — it belongs here, in `evidence`, only.
- AI-extracted or API-imported profile data is never auto-marked `VERIFIED`. Verification is
  either an explicit T&P Admin action or a narrowly-defined `TrustedSourceRule` — never a default.
- Every verification decision writes an `AuditLog` entry.
- §23 of `agents/PROJECT_OVERVIEW.md` ("Advanced Verification Layer" — similarity detection,
  document analysis, authenticity checks) is explicitly future scope; do not implement beyond
  the claim → evidence → verificationStatus flow unless asked.

## Module mapping
- Backend: `apps/api/src/modules/evidence/` (cross-cutting claim → evidence →
  verificationStatus + T&P review queue)

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md) — skills/certifications/projects/hackathons/open-source
  all reference evidence's verification state rather than owning their own
- [m24-audit-logging.md](m24-audit-logging.md) — verification decisions are audited

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M23 — Verification Layer"; `docs/ARCHITECTURE.md` §10
