# M08 — Job / Placement Opportunity Management

T&P Admin creates and manages verified placement opportunities.

## Job fields
company, job title, job type, location, package/CTC where approved, job description,
required branch, minimum CGPA, backlog restrictions, graduation year, required skills,
required certifications, experience requirements, assessment type, selection rounds,
application link, application deadline, drive date, interview date, additional instructions.

## Job states
```
DRAFT → UNDER_REVIEW → VERIFIED → PUBLISHED → CLOSED
                                            ↘ CANCELLED
                                            ↘ ARCHIVED
```
Only `VERIFIED`/`PUBLISHED` jobs appear to students as official opportunities.

## Constraints (CLAUDE.md)
- The T&P Cell is responsible for official placement information — **AI must not invent or
  silently modify official company requirements**.
- Independent lifecycle, versioning, publish workflow — its own module, not a submodule.

## Module mapping
- Backend: `apps/api/src/modules/jobs/`
- Frontend: `apps/web/features/jobs/` (admin creation/edit views + student browse/view)

## Related modules
- [m07-company-management.md](m07-company-management.md) — a job belongs to a company
- [m09-job-description-analyzer.md](m09-job-description-analyzer.md) — extracts structured requirements from the JD text
- [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md) — evaluates students against this job's criteria
- [m24-audit-logging.md](m24-audit-logging.md) — job creation/publication is audited

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M08 — Job / Placement Opportunity Management"
