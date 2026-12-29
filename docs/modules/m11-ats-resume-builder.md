# M11 — Job-Specific ATS Resume Builder

Generates an ATS-oriented resume tailored to a selected opportunity.

## Input
Student profile, selected job, analyzed job requirements, existing resume/profile data.

## Processing
```
Student Profile + Job Description → Relevant Information Selection → Keyword Alignment
  → Resume Generation → ATS Validation → Student Review → Export
```

## Rules
- The system must **not fabricate** projects, skills, experience, achievements, or certifications.
- It may reword/reorganize genuine information to align terminology with the job description
  and improve keyword coverage.

## Constraints (CLAUDE.md)
- Truthfulness rule: never fabricate any student information (§36 of `agents/PROJECT_OVERVIEW.md`).
- AI-generated content shown to the user must be visibly disclosed as AI-generated in the UI.
- Large enough lifecycle (upload/parse/generate/version/ATS-score) to be its own module, not a
  submodule.

## Module mapping
- Backend: `apps/api/src/modules/resumes/` (upload/parse/generate/version/ATS-score)
- AI: `apps/ai/app/{api,services,prompts,schemas}/resume-generation/`
- Frontend: `apps/web/features/resumes/`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md) — source data (consumed via its service interface, not writeback except confirmed extraction)
- [m09-job-description-analyzer.md](m09-job-description-analyzer.md) — job requirements to align against
- [m02-student-onboarding.md](m02-student-onboarding.md) — initial resume upload/parse path

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M11 — Job-Specific ATS Resume Builder"; `docs/ARCHITECTURE.md` §11
