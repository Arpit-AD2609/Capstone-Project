# M07 — Company Management

T&P Admin-owned registry of companies that placement opportunities belong to.

## Responsibilities
- Create company, edit company, deactivate company
- Maintain company information, contacts, industry/category
- Associate jobs with a company
- Support versioning/auditing where appropriate

## Constraints (CLAUDE.md)
- Company information is managed only by authorized administrators — every route enforces
  `requireRole(...)` explicitly.
- Independent lifecycle, owned by T&P Admin — not a submodule of anything else.

## Module mapping
- Backend: `apps/api/src/modules/companies/`
- Frontend: `apps/web/features/companies/` (admin-only views)

## Related modules
- [m08-job-opportunity-management.md](m08-job-opportunity-management.md) — jobs reference a company
- [m24-audit-logging.md](m24-audit-logging.md) — company create/edit is an admin action worth auditing

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M07 — Company Management"
