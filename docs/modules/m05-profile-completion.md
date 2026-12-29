# M05 — Profile Completion

Calculates the student's profile completion percentage dynamically.

## Sections counted
Resume, Personal Information, Academic Information, Skills, Projects, Experience, GitHub,
LinkedIn, Coding Profiles, Certifications, Hackathons, Open Source, Achievements.

```
Profile Completion
████████████████░░░░ 80%
```

The percentage must be generated from actual completion state — never estimated or hardcoded.

## Constraints (CLAUDE.md)
- This is a **deterministic formula**, documented in the owning module — not an AI/LLM
  responsibility (same determinism rule as eligibility and readiness scoring, §5 of CLAUDE.md).

## Module mapping
- Backend: `apps/api/src/modules/talent-profile/completeness/` (submodule of `talent-profile`)
- Frontend: `apps/web/features/talent-profile/` (progress bar component) and
  `apps/web/features/dashboard/`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md) — source of the sections being scored
- [m06-student-dashboard.md](m06-student-dashboard.md) — displays the percentage
- [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — profile completeness is one input signal

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M05 — Profile Completion"
