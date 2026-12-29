# M03 — Student Talent Profile

The central data foundation of PLACIVO. Everything else (eligibility, skill gap, resume,
preparation, mock interview, analytics) reads from this.

## Sections / responsibilities
- **Personal information**: full name, profile photo, email, phone, location, portfolio,
  professional summary. Collect sensitive fields only when required.
- **Academic information**: college, university, degree, branch, graduation year, current
  year/semester, current CGPA, semester-wise CGPA, 10th/12th results where required, diploma
  where applicable, active backlogs, historical backlogs. Grades stay student/institution-provided
  until verification is available.
- **Skills**: categories (languages, frameworks, libraries, databases, cloud, DevOps, AI/ML,
  core CS, tools, other). Each skill: name, category, proficiency, experience, source/evidence,
  verification state.
- **Projects**: name, description, technologies, role, start/end date, GitHub URL, demo URL,
  achievements, project type.
- **Experience**: internship, employment, freelance, research, volunteering, leadership.
  Fields: organization, role, duration, description, technologies, achievements.
- **Certifications**: certification, issuer, issue date, expiry, credential ID/URL, uploaded
  document, verification state. States: `UNVERIFIED → PENDING → VERIFIED / REJECTED / EXPIRED`.
  Uploaded certificates never auto-become verified.
- **Hackathons**: name, organizer, date, position, team, project, technologies, certificate,
  GitHub, demo.
- **Open source**: organization, repository, PR, issue, contribution type/description, date,
  verification.
- **Achievements**: awards, rankings, competitions, academic/technical achievements, other
  recognized achievements.

## Constraints (CLAUDE.md)
- Academic, skills, projects, certifications, hackathons, open-source, experience are
  **submodules of `talent-profile`**, not standalone modules (per `docs/ARCHITECTURE.md` §8.1) —
  they have no independent lifecycle apart from the student's profile.
- Verification logic is never reimplemented per-domain — it belongs in the `evidence` module
  ([m23-verification-layer.md](m23-verification-layer.md)).
- A student's data is scoped by the JWT-derived identity, never a client-supplied `studentId`.

## Module mapping
- Backend: `apps/api/src/modules/talent-profile/` (orchestrator, owns no tables beyond
  `ProfileCompletenessScore`) with submodules `academic/`, `skills/`, `projects/`,
  `certifications/`, `hackathons/`, `open-source/`, `experience/`, `completeness/`
- Backend: `apps/api/src/modules/students/` owns core identity + the fast-lookup academic
  snapshot (branch/CGPA/backlogs/gradYear) used directly by eligibility
- Frontend: `apps/web/features/talent-profile/`

## Related modules
- [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md), [m11-ats-resume-builder.md](m11-ats-resume-builder.md),
  [m12-skill-gap-analyzer.md](m12-skill-gap-analyzer.md) — all consume `talent-profile`'s service interface
- [m23-verification-layer.md](m23-verification-layer.md) — verification state for claims

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M03 — Student Talent Profile"
