# M16 — AI Mock Interview

Conducts job-specific mock interviews and gives structured feedback.

## Interview categories
Technical, Behavioral, HR, Role-specific.

## Flow
```
Selected Job → Job Requirements → Student Profile → Interview Question Generation
  → Student Response → Speech-to-Text (if voice mode) → AI Evaluation → Structured Feedback
```

## Evaluation dimensions
Technical knowledge, problem solving, communication, confidence indicators, relevance,
completeness, clarity, job alignment. Use structured rubrics.

## Constraints (CLAUDE.md)
- AI interview feedback is **advisory** and must not be treated as a final recruitment decision.
- Must be visibly disclosed as AI-generated in the UI.
- Sensitive data (transcripts) — access must be controlled and student-scoped via
  `requireSelfOrAdmin`, same as other student-owned data.
- Evaluation output must validate against a schema (`apps/ai/app/schemas`) before being
  persisted or returned.

## Module mapping
- Backend: `apps/api/src/modules/interviews/`
- AI: `apps/ai/app/{api,services,prompts,schemas}/mock-interview/`
- Frontend: `apps/web/features/interviews/`

## Related modules
- [m08-job-opportunity-management.md](m08-job-opportunity-management.md), [m03-student-talent-profile.md](m03-student-talent-profile.md) — question generation inputs
- [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — mock interview performance is an input signal

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M16 — AI Mock Interview"
