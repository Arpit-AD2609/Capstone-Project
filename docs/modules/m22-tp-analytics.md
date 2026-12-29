# M22 — T&P Analytics

Institution-level analytics dashboard for T&P Admins.

## Signals
Total students, active students, eligible students, applications, selected students,
company-wise placement, branch-wise placement, CGPA distribution, skill demand, skill gaps,
preparation readiness, assessment performance, placement trends.

## Constraints (CLAUDE.md)
- Analytics must respect authorization and **student privacy** — aggregate/institutional views
  must not leak individual student data beyond what the T&P Admin role is authorized to see.
- Owned by the same `analytics` module as [m21-student-analytics.md](m21-student-analytics.md) and
  [m20-placement-readiness-index.md](m20-placement-readiness-index.md).

## Module mapping
- Backend: `apps/api/src/modules/analytics/`
- Frontend: `apps/web/features/analytics/` (admin/institutional view)

## Related modules
- Aggregates data from nearly every module: [m03-student-talent-profile.md](m03-student-talent-profile.md),
  [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md), [m19-applications-tracking.md](m19-applications-tracking.md),
  [m12-skill-gap-analyzer.md](m12-skill-gap-analyzer.md)

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M22 — T&P Analytics"
