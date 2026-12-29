# M21 — Student Analytics

Per-student analytics view (self-service, not institutional).

## Signals
Profile completion, CGPA trend, coding progress, skill progress, assessment accuracy, DSA
performance, mock interview performance, applications, eligibility ratio, preparation
progress, readiness trend.

## Constraints (CLAUDE.md)
- A student may only see their own analytics — `requireSelfOrAdmin`, JWT-derived identity only.
- Owned by the same `analytics` module as [m22-tp-analytics.md](m22-tp-analytics.md) and
  [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — `analytics` owns
  `AnalyticsSnapshot` and `ReadinessScore`.

## Module mapping
- Backend: `apps/api/src/modules/analytics/`
- Frontend: `apps/web/features/analytics/` (student view)

## Related modules
- [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — readiness trend shown here
- [m22-tp-analytics.md](m22-tp-analytics.md) — same backend module, institutional/aggregate view

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M21 — Student Analytics"
