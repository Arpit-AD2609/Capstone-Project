# M10 — AI Eligibility Engine

Compares student profile against job requirements and produces an explainable eligibility result.

```
Student Profile + Job Requirements → Eligibility Engine → Eligible / Conditionally Eligible / Not Eligible
```

## Hard criteria (deterministic only)
CGPA, branch, graduation year, backlog, required academic qualification.

## Soft criteria (AI/NLP may assist)
Skill similarity, experience relevance, project relevance, semantic skill matching.

## Explainability
- **Eligible**: CGPA requirement satisfied, branch requirement satisfied, graduation year
  satisfied, required skill coverage.
- **Not eligible**: CGPA below requirement, branch not accepted, backlog restriction not satisfied.
- **Conditional**: information missing, verification pending, external profile not synchronized.

AI eligibility is advisory and must not replace official recruitment decisions.

## Constraints (CLAUDE.md — binding rule)
- **Hard eligibility criteria (CGPA, branch, backlog, graduation year) are never decided by an
  LLM.** Deterministic rules only. The LLM may extract, interpret soft/free-text matches, or
  phrase an explanation — never output "eligible/not eligible" for hard criteria itself.
- T&P administrators retain authority to override official eligibility decisions; every
  override writes an `AuditLog` entry.
- This is documented-formula, `apps/api`-owned logic — not delegated to `apps/ai` for the hard
  determination.

## Module mapping
- Backend: `apps/api/src/modules/eligibility/` (deterministic rule engine + override log)
- AI (soft/semantic assistance only): `apps/ai/app/{api,services,prompts,schemas}/eligibility-assist/`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md), [m08-job-opportunity-management.md](m08-job-opportunity-management.md) — inputs
- [m09-job-description-analyzer.md](m09-job-description-analyzer.md) — structured requirements feeding this engine
- [m24-audit-logging.md](m24-audit-logging.md) — eligibility overrides are audited

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M10 — AI Eligibility Engine"; CLAUDE.md §5
