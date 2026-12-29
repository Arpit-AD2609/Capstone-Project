# M06 — Student Dashboard

High-level view of the student's placement profile — the landing page after onboarding.

## Dashboard sections
- **Profile header**: profile image, name, college, branch, graduation year, completion %
- **Academic snapshot**: CGPA, latest semester, academic trend, backlogs
- **Professional profiles**: GitHub, LinkedIn, LeetCode, CodeChef, HackerRank
- **Skills**: top skills, categories, proficiency
- **Projects**: recent projects, project count
- **Certifications**: total, verified, recent
- **Hackathons**: count, achievements, best position
- **Open source**: contributions, repositories, PRs
- **Resume**: current resume, previous versions
- **Placement feed**: new jobs, deadlines, eligibility, preparation status
- **Preparation**: current roadmap, DSA progress, OA progress, CS fundamentals progress, mock
  interview results

## Constraints (CLAUDE.md)
- This is a pure aggregation view — it has **no business logic of its own**. It calls each
  owning module's public service/API for its section's data; it does not compute eligibility,
  completion, or readiness itself.
- Frontend `app/` route files compose `features/*` — they don't contain business or display
  logic themselves; `components/` holds only UI with zero domain knowledge.

## Module mapping
- Frontend: `apps/web/features/dashboard/` (composes `features/talent-profile`,
  `features/jobs`, `features/preparation`, etc. via `lib/api-client`)
- Backend: no dedicated backend module — reads from talent-profile, external-profiles,
  resumes, jobs, preparation via their existing APIs

## Related modules
Nearly every module feeds this view: [m03-student-talent-profile.md](m03-student-talent-profile.md),
[m04-external-profile-layer.md](m04-external-profile-layer.md), [m05-profile-completion.md](m05-profile-completion.md),
[m11-ats-resume-builder.md](m11-ats-resume-builder.md), [m13-preparation-roadmap.md](m13-preparation-roadmap.md)

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M06 — Student Dashboard"
