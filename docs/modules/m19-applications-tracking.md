# M19 — Applications & Placement Tracking

Students view opportunities, apply, and track their application stage.

## Responsibilities
- View opportunities
- Apply through official links or an approved internal workflow
- Mark application status where permitted
- Track stages

## Application states
```
VIEWED → ELIGIBLE → APPLIED → ASSESSMENT → SHORTLISTED → INTERVIEW → SELECTED
                                                                    ↘ REJECTED
                                                                    ↘ WITHDRAWN
```

Official selection remains under authorized recruitment processes — this module tracks state,
it does not make selection decisions.

## Constraints (CLAUDE.md)
- Independent lifecycle (submitted → outcome) — its own module.
- A student can only see/modify their own applications — `requireSelfOrAdmin`, JWT-derived
  `studentId` only.

## Module mapping
- Backend: `apps/api/src/modules/applications/`
- Frontend: `apps/web/features/applications/`

## Related modules
- [m08-job-opportunity-management.md](m08-job-opportunity-management.md) — job being applied to
- [m18-notifications.md](m18-notifications.md) — status-change notifications
- [m21-student-analytics.md](m21-student-analytics.md), [m22-tp-analytics.md](m22-tp-analytics.md) — application data feeds analytics

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M19 — Applications & Placement Tracking"
